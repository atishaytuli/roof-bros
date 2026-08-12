-- Database initialization SQL
-- Copy and paste this into the Neon SQL Editor to initialize your database

-- Create quotes table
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

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_quotes_created_at ON quotes(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_quotes_email ON quotes(email);
