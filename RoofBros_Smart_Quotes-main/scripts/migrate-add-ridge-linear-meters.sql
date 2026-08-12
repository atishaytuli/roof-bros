-- Migration: Add ridge_linear_meters column to quotes table
-- Run this in your Neon SQL Editor

ALTER TABLE quotes
ADD COLUMN IF NOT EXISTS ridge_linear_meters NUMERIC(10, 2);
