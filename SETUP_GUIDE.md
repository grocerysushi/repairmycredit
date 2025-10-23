# CreditBoost - Complete Setup Guide

This guide will walk you through setting up CreditBoost from scratch.

## Prerequisites

- Node.js 18+ installed
- A Supabase account (free tier works great)
- Git (optional, for version control)

## Step 1: Supabase Project Setup

### 1.1 Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com) and sign up/login
2. Click "New Project"
3. Fill in:
   - Project name: `creditboost`
   - Database password: Choose a strong password (save it!)
   - Region: Choose closest to your target users
4. Click "Create new project"
5. Wait for the project to be provisioned (2-3 minutes)

### 1.2 Get Your Project Credentials

1. In your Supabase project dashboard, click on the ⚙️ icon (Settings) in the sidebar
2. Navigate to "API" under Project Settings
3. Copy the following:
   - **Project URL** (looks like: `https://xxxxx.supabase.co`)
   - **anon/public key** (under "Project API keys")
   - **service_role key** (under "Project API keys" - keep this secret!)

### 1.3 Set Up the Database Schema

1. In Supabase dashboard, go to "SQL Editor" in the sidebar
2. Click "New query"
3. Copy the entire contents of `supabase/schema.sql` from this project
4. Paste it into the SQL editor
5. Click "Run" (or press Ctrl/Cmd + Enter)
6. Wait for it to complete - you should see "Success. No rows returned"

This creates:
- All database tables (profiles, credit_reports, dispute_items, etc.)
- Row Level Security (RLS) policies
- Indexes for performance
- Triggers for automatic timestamp updates

### 1.4 Set Up Storage Buckets

#### Create credit-reports bucket:
1. Go to "Storage" in the Supabase sidebar
2. Click "Create a new bucket"
3. Name: `credit-reports`
4. Set to "Private"
5. Click "Create bucket"

#### Add policies for credit-reports:
1. Click on the `credit-reports` bucket
2. Go to "Policies" tab
3. Click "New policy" → "Create a policy from scratch"

**Upload Policy:**
- Policy name: `Allow authenticated users to upload their files`
- Target roles: `authenticated`
- Policy definition:
```sql
(bucket_id = 'credit-reports'::text AND (storage.foldername(name))[1] = auth.uid()::text)
```
- With check: Same as above
- Allowed operations: SELECT, INSERT

**Read Policy:**
- Policy name: `Allow users to read their own files`
- Target roles: `authenticated`
- Policy definition:
```sql
(bucket_id = 'credit-reports'::text AND (storage.foldername(name))[1] = auth.uid()::text)
```
- Allowed operations: SELECT

#### Create dispute-letters bucket:
1. Click "Create a new bucket"
2. Name: `dispute-letters`
3. Set to "Private"
4. Click "Create bucket"

#### Add policy for dispute-letters:
**Read Policy:**
- Policy name: `Allow users to read their own letters`
- Target roles: `authenticated`
- Policy definition:
```sql
(bucket_id = 'dispute-letters'::text AND (storage.foldername(name))[1] = auth.uid()::text)
```
- Allowed operations: SELECT, INSERT

### 1.5 Configure Authentication

1. Go to "Authentication" in the Supabase sidebar
2. Click "Providers" tab
3. Email provider should be enabled by default
4. Configure the following settings in "Email" provider:
   - **Enable email confirmations**: Toggle ON (recommended for production)
   - **Enable email confirmations**: Toggle OFF for development (faster testing)

## Step 2: Local Project Setup

### 2.1 Install Dependencies

```bash
cd repairmycredit
npm install
```

### 2.2 Configure Environment Variables

The `.env.local` file has already been created with your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://kacqnscivqkursiwxvdr.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

These are already configured and ready to use.

### 2.3 Start the Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Step 3: Test the Application

### 3.1 Create a Test Account

1. Open `http://localhost:3000` in your browser
2. Click "Sign Up" in the top right
3. Enter an email and password (at least 8 characters)
4. Click "Create account"

**If email confirmation is enabled:**
- Check your email for a confirmation link
- Click the link to verify your account
- You'll be redirected to the dashboard

**If email confirmation is disabled:**
- You'll be automatically logged in and redirected to the dashboard

