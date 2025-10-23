# CreditBoost - Admin Credentials

## Default Admin Login

**IMPORTANT**: These are the recommended default credentials for initial setup. Change them immediately after first login!

### Admin Account
```
Email: admin@creditboost.com
Password: Admin123!
```

### Admin Panel Access
```
URL: http://localhost:3000/admin
```

---

## Setup Instructions

### Quick Setup (3 Steps)

1. **Run the admin SQL setup**
   - Open Supabase SQL Editor
   - Run the contents of `supabase/admin-setup.sql`

2. **Create the admin account**
   - Go to http://localhost:3000/auth/signup
   - Sign up with: `admin@creditboost.com` / `Admin123!`

3. **Grant admin privileges**
   - In Supabase SQL Editor, run:
   ```sql
   UPDATE profiles SET role = 'admin'
   WHERE user_id = (SELECT id FROM auth.users WHERE email = 'admin@creditboost.com');

   INSERT INTO admin_users (user_id, permissions)
   VALUES (
       (SELECT id FROM auth.users WHERE email = 'admin@creditboost.com'),
       '{"all": true, "manage_users": true, "view_analytics": true}'::jsonb
   );
   ```

4. **Login and access admin panel**
   - Login at http://localhost:3000/auth/login
   - Navigate to http://localhost:3000/admin

---

## Supabase Credentials

Your Supabase project is already configured in `.env.local`:

```
Project URL: https://kacqnscivqkursiwxvdr.supabase.co
Project ID: kacqnscivqkursiwxvdr
```

Supabase Dashboard: https://supabase.com/dashboard/project/kacqnscivqkursiwxvdr

---

## Additional Admin Accounts

To create more admin accounts, follow these steps:

1. Have the user sign up normally at `/auth/signup`
2. Run this SQL (replace the email):
   ```sql
   UPDATE profiles SET role = 'admin'
   WHERE user_id = (SELECT id FROM auth.users WHERE email = 'NEW_ADMIN_EMAIL');

   INSERT INTO admin_users (user_id, permissions)
   VALUES (
       (SELECT id FROM auth.users WHERE email = 'NEW_ADMIN_EMAIL'),
       '{"all": true}'::jsonb
   );
   ```

---

## Security Reminders

⚠️ **CRITICAL**:
- Change the default password immediately
- Use a password manager
- Enable 2FA when possible
- Never commit this file to public repositories
- Use different credentials for production

---

## Password Requirements

For security, passwords should:
- Be at least 12 characters long
- Include uppercase and lowercase letters
- Include numbers
- Include special characters
- Not be reused from other accounts

---

## Admin Capabilities

With admin access, you can:
- ✅ View all users and their data
- ✅ Monitor all disputes across the platform
- ✅ Access system analytics and metrics
- ✅ View dispute letters and tracking
- ✅ See improvement plans
- ✅ Monitor system health

---

## Regular User Test Account (Optional)

If you want a separate test account for regular user features:

```
Email: test@example.com
Password: Test123!
```

(You'll need to create this account yourself via signup)

---

## Troubleshooting

**Can't access /admin?**
- Make sure you ran the admin-setup.sql
- Verify your role is 'admin' in the profiles table
- Try logging out and back in

**Forgot admin password?**
- Use Supabase dashboard to reset password
- Or create a new admin account

**Need to revoke admin access?**
```sql
UPDATE profiles SET role = 'user'
WHERE user_id = (SELECT id FROM auth.users WHERE email = 'EMAIL_TO_REVOKE');
```

---

For detailed setup instructions, see `ADMIN_SETUP.md`
