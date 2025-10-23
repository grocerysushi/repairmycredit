# Login Troubleshooting Guide

## Issue: Nothing happens when clicking "Sign In"

This typically means one of these issues:

### Most Common Issue: Account Doesn't Exist Yet

**You need to CREATE the account first before you can login!**

## SOLUTION: Create Your Admin Account

Follow these steps **IN ORDER**:

### Step 1: Sign Up (Create the Account)

1. Go to: **http://localhost:3000/auth/signup**
2. Enter the email: `admin@creditboost.com`
3. Enter the password: `Admin123!`
4. Click "Create account"
5. Wait for the success message or email confirmation

**IMPORTANT**: You MUST sign up FIRST. The account doesn't exist until you create it!

### Step 2: Check Your Browser Console

While on the login page, press F12 to open Developer Tools, then:

1. Go to the "Console" tab
2. Try logging in again
3. Look for any error messages that appear in red
4. Common errors and what they mean:

**"Invalid login credentials"**
- The account doesn't exist yet → Go to /auth/signup first
- Or the password is wrong → Make sure you're using exactly `Admin123!`

**"Email not confirmed"**
- Check your email for a confirmation link
- Or disable email confirmation in Supabase (see below)

**No error appears at all**
- Check the Network tab for failed requests
- The Supabase connection might not be working

### Step 3: Verify Supabase Connection

1. Open browser console (F12)
2. Try logging in
3. Check if you see these console logs:
   - "Attempting login with email: ..."
   - "Login response: ..."

If you DON'T see these logs, the JavaScript isn't running. Try:
- Hard refresh: Ctrl+Shift+R (or Cmd+Shift+R on Mac)
- Clear browser cache
- Try a different browser

### Step 4: Check Supabase Configuration

1. Go to: https://supabase.com/dashboard/project/kacqnscivqkursiwxvdr
2. Click "Authentication" in the sidebar
3. Click "Users" tab
4. Check if any users exist

**If NO users exist:**
- You need to sign up first at /auth/signup

**If user exists but can't login:**
- Check if "Email Confirmed" is true
- If false, either click the confirmation email or disable email confirmation

### Step 5: Disable Email Confirmation (For Testing)

If you want to skip email confirmation for faster testing:

1. Go to Supabase Dashboard → Authentication
2. Click "Providers"
3. Click "Email" provider
4. Scroll to "Email Confirmations"
5. **Toggle OFF** "Enable email confirmations"
6. Click "Save"

Now when you sign up, you'll be logged in automatically!

## Step-by-Step: Complete Setup

Here's the COMPLETE process from scratch:

### 1. Make Sure Database is Set Up

```sql
-- Run this in Supabase SQL Editor
-- (You should have already done this)
```
Check if tables exist:
- Go to Supabase → Table Editor
- Look for tables: profiles, dispute_items, etc.
- If they DON'T exist, run `supabase/schema.sql`

### 2. Create Your First Account

**Option A: With Email Confirmation Disabled (Recommended for testing)**
1. Disable email confirmation in Supabase (see Step 5 above)
2. Go to http://localhost:3000/auth/signup
3. Sign up with admin@creditboost.com / Admin123!
4. You'll be automatically logged in

**Option B: With Email Confirmation Enabled**
1. Go to http://localhost:3000/auth/signup
2. Sign up with admin@creditboost.com / Admin123!
3. Check your email inbox
4. Click the confirmation link
5. You'll be redirected to the dashboard

### 3. Grant Admin Privileges

After creating the account, run this SQL in Supabase SQL Editor:

```sql
-- First, run the admin setup if you haven't
-- (Copy contents of supabase/admin-setup.sql and run it)

-- Then grant admin privileges
UPDATE profiles SET role = 'admin'
WHERE user_id = (
    SELECT id FROM auth.users
    WHERE email = 'admin@creditboost.com'
);

INSERT INTO admin_users (user_id, permissions)
VALUES (
    (SELECT id FROM auth.users WHERE email = 'admin@creditboost.com'),
    '{"all": true, "manage_users": true, "view_analytics": true}'::jsonb
)
ON CONFLICT (user_id) DO NOTHING;
```

