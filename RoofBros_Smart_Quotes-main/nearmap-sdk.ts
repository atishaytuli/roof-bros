// Nearmap API SDK for Roof Measurements
// This SDK handles the 2-step process to get roof measurements from Nearmap's 3D imagery

export interface NearmapCoverageResponse {
  surveys: Array<{
    id: string;
    captureDate: string;
    captureDateTime: string;
    firstPhotoTime: string;
    lastPhotoTime: string;
    contentTypes: string[];
    aiResourceId: string;
    aiSystemVersion: string;
    tags: Record<string, string>;
  }>;
  limit: number;
  offset: number;
  total: number;
  preview: boolean;
  costOfTransaction: number;
  reference: string;
  bbox: string;
  geocodedAddress: string;
  resourceServers: {
    aiPacks: string;
  };
  tileSizeInPixels: number;
  transactionToken?: string;
}

export interface NearmapRoofData {
  success: boolean;
  error?: string;
  roofData?: {
    areaSqm: number;
    areaSqft: number;
    confidence: number;
    pitch?: number;
    materials: {
      metal?: { area: number; confidence: number };
      tile?: { area: number; confidence: number };
    };
    features: unknown[];
  };
  imageUrl?: string;
  address?: string;
  surveyDate?: string;
  bbox?: string; // Geographic bounds of the image
}

export interface NearmapConfig {
  apiKey: string;
  authToken: string;
}

class NearmapSDK {
  private config: NearmapConfig;

  constructor(config: NearmapConfig) {
    this.config = config;
  }

