# Quick Start Guide

Get CreditBoost running in 5 minutes!

## Your Supabase is Already Connected! ✅

Your `.env.local` file has been configured with your Supabase credentials. You're almost ready to go!

## Step 1: Set Up the Database (5 minutes)

1. Go to your Supabase project: https://supabase.com/dashboard/project/kacqnscivqkursiwxvdr

2. Click **SQL Editor** in the left sidebar

3. Click **New query**

4. Open the file `supabase/schema.sql` in this project and copy all the contents

5. Paste into the SQL editor and click **Run**

6. You should see "Success. No rows returned"

## Step 2: Create Storage Buckets (2 minutes)

1. In Supabase, click **Storage** in the left sidebar

2. Click **New bucket**
   - Name: `credit-reports`
   - Set to **Private**
   - Click Create

3. Click **New bucket** again
   - Name: `dispute-letters`
   - Set to **Private**
   - Click Create

4. For each bucket, click on it, go to **Policies** tab:
   - Click **New Policy** → **For full customization**
   - Policy name: `Allow authenticated users`
   - Target roles: `authenticated`
   - Policy definition:
   ```sql
   (bucket_id = 'your-bucket-name'::text AND (storage.foldername(name))[1] = auth.uid()::text)
   ```
   - Operations: SELECT, INSERT
   - Click **Review** then **Save**

## Step 3: Start the App

The development server is already running! Open your browser to:

**http://localhost:3000**

## Step 4: Create Your Account

1. Click **Sign Up** in the top right
2. Enter your email and password
3. Click **Create account**

If email confirmation is enabled, check your email. Otherwise, you'll be logged in automatically!

## Step 5: Complete Your Profile

1. Click **Settings** in the navigation
2. Fill in at least:
   - Full Name
   - Address
   - City
   - State
   - Zip Code
3. Click **Save Profile**

## Step 6: Try It Out!

### Upload a Credit Report
1. Go to **Dashboard** → **Upload Report**
2. Upload any PDF/image file (for demo purposes)
3. Watch it auto-create sample disputes!

### Generate Dispute Letters
1. Go to **Disputes**
2. Click **Generate Letter** on a dispute
3. Click **Generate Dispute Letters**
4. Download the PDFs!

### Track Your Progress
1. Go to **Improvement Plan**
2. Click **Create Improvement Plan**
3. Check off items to track progress!

## Troubleshooting

### Database Error?
- Make sure you ran the `schema.sql` in Supabase SQL Editor
- Check that all tables were created (go to Table Editor in Supabase)

### Storage Error?
- Verify both buckets exist: `credit-reports` and `dispute-letters`
- Check that policies were added correctly
- Make sure buckets are set to "Private"

### Can't Log In?
- Check your Supabase project is active
- Verify environment variables in `.env.local` are correct
- Try restarting the dev server: `npm run dev`

## What's Next?

✅ You now have a fully functional credit repair application!

**Features to explore:**
- Upload real credit reports
- Create custom disputes
- Generate FCRA-compliant letters
- Track bureau responses
- Follow improvement recommendations

**Production deployment:**
- See `SETUP_GUIDE.md` for deploying to Vercel
- See `README.md` for full documentation

---

Need help? Check the full `SETUP_GUIDE.md` or `README.md` files!
