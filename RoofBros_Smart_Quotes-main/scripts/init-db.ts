/**
 * Database initialization script
 * Run this once to set up the database schema
 * 
 * Usage:
 *   npx tsx scripts/init-db.ts
 * 
 * Or set POSTGRES_URL in your environment and run:
 *   POSTGRES_URL="your-connection-string" npx tsx scripts/init-db.ts
 */

import { neon } from '@neondatabase/serverless';
import * as dotenv from 'dotenv';
import { existsSync } from 'fs';

// Load environment variables (try .env.local first, then .env)
if (existsSync('.env.local')) {
  dotenv.config({ path: '.env.local' });
} else {
  dotenv.config();
}

const POSTGRES_URL = process.env.POSTGRES_URL;

if (!POSTGRES_URL) {
  console.error('❌ POSTGRES_URL environment variable is not set');
  console.error('Please set it in your .env file or as an environment variable');
  process.exit(1);
}

const sql = neon(POSTGRES_URL);

async function initializeDatabase() {
  try {
    console.log('🔄 Initializing database schema...');

    // Create quotes table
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
        email_message_id VARCHAR(255)
      );
    `;

    console.log('✅ Created quotes table');

    // Create indexes
    await sql`
      CREATE INDEX IF NOT EXISTS idx_quotes_created_at ON quotes(created_at DESC);
    `;

    console.log('✅ Created index on created_at');

    await sql`
      CREATE INDEX IF NOT EXISTS idx_quotes_email ON quotes(email);
    `;

    console.log('✅ Created index on email');

    // Test the connection by counting rows
    const result = await sql`SELECT COUNT(*) as count FROM quotes;`;
    console.log(`✅ Database connection successful! Current quote count: ${result[0].count}`);

    console.log('\n🎉 Database initialized successfully!');
    console.log('You can now start using the admin panel at /admin/login');
  } catch (error) {
    console.error('❌ Error initializing database:', error);
    if (error instanceof Error) {
      console.error('Error message:', error.message);
    }
    process.exit(1);
  }
}

initializeDatabase();
