# Quick Database Setup

You've already created your Neon database! Here's how to get it set up:

## Option 1: Initialize via SQL (Easiest)

1. Go to your Neon dashboard: https://console.neon.tech
2. Select your project
3. Click on **SQL Editor**
4. Copy and paste the contents of `scripts/init-db.sql`
5. Click **Run**

Done! ✅

## Option 2: Initialize via Script

1. Create a `.env` file in the root directory (if you don't have one):
   ```bash
   POSTGRES_URL=postgresql://neondb_owner:npg_xA8atMm9XDib@ep-late-dust-a7k3a4nl-pooler.ap-southeast-2.aws.neon.tech/neondb?sslmode=require
   ADMIN_PASSWORD=your-secure-password-here
   ADMIN_SESSION_SECRET=generate-a-random-secret-here
   ```

2. Run the initialization script:
   ```bash
   npm run db:init
   ```

## Set Environment Variables in Vercel

Make sure these are set in your Vercel project settings:

1. Go to your Vercel project → **Settings** → **Environment Variables**
2. Add these variables:

   - `POSTGRES_URL` = `postgresql://neondb_owner:npg_xA8atMm9XDib@ep-late-dust-a7k3a4nl-pooler.ap-southeast-2.aws.neon.tech/neondb?sslmode=require`
   - `ADMIN_PASSWORD` = (set a strong password for admin login)
   - `ADMIN_SESSION_SECRET` = (generate with: `openssl rand -base64 32`)

## Test the Setup

1. Start your dev server: `npm run dev`
2. Submit a test quote through the app
3. Go to `/admin/login` and login with your `ADMIN_PASSWORD`
4. You should see your quote in the list at `/admin/quotes`

## Troubleshooting

If you get connection errors:
- Verify `POSTGRES_URL` is set correctly in Vercel
- Make sure you're using the pooled connection string (with `-pooler` in the hostname)
- Check that the database is active in Neon dashboard
