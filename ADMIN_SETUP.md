# Admin Setup Guide

This guide will help you set up admin access for CreditBoost.

## Quick Setup (Recommended)

### Step 1: Run Admin SQL Setup

1. Go to your Supabase project: https://supabase.com/dashboard/project/kacqnscivqkursiwxvdr

2. Click **SQL Editor** in the left sidebar

3. Click **New query**

4. Copy the entire contents of `supabase/admin-setup.sql`

5. Paste and click **Run**

### Step 2: Create Your Admin Account

**Option A: Create a new admin account**

1. Go to http://localhost:3000/auth/signup

2. Create an account with your admin email:
   - Email: `admin@creditboost.com` (or your preferred admin email)
   - Password: `Admin123!` (or your preferred secure password)

3. Complete the signup process

**Option B: Use an existing account**

Skip this step if you want to make an existing account an admin.

### Step 3: Grant Admin Privileges

1. Go back to Supabase SQL Editor

2. Run this query (replace the email with your admin email):

```sql
-- Make user an admin
UPDATE profiles
SET role = 'admin'
WHERE user_id = (
    SELECT id FROM auth.users
    WHERE email = 'admin@creditboost.com'
);

-- Add admin permissions
INSERT INTO admin_users (user_id, permissions)
VALUES (
    (SELECT id FROM auth.users WHERE email = 'admin@creditboost.com'),
    '{"all": true, "manage_users": true, "view_analytics": true, "manage_disputes": true}'::jsonb
)
ON CONFLICT (user_id) DO NOTHING;
```

3. Click **Run**

### Step 4: Test Admin Access

1. Log out if you're currently logged in

2. Log in with your admin credentials at http://localhost:3000/auth/login

3. Once logged in, navigate to: **http://localhost:3000/admin**

4. You should see the Admin Dashboard!

---

## Default Admin Credentials (Recommended)

For quick setup, here are the recommended credentials:

```
Email: admin@creditboost.com
Password: Admin123!
```

**IMPORTANT**: Change the password immediately after first login!

To change password:
1. Go to Settings in the admin panel
2. Update your password
3. Use a strong, unique password

---

## Admin Features

Once you have admin access, you can:

### Admin Dashboard (`/admin`)
- View system-wide statistics
- Monitor total users, disputes, and letters
- See recent activity
- Check system status

### User Management (`/admin/users`)
- View all registered users
- See user profiles and activity
- Monitor user engagement

### Dispute Management (`/admin/disputes`)
- View all disputes across all users
- Monitor dispute statuses
- Track resolution rates

### Analytics (`/admin/analytics`)
- Detailed system analytics
- User growth metrics
- Dispute statistics
- Success rates

---

## Security Best Practices

### 1. Strong Passwords
- Use at least 12 characters
- Include uppercase, lowercase, numbers, and symbols
- Don't reuse passwords from other sites

### 2. Limit Admin Accounts
- Only create admin accounts for trusted personnel
- Regularly audit admin user list

### 3. Two-Factor Authentication (Recommended)
To enable 2FA in Supabase:
1. Go to Authentication → Policies
2. Enable Multi-Factor Authentication
3. Configure as required

### 4. Monitor Admin Activity
- Regularly check admin access logs in Supabase
- Review recent changes and actions

### 5. Secure Credentials
- Never commit credentials to git
- Use environment variables for production
- Store credentials in a secure password manager

---

## Admin Permissions

The admin system supports granular permissions:

```json
{
  "all": true,              // Full access to everything
  "manage_users": true,     // Can view and manage users
  "view_analytics": true,   // Can view analytics
  "manage_disputes": true,  // Can view and manage disputes
  "system_settings": true   // Can change system settings
}
```

To set custom permissions for an admin:

```sql
UPDATE admin_users
SET permissions = '{
    "all": false,
    "manage_users": true,
    "view_analytics": true,
    "manage_disputes": false,
    "system_settings": false
}'::jsonb
WHERE user_id = (SELECT id FROM auth.users WHERE email = 'limited-admin@example.com');
```

---

## Multiple Admin Accounts

To create additional admin accounts:

1. Have them sign up at `/auth/signup`

2. Run this SQL for each new admin:

```sql
-- Replace with their email
UPDATE profiles
SET role = 'admin'
WHERE user_id = (SELECT id FROM auth.users WHERE email = 'new-admin@example.com');

INSERT INTO admin_users (user_id, permissions)
VALUES (
    (SELECT id FROM auth.users WHERE email = 'new-admin@example.com'),
    '{"all": true}'::jsonb
);
```

---

## Revoking Admin Access

To remove admin access from a user:

```sql
-- Remove admin role
UPDATE profiles
SET role = 'user'
WHERE user_id = (SELECT id FROM auth.users WHERE email = 'ex-admin@example.com');

-- Remove admin permissions
DELETE FROM admin_users
WHERE user_id = (SELECT id FROM auth.users WHERE email = 'ex-admin@example.com');
```

---

## Troubleshooting

### "Access Denied" when accessing /admin

**Cause**: User doesn't have admin role

**Solution**:
1. Verify the admin SQL setup was run
2. Check the user's role in the profiles table:
   ```sql
   SELECT email, role FROM auth.users
   JOIN profiles ON auth.users.id = profiles.user_id
   WHERE email = 'your-email@example.com';
   ```
3. If role is not 'admin', run the grant admin privileges SQL again

### Admin dashboard shows "Not Found"

**Cause**: Admin pages not properly set up

**Solution**:
- Verify the `/app/admin` folder exists
- Restart the development server: `npm run dev`

### Can't see other users' data

**Cause**: RLS policies not updated

**Solution**:
- Re-run the `admin-setup.sql` file
- Verify the admin RLS policies were created

---

## Production Deployment

When deploying to production:

1. **Create production admin account**
   - Use a different, secure email
   - Use a very strong password
   - Store credentials securely

2. **Update admin SQL**
   - Run `admin-setup.sql` on production database
   - Grant admin privileges to production admin email

3. **Secure the admin panel**
   - Consider adding IP whitelist
   - Enable 2FA
   - Use HTTPS only
   - Monitor access logs

4. **Environment variables**
   - Don't hardcode admin credentials
   - Use Supabase vault for sensitive data

---

## Quick Reference

### Access Admin Panel
```
URL: http://localhost:3000/admin
```

### Create Admin User (SQL)
```sql
UPDATE profiles SET role = 'admin'
WHERE user_id = (SELECT id FROM auth.users WHERE email = 'YOUR_EMAIL');

INSERT INTO admin_users (user_id, permissions)
VALUES ((SELECT id FROM auth.users WHERE email = 'YOUR_EMAIL'), '{"all": true}'::jsonb);
```

### Check Admin Status (SQL)
```sql
SELECT u.email, p.role, a.permissions
FROM auth.users u
JOIN profiles p ON u.id = p.user_id
LEFT JOIN admin_users a ON u.id = a.user_id
WHERE u.email = 'YOUR_EMAIL';
```

### List All Admins (SQL)
```sql
SELECT u.email, p.role, a.permissions
FROM auth.users u
JOIN profiles p ON u.id = p.user_id
JOIN admin_users a ON u.id = a.user_id
WHERE p.role = 'admin';
```

---

## Support

If you need help with admin setup:
1. Check this guide thoroughly
2. Review Supabase documentation
3. Check application logs
4. Open an issue on GitHub

---

**Remember**: With great power comes great responsibility. Admins have access to all user data. Always follow security best practices and respect user privacy.
