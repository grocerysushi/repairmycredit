-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
    full_name TEXT,
    date_of_birth DATE,
    ssn_last_four TEXT,
    address TEXT,
    city TEXT,
    state TEXT,
    zip_code TEXT,
    phone TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create credit_reports table
CREATE TABLE IF NOT EXISTS credit_reports (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    upload_date TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    report_data JSONB NOT NULL,
    file_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create dispute_items table
CREATE TABLE IF NOT EXISTS dispute_items (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    credit_report_id UUID REFERENCES credit_reports(id) ON DELETE SET NULL,
    error_type TEXT NOT NULL,
    account_name TEXT NOT NULL,
    account_number TEXT,
    description TEXT NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    status TEXT DEFAULT 'pending' NOT NULL CHECK (status IN ('pending', 'submitted', 'in_review', 'resolved', 'rejected')),
    bureau TEXT[] NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create dispute_letters table
CREATE TABLE IF NOT EXISTS dispute_letters (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    dispute_item_id UUID REFERENCES dispute_items(id) ON DELETE CASCADE NOT NULL,
    bureau TEXT NOT NULL CHECK (bureau IN ('Equifax', 'Experian', 'TransUnion')),
    letter_content TEXT NOT NULL,
    pdf_url TEXT,
    generated_date TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    sent_date TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create bureau_tracking table
CREATE TABLE IF NOT EXISTS bureau_tracking (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    dispute_letter_id UUID REFERENCES dispute_letters(id) ON DELETE CASCADE NOT NULL,
    bureau_name TEXT NOT NULL CHECK (bureau_name IN ('Equifax', 'Experian', 'TransUnion')),
    dispute_date TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    response_date TIMESTAMP WITH TIME ZONE,
    status TEXT DEFAULT 'submitted' NOT NULL CHECK (status IN ('pending', 'submitted', 'in_review', 'resolved', 'rejected')),
    response_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create improvement_plans table
CREATE TABLE IF NOT EXISTS improvement_plans (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    recommendations JSONB NOT NULL DEFAULT '[]'::jsonb,
    milestones JSONB NOT NULL DEFAULT '[]'::jsonb,
    progress INTEGER DEFAULT 0 NOT NULL CHECK (progress >= 0 AND progress <= 100),
    status TEXT DEFAULT 'active' NOT NULL CHECK (status IN ('active', 'completed', 'paused')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_credit_reports_user_id ON credit_reports(user_id);
CREATE INDEX IF NOT EXISTS idx_dispute_items_user_id ON dispute_items(user_id);
CREATE INDEX IF NOT EXISTS idx_dispute_items_status ON dispute_items(status);
CREATE INDEX IF NOT EXISTS idx_dispute_letters_user_id ON dispute_letters(user_id);
CREATE INDEX IF NOT EXISTS idx_dispute_letters_dispute_item_id ON dispute_letters(dispute_item_id);
CREATE INDEX IF NOT EXISTS idx_bureau_tracking_user_id ON bureau_tracking(user_id);
CREATE INDEX IF NOT EXISTS idx_bureau_tracking_status ON bureau_tracking(status);
CREATE INDEX IF NOT EXISTS idx_improvement_plans_user_id ON improvement_plans(user_id);

-- Enable Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE credit_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE dispute_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE dispute_letters ENABLE ROW LEVEL SECURITY;
ALTER TABLE bureau_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE improvement_plans ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for profiles
CREATE POLICY "Users can view their own profile"
    ON profiles FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile"
    ON profiles FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
    ON profiles FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Create RLS policies for credit_reports
CREATE POLICY "Users can view their own credit reports"
    ON credit_reports FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own credit reports"
    ON credit_reports FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own credit reports"
    ON credit_reports FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own credit reports"
    ON credit_reports FOR DELETE
    USING (auth.uid() = user_id);

-- Create RLS policies for dispute_items
CREATE POLICY "Users can view their own dispute items"
    ON dispute_items FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own dispute items"
    ON dispute_items FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own dispute items"
    ON dispute_items FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own dispute items"
    ON dispute_items FOR DELETE
    USING (auth.uid() = user_id);

-- Create RLS policies for dispute_letters
CREATE POLICY "Users can view their own dispute letters"
    ON dispute_letters FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own dispute letters"
    ON dispute_letters FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own dispute letters"
    ON dispute_letters FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own dispute letters"
    ON dispute_letters FOR DELETE
    USING (auth.uid() = user_id);

-- Create RLS policies for bureau_tracking
CREATE POLICY "Users can view their own bureau tracking"
    ON bureau_tracking FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own bureau tracking"
    ON bureau_tracking FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own bureau tracking"
    ON bureau_tracking FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own bureau tracking"
    ON bureau_tracking FOR DELETE
    USING (auth.uid() = user_id);

-- Create RLS policies for improvement_plans
CREATE POLICY "Users can view their own improvement plans"
    ON improvement_plans FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own improvement plans"
    ON improvement_plans FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own improvement plans"
    ON improvement_plans FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own improvement plans"
    ON improvement_plans FOR DELETE
    USING (auth.uid() = user_id);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = TIMEZONE('utc'::text, NOW());
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_credit_reports_updated_at BEFORE UPDATE ON credit_reports
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_dispute_items_updated_at BEFORE UPDATE ON dispute_items
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_dispute_letters_updated_at BEFORE UPDATE ON dispute_letters
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bureau_tracking_updated_at BEFORE UPDATE ON bureau_tracking
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_improvement_plans_updated_at BEFORE UPDATE ON improvement_plans
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create storage buckets (run these commands in Supabase Dashboard -> Storage)
-- Bucket: credit-reports (for uploaded credit report files)
-- Bucket: dispute-letters (for generated PDF letters)

-- Storage policies will need to be created in Supabase Dashboard
-- For credit-reports bucket:
-- 1. Allow authenticated users to upload their own files
-- 2. Allow authenticated users to read their own files
-- For dispute-letters bucket:
-- 1. Allow authenticated users to read their own generated letters