  /**
   * Step 1: Get coverage data for an address
   * This returns survey information and transaction token for high-res imagery
   */
  async getCoverage(address: string): Promise<NearmapCoverageResponse> {
    const params = new URLSearchParams({
      address: address,
      dates: 'single',
      resources: 'raster:Vert,aiPacks:roof_char',
      filter: 'allTypes',
      preview: 'false',
      country: 'AU',
      aiOn3dCoverage: 'true',
      apikey: this.config.apiKey,
    });

    const url = `https://api.nearmap.com/coverage/v2/tx/address?${params.toString()}`;

    console.log('🔍 Making coverage request to:', url);
    console.log('🔍 Address:', address);

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: this.config.authToken,
        },
      });

      console.log('🔍 Coverage response status:', response.status);

      if (!response.ok) {
        throw new Error(`Nearmap API error: ${response.status} ${response.statusText}`);
      }

      const data: NearmapCoverageResponse = await response.json();
      console.log('🔍 Coverage response received, transaction token:', data.transactionToken ? 'Present' : 'Missing');
      console.log('🔍 Transaction cost:', data.costOfTransaction, 'tokens');

      // Guard rail: Check if transaction cost is too high
      if (data.costOfTransaction > 20) {
        throw new Error(
          `Transaction cost too high: ${data.costOfTransaction} tokens (max allowed: 20). This address may have too much coverage data.`
        );
      }

      return data;
    } catch (error) {
      console.error('Error fetching Nearmap coverage:', error);
      throw error;
    }
  }

  /**
   * Select the main dwelling from multiple roof features
   * Uses multiple criteria to identify the correct property
   */
  private selectMainDwelling(roofFeatures: any[]): any {
    if (roofFeatures.length === 1) {
      return roofFeatures[0];
    }

    console.log('🔍 Multiple roof features detected, selecting main dwelling...');

    // Sort by multiple criteria to find the most likely main dwelling
    const sortedFeatures = roofFeatures.sort((a: any, b: any) => {
      // 1. First priority: High confidence (most reliable detection)
      const confidenceDiff = (b.confidence || 0) - (a.confidence || 0);
      if (Math.abs(confidenceDiff) > 0.05) {
        return confidenceDiff;
      }

      // 2. Second priority: Reasonable size for a main dwelling (not too small, not too large)
      // Typical Australian house roof areas: 80-300m²
      const aSize = a.areaSqm || 0;
      const bSize = b.areaSqm || 0;

      // Prefer sizes in the typical house range
      const aTypical = aSize >= 80 && aSize <= 300;
      const bTypical = bSize >= 80 && bSize <= 300;

      if (aTypical && !bTypical) return -1;
      if (!aTypical && bTypical) return 1;

      // If both are typical, prefer the smaller one (more likely to be accurate)
      if (aTypical && bTypical) {
        return aSize - bSize;
      }

      // If neither is typical, prefer the larger one (might be a mansion)
      return bSize - aSize;
    });

    console.log(
      '🔍 Sorted roof features by priority:',
      sortedFeatures.map((f: any) => ({
        area: f.areaSqm,
        confidence: f.confidence,
        typical: f.areaSqm >= 80 && f.areaSqm <= 300 ? 'Yes' : 'No',
      }))
    );

    return sortedFeatures[0];
  }

  /**
   * Step 2: Get roof insights using the survey data from step 1
   * This returns the actual roof measurements and features
   */
  async getRoofInsights(aiResourceId: string, transactionToken?: string): Promise<any> {
    const url = `https://api.nearmap.com/ai/features/v4/tx/surveyresources/${aiResourceId}/features.json${
      transactionToken ? `?transactionToken=${transactionToken}` : ''
    }`;

    console.log('🔍 Making AI insights request to:', url);
    console.log('🔍 Transaction token:', transactionToken ? 'Present' : 'Missing');

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: this.config.authToken,
        },
      });

      console.log('🔍 AI insights response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('🔍 AI insights error response:', errorText);
        throw new Error(`Nearmap AI API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      console.log('🔍 AI insights response received successfully');
      return data;
    } catch (error) {
      console.error('Error fetching roof insights:', error);
      throw error;
    }
  }

  /**
   * Select the best survey from available surveys
   * Prioritizes most recent survey with highest confidence
   */
  private selectBestSurvey(surveys: NearmapCoverageResponse['surveys']): NearmapCoverageResponse['surveys'][0] {
    if (!surveys || surveys.length === 0) {
      throw new Error('No surveys available');
    }

    // Sort by capture date (most recent first) and then by AI system version (newer = better)
    const sortedSurveys = surveys.sort((a, b) => {
      const dateA = new Date(a.captureDateTime);
      const dateB = new Date(b.captureDateTime);

      if (dateA.getTime() !== dateB.getTime()) {
        return dateB.getTime() - dateA.getTime(); // Most recent first
      }

      // If same date, prefer newer AI system version
      return (b.aiSystemVersion || '').localeCompare(a.aiSystemVersion || '');
    });

    console.log('🔍 Selected survey:', {
      id: sortedSurveys[0].id,
      date: sortedSurveys[0].captureDate,
      aiVersion: sortedSurveys[0].aiSystemVersion,
    });

    return sortedSurveys[0];
  }

  /**
   * Get Nearmap image URL for high-resolution imagery
   * Uses the Staticmap API v3 for direct image access
   */
  async getRoofImageUrl(insights: any, surveyId: string, transactionToken?: string): Promise<string> {
    console.log('🔍 Generating Nearmap image URL');

    if (!transactionToken) {
      console.log('❌ No transaction token available for Nearmap imagery');
      return this.getFallbackImageUrl(insights?.features);
    }

    try {
      // Use the Staticmap v3 API with the correct format
      // Format: https://api.nearmap.com/staticmap/v3/surveys/{id}/{type}.{format}?x={x}&y={y}&tileSize=4096x4096&transactionToken={transactionToken}
      // Try different tile sizes for more consistent aspect ratios:
      // 4096x4096 = square (1:1) - most universal
      // 4096x2048 = wide (2:1) - good for some but not all
      // 2048x2048 = smaller square
      // Let's try square format for maximum compatibility
      const imageUrl = `https://api.nearmap.com/staticmap/v3/surveys/${surveyId}/Vert.png?x=0&y=0&tileSize=4096x4096&transactionToken=${transactionToken}`;

      console.log('🔍 Generated Nearmap Staticmap v3 URL:', imageUrl);
      return imageUrl;
    } catch (error) {
      console.error('❌ Error getting Nearmap image URL:', error);
      return this.getFallbackImageUrl(insights?.features);
    }
  }

  /**
   * Fallback method when Nearmap imagery is not available
   * Returns a placeholder or error message instead of external map services
   */
  private getFallbackImageUrl(_roofFeatures?: any[]): string {
    console.log('🔍 Nearmap imagery not available - using fallback');

    // Return a placeholder or error state instead of external services
    // This could be a placeholder image or a message indicating imagery is unavailable
    return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDA5NiIgaGVpZ2h0PSI0MDk2IiB2aWV3Qm94PSIwIDAgNDA5NiA0MDk2IiBmaWxsPSJub25lIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPgo8cmVjdCB3aWR0aD0iNDA5NiIgaGVpZ2h0PSI0MDk2IiBmaWxsPSIjRjNGNEY2Ii8+Cjx0ZXh0IHg9IjIwNDgiIHk9IjIwNDgiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSI0OCIgZmlsbD0iIzZCNzI4MCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPk5lYXJtYXAgSW1hZ2VyeTwvdGV4dD4KPHRleHQgeD0iMjA0OCIgeT0iMjEwMCIgZm9udC1mYW1pbHk9IkFyaWFsLCBzYW5zLXNlcmlmIiBmb250LXNpemU9IjI0IiBmaWxsPSIjOUNBM0FGIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+VW5hdmFpbGFibGU8L3RleHQ+Cjwvc3ZnPgo=';
  }

  /**
   * Main method to get roof data for an address
   * This combines both steps and returns processed roof data
   */
  async getRoofData(address: string): Promise<NearmapRoofData> {
    try {
      // Step 1: Get coverage
      const coverage = await this.getCoverage(address);

      if (!coverage.surveys || coverage.surveys.length === 0) {
        return {
          success: false,
          error: 'No survey data available for this address',
          address,
        };
      }

      // Select the best survey (most recent, highest confidence)
      const survey = this.selectBestSurvey(coverage.surveys);

      // Step 2: Get roof insights using transaction token
      const insights = await this.getRoofInsights(survey.aiResourceId, coverage.transactionToken);

      // Process the insights to extract roof measurements
      const roofData = this.processRoofInsights(insights);

      // Get Nearmap web viewer URL for high-res imagery (now async)
      const imageUrl = await this.getRoofImageUrl(insights, survey.id, coverage.transactionToken);

      return {
        success: true,
        roofData,
        imageUrl,
        address: coverage.geocodedAddress,
        surveyDate: survey.captureDate,
        bbox: coverage.bbox,
      };
    } catch (error) {
      console.error('Error getting roof data:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        address,
      };
    }
  }

  /**
   * Process the roof insights response to extract measurements and materials
   */
  private processRoofInsights(insights: any): {
    areaSqm: number;
    areaSqft: number;
    confidence: number;
    pitch?: number;
    materials: {
      metal?: { area: number; confidence: number };
      tile?: { area: number; confidence: number };
    };
    features: unknown[];
  } {
    if (!insights || !insights.features || !Array.isArray(insights.features)) {
      return {
        areaSqm: 0,
        areaSqft: 0,
        confidence: 0,
        materials: {},
        features: [],
      };
    }

    // Filter out carports, outbuildings, and deprecated features
    const mainRoofFeatures = insights.features.filter((feature: any) => {
      // Skip deprecated features
      if (feature.description?.includes('(Deprecated)')) {
        return false;
      }

      // Skip very small features (likely carports/outbuildings) - less than 20m²
      if (feature.areaSqm < 20) {
        return false;
      }

      // Focus on main roof features
      return feature.description === 'Roof' && feature.areaSqm > 0;
    });

    console.log(
      '🔍 Found roof features:',
      mainRoofFeatures.map((f: any) => ({
        area: f.areaSqm,
        confidence: f.confidence,
        description: f.description,
      }))
    );

    if (mainRoofFeatures.length === 0) {
      return {
        areaSqm: 0,
        areaSqft: 0,
        confidence: 0,
        materials: {},
        features: insights.features,
      };
    }

    // IMPROVED: Select the main dwelling roof with better logic
    const mainRoof = this.selectMainDwelling(mainRoofFeatures);

    console.log('🔍 Selected main roof:', {
      area: mainRoof.areaSqm,
      confidence: mainRoof.confidence,
      description: mainRoof.description,
    });

    // Calculate total roof area from main dwelling only
    const totalAreaSqm = mainRoof.areaSqm;
    const totalAreaSqft = mainRoof.areaSqft;
    const avgConfidence = mainRoof.confidence;

    // Extract pitch data from main roof features
    let pitch: number | undefined;
    if (mainRoof.attributes && Array.isArray(mainRoof.attributes)) {
      for (const attr of mainRoof.attributes) {
        // Look for roof 3d attributes dynamically
        if (attr.description === 'Roof 3d attributes' && attr.pitch) {
          pitch = attr.pitch;
          break;
        }
      }
    }

    // Extract material information from main dwelling only
    const materials: { metal?: { area: number; confidence: number }; tile?: { area: number; confidence: number } } = {};

    if (mainRoof.attributes && Array.isArray(mainRoof.attributes)) {
      for (const attr of mainRoof.attributes) {
        if (attr.description === 'Roof material' && attr.components && Array.isArray(attr.components)) {
          // Check if the AI detection seems reasonable
          const metalComponent = attr.components.find((c: any) => c.description === 'Metal');
          const tileComponent = attr.components.find((c: any) => c.description === 'Tile');

          // Calculate percentages
          const totalRoofArea = mainRoof.areaSqm;
          const metalPercentage = metalComponent?.areaSqm ? (metalComponent.areaSqm / totalRoofArea) * 100 : 0;
          const tilePercentage = tileComponent?.areaSqm ? (tileComponent.areaSqm / totalRoofArea) * 100 : 0;

          // Only flag as suspicious if we have conflicting high percentages
          // (e.g., both metal and tile are high, which would be impossible)
          const hasConflictingMaterials = metalPercentage > 70 && tilePercentage > 70;

          if (hasConflictingMaterials) {
            console.log(
              '⚠️ AI material detection appears incorrect - conflicting materials detected:',
              `Metal: ${metalPercentage.toFixed(1)}%, Tile: ${tilePercentage.toFixed(1)}%`
            );
            console.log('⚠️ Skipping material detection - user should manually select materials');
            // Don't populate materials - let user select manually
          } else {
            // AI detection seems reasonable, use it
            if (metalComponent && metalComponent.areaSqm > 0) {
              materials.metal = {
                area: Math.round(metalComponent.areaSqm * 10) / 10,
                confidence: Math.round((metalComponent.confidence || 0) * 100) / 100,
              };
            }
            if (tileComponent && tileComponent.areaSqm > 0) {
              materials.tile = {
                area: Math.round(tileComponent.areaSqm * 10) / 10,
                confidence: Math.round((tileComponent.confidence || 0) * 100) / 100,
              };
            }
          }
        }
      }
    }

    // Filter and clean up features for display
    const cleanFeatures = insights.features
      .filter((feature: any) => {
        // Remove deprecated features
        if (feature.description?.includes('(Deprecated)')) {
          return false;
        }

        // Remove very small features (carports/outbuildings)
        if (feature.areaSqm < 20) {
          return false;
        }

        // Remove duplicate "Metal" entries (keep only material detection, not feature detection)
        if (feature.description === 'Metal' && feature.parentId) {
          return false;
        }

        return true;
      })
      .map((feature: any) => ({
        ...feature,
        // Clean up descriptions
        description: feature.description?.replace(' (Deprecated)', ''),
      }));

    return {
      areaSqm: Math.round(totalAreaSqm * 10) / 10,
      areaSqft: Math.round(totalAreaSqft * 10) / 10,
      confidence: Math.round(avgConfidence * 100) / 100,
      pitch: pitch ? Math.round(pitch * 10) / 10 : undefined,
      materials,
      features: cleanFeatures,
    };
  }
}

// Export a singleton instance with configuration
const apiKey = process.env.NEARMAP_API_KEY;
const authToken = process.env.NEARMAP_AUTH_TOKEN;

// Validate environment variables
if (!apiKey || !authToken) {
  console.error('❌ Missing Nearmap API credentials in environment variables:');
  console.error('   - NEARMAP_API_KEY');
  console.error('   - NEARMAP_AUTH_TOKEN');
  console.error('   Please create a .env file with these variables.');
  console.error('   See .env.example for the required format.');
}

export const nearmapSDK = new NearmapSDK({
  apiKey: apiKey || '',
  authToken: authToken || '',
});

export default NearmapSDK;
