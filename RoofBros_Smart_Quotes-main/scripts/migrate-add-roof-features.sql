-- Migration: Add roof_features and bbox columns to quotes table
-- Run this SQL in your Neon SQL Editor to add the new columns

-- Add roof_features column (JSONB for storing polygon coordinates)
ALTER TABLE quotes 
ADD COLUMN IF NOT EXISTS roof_features JSONB;

-- Add bbox column (VARCHAR for storing geographic bounds)
ALTER TABLE quotes 
ADD COLUMN IF NOT EXISTS bbox VARCHAR(255);

-- Verify the columns were added
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'quotes' 
AND column_name IN ('roof_features', 'bbox');
