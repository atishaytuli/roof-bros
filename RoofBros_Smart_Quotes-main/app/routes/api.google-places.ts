import { json, type ActionFunctionArgs } from '@remix-run/node';

export async function action({ request }: ActionFunctionArgs) {
  if (request.method !== 'POST') {
    return json({ error: 'Method not allowed' }, { status: 405 });
  }

  try {
    const formData = await request.formData();
    const query = formData.get('query') as string;

    if (!query || query.length < 3) {
      return json({ suggestions: [] });
    }

    // Get Google API key from environment variable
    const apiKey = process.env.GOOGLE_MAPS_API_KEY;
    
    if (!apiKey) {
      console.warn('Google Maps API key not found in environment variables. Autocomplete will be disabled.');
      // Return empty suggestions gracefully - the app will still work, just without autocomplete
      return json({ suggestions: [] });
    }

    // Call Google Places API (New) Autocomplete endpoint
    const response = await fetch(
      `https://places.googleapis.com/v1/places:autocomplete`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask': 'suggestions.placePrediction.placeId,suggestions.placePrediction.text,suggestions.placePrediction.structuredFormat',
        },
        body: JSON.stringify({
          input: query,
          includedRegionCodes: ['AU'],
          includedPrimaryTypes: ['street_address', 'premise', 'subpremise'],
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      
      // Check if API is disabled or not enabled
      if (response.status === 403 || response.status === 400) {
        const errorMessage = errorData?.error?.message || '';
        if (errorMessage.includes('not been used') || errorMessage.includes('disabled') || errorMessage.includes('not enabled')) {
          console.warn('Google Places API (New) is not enabled. Please enable it in Google Cloud Console.');
          // Return empty suggestions gracefully - the app will still work, just without autocomplete
          return json({ suggestions: [] });
        }
      }
      
      // For other errors, log but still return empty suggestions to not break the UI
      console.error('Google Places API error:', response.statusText, errorData);
      return json({ suggestions: [] });
    }

    const data = await response.json();

    // Format suggestions from new API format
    const suggestions = (data.suggestions || []).map((suggestion: any) => {
      const prediction = suggestion.placePrediction;
      if (!prediction) return null;
      
      return {
        description: prediction.text?.text || prediction.structuredFormat?.mainText?.text || '',
        placeId: prediction.placeId,
        structuredFormatting: prediction.structuredFormat,
      };
    }).filter(Boolean);

    return json({ suggestions });
  } catch (error) {
    // Log error but return empty suggestions gracefully so the app continues to work
    console.error('Google Places API error:', error);
    // Return empty suggestions instead of an error to prevent UI breakage
    // The address input will still work, just without autocomplete suggestions
    return json({ suggestions: [] });
  }
}

