-- Admin Setup SQL
-- Run this in Supabase SQL Editor to create admin functionality

-- 1. Add admin role to profiles table
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin'));

-- 2. Create an index on role for faster queries
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);

-- 3. Create admin_users table for admin-specific data
CREATE TABLE IF NOT EXISTS admin_users (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
    permissions JSONB DEFAULT '{"all": true}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 4. Enable RLS on admin_users
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- 5. Create RLS policies for admin_users
CREATE POLICY "Admins can view all admin users"
    ON admin_users FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.user_id = auth.uid()
            AND profiles.role = 'admin'
        )
    );

CREATE POLICY "Only super admins can insert admin users"
    ON admin_users FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.user_id = auth.uid()
            AND profiles.role = 'admin'
        )
    );

-- 6. Create a function to check if user is admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM profiles
        WHERE user_id = auth.uid()
        AND role = 'admin'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 7. Update RLS policies to allow admins to see all data
-- Admins can view all profiles
CREATE POLICY "Admins can view all profiles"
    ON profiles FOR SELECT
    USING (
        auth.uid() = user_id OR
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.user_id = auth.uid()
            AND p.role = 'admin'
        )
    );

-- Admins can view all credit reports
CREATE POLICY "Admins can view all credit reports"
    ON credit_reports FOR SELECT
    USING (
        auth.uid() = user_id OR
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.user_id = auth.uid()
            AND profiles.role = 'admin'
        )
    );

-- Admins can view all dispute items
CREATE POLICY "Admins can view all dispute items"
    ON dispute_items FOR SELECT
    USING (
        auth.uid() = user_id OR
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.user_id = auth.uid()
            AND profiles.role = 'admin'
        )
    );

-- Admins can view all dispute letters
CREATE POLICY "Admins can view all dispute letters"
    ON dispute_letters FOR SELECT
    USING (
        auth.uid() = user_id OR
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.user_id = auth.uid()
            AND profiles.role = 'admin'
        )
    );

-- Admins can view all bureau tracking
CREATE POLICY "Admins can view all bureau tracking"
    ON bureau_tracking FOR SELECT
    USING (
        auth.uid() = user_id OR
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.user_id = auth.uid()
            AND profiles.role = 'admin'
        )
    );

-- Admins can view all improvement plans
CREATE POLICY "Admins can view all improvement plans"
    ON improvement_plans FOR SELECT
    USING (
        auth.uid() = user_id OR
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.user_id = auth.uid()
            AND profiles.role = 'admin'
        )
    );

-- 8. Create analytics views for admin dashboard
CREATE OR REPLACE VIEW admin_analytics AS
SELECT
    (SELECT COUNT(*) FROM profiles) as total_users,
    (SELECT COUNT(*) FROM dispute_items) as total_disputes,
    (SELECT COUNT(*) FROM dispute_items WHERE status = 'resolved') as resolved_disputes,
    (SELECT COUNT(*) FROM dispute_letters) as total_letters,
    (SELECT COUNT(*) FROM improvement_plans WHERE status = 'active') as active_plans,
    (SELECT COUNT(*) FROM credit_reports) as total_reports;

-- Grant access to the view
GRANT SELECT ON admin_analytics TO authenticated;

-- 9. Create trigger for admin_users updated_at
CREATE TRIGGER update_admin_users_updated_at BEFORE UPDATE ON admin_users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- IMPORTANT: After running this SQL, create your admin user account in the app
-- Then run the following SQL to make that user an admin:
--
-- UPDATE profiles
-- SET role = 'admin'
-- WHERE user_id = (SELECT id FROM auth.users WHERE email = 'your-admin-email@example.com');
--
-- INSERT INTO admin_users (user_id, permissions)
-- VALUES (
--     (SELECT id FROM auth.users WHERE email = 'your-admin-email@example.com'),
--     '{"all": true, "manage_users": true, "view_analytics": true}'::jsonb
-- );