### 4. Login and Access Admin Panel

1. Go to http://localhost:3000/auth/login
2. Enter: admin@creditboost.com / Admin123!
3. Click "Sign in"
4. You should be redirected to /dashboard
5. Navigate to http://localhost:3000/admin

## Detailed Debugging Steps

### Check Browser Console for Errors

1. Press F12 to open Developer Tools
2. Go to "Console" tab
3. Refresh the page
4. Try logging in
5. Look for error messages

Common console errors:

**"Failed to fetch"**
- Supabase might be down
- Check internet connection
- Verify .env.local has correct Supabase URL

**"Invalid API key"**
- Check NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local
- Make sure it matches your Supabase project

**CORS errors**
- Shouldn't happen with Supabase
- Try a different browser

### Check Network Tab

1. Press F12 → Network tab
2. Try logging in
3. Look for a request to Supabase
4. Check the response

**Status 400 (Bad Request)**
- Usually means invalid credentials
- Account doesn't exist or wrong password

**Status 422 (Unprocessable Entity)**
- Email not confirmed
- Disable email confirmation in Supabase

**No request appears**
- JavaScript isn't running
- Check for errors in Console tab

### Verify Environment Variables

Check your `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=https://kacqnscivqkursiwxvdr.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

If these are wrong or missing:
1. Copy from .env.local.example
2. Get correct values from Supabase Dashboard → Settings → API
3. Restart the dev server: `npm run dev`

## Quick Test

To verify everything is working:

1. **Test Supabase Connection**
   - Open browser console on login page
   - Type: `console.log("Supabase URL:", process.env.NEXT_PUBLIC_SUPABASE_URL)`
   - You should see your Supabase URL

2. **Create a Test Account**
   - Go to /auth/signup
   - Use a different email: test@test.com / Test123!
   - See if signup works

3. **Check Supabase Dashboard**
   - Go to Authentication → Users
   - Verify the user was created
   - Check "Email Confirmed" status

## Still Not Working?

### Last Resort Checks

1. **Restart Everything**
   ```bash
   # Stop the dev server (Ctrl+C)
   rm -rf .next
   npm run dev
   ```

2. **Try Incognito/Private Browser**
   - Rules out browser cache issues
   - Rules out extension conflicts

3. **Check Supabase Status**
   - Go to: https://status.supabase.com
   - Make sure all systems are operational

4. **Verify Project Region**
   - Some regions may have issues
   - Check Supabase Dashboard for any alerts

5. **Create Account Directly in Supabase**
   - Go to Supabase → Authentication → Users
   - Click "Add user"
   - Add manually with email/password
   - Then try logging in

## Contact Support

If none of this works, gather this info:

1. Browser console errors (screenshot)
2. Network tab showing the login request (screenshot)
3. Supabase project ID
4. What you see when you click "Sign in" (exactly what happens)

Then check:
- Supabase documentation: https://supabase.com/docs
- Next.js documentation: https://nextjs.org/docs
- Open an issue with all the above info

## Summary: Most Common Solution

**99% of the time, the issue is:**

1. You haven't created the account yet
   → Go to /auth/signup FIRST

2. Email confirmation is enabled but you haven't confirmed
   → Check your email OR disable confirmations in Supabase

3. Wrong password
   → Make sure you're using exactly: `Admin123!`

**The fix:**
1. Go to http://localhost:3000/auth/signup
2. Create account with admin@creditboost.com / Admin123!
3. Confirm email (or disable confirmations)
4. Then go to /auth/login and sign in
5. After login, run the SQL to grant admin privileges
6. Access /admin

That's it! 🎉
