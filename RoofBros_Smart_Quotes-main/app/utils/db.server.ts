import { neon } from '@neondatabase/serverless';

// Get database connection string from environment variables
// Vercel automatically provides POSTGRES_URL when you add a Neon database
const sql = neon(process.env.POSTGRES_URL || '');

export interface QuoteRecord {
  id: string;
  created_at: Date;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  business_name?: string;
  project_description?: string;
  is_urgent: boolean;
  tile_type: 'terracotta' | 'concrete' | 'metal';
  selected_profile: string;
  selected_color: string;
  selected_job_type: 'restoration' | 'new';
  selected_paint_brand?: string;
  is_metal_roof: boolean;
  metal_roof_area?: number;
  metal_roof_confidence?: number;
  roof_area?: number;
  pitch?: number;
  address?: string;
  image_url?: string;
  calculation_result?: unknown; // JSONB field
  email_message_id?: string;
  roof_features?: unknown; // JSONB field for roof polygon features
  bbox?: string; // Geographic bounds of the image
  ridge_linear_meters?: number; // Ridge length in linear meters
}

/**
 * Initialize the database schema
 * Call this once to create the quotes table
 */
export async function initializeDatabase() {
  try {
    await sql`
      CREATE TABLE IF NOT EXISTS quotes (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        first_name VARCHAR(80) NOT NULL,
        last_name VARCHAR(80) NOT NULL,
        email VARCHAR(120) NOT NULL,
        phone VARCHAR(32) NOT NULL,
        business_name VARCHAR(120),
        project_description TEXT,
        is_urgent BOOLEAN DEFAULT FALSE,
        tile_type VARCHAR(20) NOT NULL,
        selected_profile VARCHAR(80) NOT NULL,
        selected_color VARCHAR(40) NOT NULL,
        selected_job_type VARCHAR(20) NOT NULL,
        selected_paint_brand VARCHAR(80),
        is_metal_roof BOOLEAN DEFAULT FALSE,
        metal_roof_area NUMERIC(10, 2),
        metal_roof_confidence NUMERIC(5, 2),
        roof_area NUMERIC(10, 2),
        pitch NUMERIC(5, 2),
        address TEXT,
        image_url TEXT,
        calculation_result JSONB,
        email_message_id VARCHAR(255),
        roof_features JSONB,
        bbox VARCHAR(255),
        ridge_linear_meters NUMERIC(10, 2)
      );
    `;

    // Create index on created_at for faster sorting
    await sql`
      CREATE INDEX IF NOT EXISTS idx_quotes_created_at ON quotes(created_at DESC);
    `;

    // Create index on email for searching
    await sql`
      CREATE INDEX IF NOT EXISTS idx_quotes_email ON quotes(email);
    `;

    console.log('✅ Database initialized successfully');
  } catch (error) {
    console.error('❌ Error initializing database:', error);
    throw error;
  }
}

/**
 * Save a quote to the database
 */
export async function saveQuote(quoteData: {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  businessName?: string;
  projectDescription?: string;
  isUrgent: boolean;
  tileType: 'terracotta' | 'concrete' | 'metal';
  selectedProfile: string;
  selectedColor: string;
  selectedJobType: 'restoration' | 'new';
  selectedPaintBrand?: string;
  isMetalRoof?: boolean;
  metalRoofArea?: number;
  metalRoofConfidence?: number;
  roofArea?: number;
  pitch?: number;
  address?: string;
  imageUrl?: string;
  calculationResult?: unknown;
  emailMessageId?: string;
  roofFeatures?: unknown;
  bbox?: string;
  ridgeLinearMeters?: number;
}): Promise<string> {
  try {
    const result = await sql`
      INSERT INTO quotes (
        first_name,
        last_name,
        email,
        phone,
        business_name,
        project_description,
        is_urgent,
        tile_type,
        selected_profile,
        selected_color,
        selected_job_type,
        selected_paint_brand,
        is_metal_roof,
        metal_roof_area,
        metal_roof_confidence,
        roof_area,
        pitch,
        address,
        image_url,
        calculation_result,
        email_message_id,
        roof_features,
        bbox,
        ridge_linear_meters
      ) VALUES (
        ${quoteData.firstName},
        ${quoteData.lastName},
        ${quoteData.email},
        ${quoteData.phone},
        ${quoteData.businessName || null},
        ${quoteData.projectDescription || null},
        ${quoteData.isUrgent},
        ${quoteData.tileType},
        ${quoteData.selectedProfile},
        ${quoteData.selectedColor},
        ${quoteData.selectedJobType},
        ${quoteData.selectedPaintBrand || null},
        ${quoteData.isMetalRoof || false},
        ${quoteData.metalRoofArea || null},
        ${quoteData.metalRoofConfidence || null},
        ${quoteData.roofArea || null},
        ${quoteData.pitch || null},
        ${quoteData.address || null},
        ${quoteData.imageUrl || null},
        ${quoteData.calculationResult ? JSON.stringify(quoteData.calculationResult) : null},
        ${quoteData.emailMessageId || null},
        ${quoteData.roofFeatures ? JSON.stringify(quoteData.roofFeatures) : null},
        ${quoteData.bbox || null},
        ${quoteData.ridgeLinearMeters || null}
      )
      RETURNING id;
    `;

    return result[0].id as string;
  } catch (error) {
    console.error('Error saving quote to database:', error);
    throw error;
  }
}

/**
 * Get all quotes with pagination
 */
export async function getAllQuotes(limit = 50, offset = 0): Promise<QuoteRecord[]> {
  try {
    const result = await sql`
      SELECT * FROM quotes
      ORDER BY created_at DESC
      LIMIT ${limit}
      OFFSET ${offset};
    `;

    return result as QuoteRecord[];
  } catch (error) {
    console.error('Error fetching quotes:', error);
    throw error;
  }
}

/**
 * Get total count of quotes
 */
export async function getQuotesCount(): Promise<number> {
  try {
    const result = await sql`
      SELECT COUNT(*) as count FROM quotes;
    `;

    return Number(result[0].count);
  } catch (error) {
    console.error('Error counting quotes:', error);
    throw error;
  }
}

/**
 * Get a single quote by ID
 */
export async function getQuoteById(id: string): Promise<QuoteRecord | null> {
  try {
    const result = await sql`
      SELECT * FROM quotes
      WHERE id = ${id}
      LIMIT 1;
    `;

    return (result[0] as QuoteRecord) || null;
  } catch (error) {
    console.error('Error fetching quote:', error);
    throw error;
  }
}

export { sql };