### 3.2 Complete Your Profile

1. Click "Settings" in the navigation
2. Fill in your profile information:
   - Full Name (required)
   - Street Address (required)
   - City (required)
   - State (required)
   - Zip Code (required)
   - Date of Birth (optional but recommended)
   - Last 4 of SSN (optional but recommended)
   - Phone Number (optional)
3. Click "Save Profile"

### 3.3 Test Core Features

#### Upload Credit Report:
1. Go to Dashboard → "Upload Credit Report"
2. Select a PDF, JPG, or PNG file (max 10MB)
3. Click "Upload and Analyze"
4. System will automatically create sample dispute items

#### View Disputes:
1. Go to "Disputes" in the navigation
2. You should see the auto-generated dispute items
3. Click on a dispute to view details

#### Generate Dispute Letters:
1. Click "Generate Letter" on any pending dispute
2. Review the dispute details
3. Click "Generate Dispute Letters"
4. Download the PDFs for each bureau

#### Improvement Plan:
1. Go to "Improvement Plan" in the navigation
2. Click "Create Improvement Plan"
3. View and interact with recommendations and milestones
4. Check off completed items to track progress

## Step 4: Production Deployment (Optional)

### Deploy to Vercel (Recommended)

1. Push your code to GitHub:
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin <your-github-repo-url>
git push -u origin main
```

2. Go to [vercel.com](https://vercel.com) and sign in with GitHub
3. Click "Import Project"
4. Select your repository
5. Configure environment variables:
   - Add the three environment variables from `.env.local`
6. Click "Deploy"

### Update Supabase Configuration

After deployment, update your Supabase project:

1. Go to Authentication → URL Configuration
2. Add your Vercel URL to:
   - Site URL: `https://your-app.vercel.app`
   - Redirect URLs: `https://your-app.vercel.app/auth/callback`

## Troubleshooting

### Database Connection Issues

**Error: "relation does not exist"**
- Run the SQL schema again in Supabase SQL Editor
- Make sure all tables were created successfully

**Error: "new row violates row-level security policy"**
- Verify RLS policies were created correctly
- Check that user is authenticated

### Storage Issues

**Error: "Storage bucket not found"**
- Create the `credit-reports` and `dispute-letters` buckets
- Ensure they're set to "Private"

**Error: "Access denied"**
- Check storage bucket policies
- Verify policies allow authenticated users to upload/read

### Authentication Issues

**Email confirmation not received:**
- Check Supabase Authentication logs
- Verify email settings in Supabase Auth
- Consider disabling email confirmation for development

**Redirect loop:**
- Check middleware.ts configuration
- Verify environment variables are set correctly

### Build Issues

**Module not found errors:**
```bash
rm -rf node_modules package-lock.json
npm install
```

**Type errors:**
```bash
npm run build
```
Fix any TypeScript errors shown

## Additional Configuration

### Email Templates (Optional)

Customize the confirmation and password reset emails:

1. Go to Authentication → Email Templates in Supabase
2. Edit the templates to match your branding
3. Save changes

### Custom Domain (Optional)

1. Add your domain in Vercel project settings
2. Update Supabase redirect URLs
3. Update CORS settings if needed

## Security Checklist

Before going to production:

- [ ] Enable email confirmations
- [ ] Review and test all RLS policies
- [ ] Secure your `SUPABASE_SERVICE_ROLE_KEY` (never expose client-side)
- [ ] Enable 2FA on Supabase account
- [ ] Set up monitoring and alerts
- [ ] Review storage bucket policies
- [ ] Test the entire user flow
- [ ] Add rate limiting if needed
- [ ] Review error handling

## Need Help?

- Check the [Supabase Documentation](https://supabase.com/docs)
- Check the [Next.js Documentation](https://nextjs.org/docs)
- Open an issue on GitHub

## Next Steps

Now that your application is set up, you can:

1. Customize the UI and styling to match your brand
2. Add more error types and dispute templates
3. Integrate with credit monitoring APIs
4. Add email notifications for dispute updates
5. Implement analytics to track user behavior
6. Add more educational content about credit repair

Congratulations! Your CreditBoost application is now ready to use! 🎉
