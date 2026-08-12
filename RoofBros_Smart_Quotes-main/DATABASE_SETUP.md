# Database Setup Guide

This guide will help you set up the Neon database for storing quotes in your Vercel deployment.

## Step 1: Create Neon Database in Vercel

1. Go to your Vercel project dashboard
2. Navigate to the **Storage** tab
3. Click **Create Database**
4. Select **Neon** (Postgres)
5. Choose a name for your database (e.g., "roofbros-quotes")
6. Select a region close to your users
7. Click **Create**

Vercel will automatically:
- Create the database
- Add the `POSTGRES_URL` environment variable to your project
- Set up connection pooling

## Step 2: Initialize Database Schema

After creating the database, you need to run the initialization script once:

### Option 1: Using curl (from terminal)

```bash
curl -X POST https://your-app.vercel.app/api/init-db \
  -H "Authorization: Bearer your-secret-key"
```

### Option 2: Using the Vercel CLI

```bash
vercel env pull .env.local
# Add DB_INIT_SECRET to your .env.local
echo "DB_INIT_SECRET=your-secret-key" >> .env.local

# Then make the request
curl -X POST http://localhost:3000/api/init-db \
  -H "Authorization: Bearer your-secret-key"
```

### Option 3: Direct SQL (via Neon Dashboard)

1. Go to your Neon project dashboard
2. Open the SQL Editor
3. Run this SQL:

```sql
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
  bbox VARCHAR(255)
);

CREATE INDEX IF NOT EXISTS idx_quotes_created_at ON quotes(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_quotes_email ON quotes(email);
```

**If you already have an existing database**, run this migration to add the new columns:

```sql
ALTER TABLE quotes 
ADD COLUMN IF NOT EXISTS roof_features JSONB,
ADD COLUMN IF NOT EXISTS bbox VARCHAR(255);
```

## Step 3: Set Environment Variables

Add these environment variables in your Vercel project settings:

1. Go to **Settings** → **Environment Variables**
2. Add the following:

- `ADMIN_PASSWORD` - Password for admin login (set a strong password)
- `ADMIN_SESSION_SECRET` - Random secret for session encryption (generate with `openssl rand -base64 32`)
- `DB_INIT_SECRET` - Secret key for database initialization endpoint (optional, for security)

## Step 4: Access Admin Panel

1. Navigate to `/admin/login` on your deployed app
2. Enter the password you set in `ADMIN_PASSWORD`
3. You'll be redirected to `/admin/quotes` where you can view all quotes

## Routes Created

- `/admin/login` - Admin login page
- `/admin/quotes` - List of all quotes (paginated)
- `/admin/quotes/:id` - Detailed view of a single quote
- `/admin/logout` - Logout endpoint

## Database Schema

The `quotes` table stores:
- Customer information (name, email, phone, business)
- Project details (job type, tile type, profile, color)
- Roof measurements (area, pitch, address)
- Calculation results (JSONB field)
- Metal roof specific data
- Timestamps and metadata

## Notes

- The email service code is kept but not called (commented out in `api.send-quote.ts`)
- All quotes are now saved to the database instead of being emailed
- The admin panel is password-protected using session cookies
- Quotes are paginated (50 per page by default)

## Troubleshooting

### Database connection errors

If you see connection errors:
1. Verify `POSTGRES_URL` is set in Vercel environment variables
2. Check that the database is active in Neon dashboard
3. Ensure the database region matches your Vercel deployment region

### Schema initialization fails

If initialization fails:
- Check that you have the correct `DB_INIT_SECRET` (if set)
- Verify the `POSTGRES_URL` is correct
- Try running the SQL directly in Neon dashboard

### Admin login not working

- Verify `ADMIN_PASSWORD` is set in environment variables
- Check that `ADMIN_SESSION_SECRET` is set
- Clear browser cookies and try again
