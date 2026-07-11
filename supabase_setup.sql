-- =========================================================================
--  E+ AGENCY — Supabase Database Schema Setup Script
--  Copy and paste this script in: https://supabase.com -> SQL Editor -> New Query
-- =========================================================================

-- 1. Create creator profiles linked to Auth users
CREATE TABLE IF NOT EXISTS public.creator_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    username TEXT UNIQUE NOT NULL,
    email TEXT NOT NULL,
    category TEXT DEFAULT 'General',
    status TEXT DEFAULT 'new' CHECK (status IN ('new', 'active', 'inactive')),
    operator_id TEXT,
    joined_date DATE DEFAULT CURRENT_DATE,
    bio TEXT DEFAULT '',
    portfolio_url TEXT DEFAULT '',
    avatar_url TEXT DEFAULT '',
    platforms JSONB DEFAULT '{}'::jsonb,
    metrics JSONB DEFAULT '{"totalViews": 0, "totalLikes": 0, "totalComments": 0, "totalShares": 0, "engagementRate": 0, "monthlyHistory": []}'::jsonb,
    notes JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Create campaigns table
CREATE TABLE IF NOT EXISTS public.campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    brand TEXT NOT NULL,
    name TEXT NOT NULL,
    budget NUMERIC NOT NULL DEFAULT 0,
    assigned_creator_ids TEXT[] DEFAULT '{}',
    deliverables TEXT NOT NULL DEFAULT '',
    due_date DATE,
    status TEXT DEFAULT 'planning' CHECK (status IN ('planning', 'active', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Create content drafts table
CREATE TABLE IF NOT EXISTS public.content_drafts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id TEXT NOT NULL,
    title TEXT NOT NULL,
    platform TEXT NOT NULL CHECK (platform IN ('instagram', 'tiktok', 'youtube', 'facebook')),
    type TEXT NOT NULL CHECK (type IN ('video', 'reel', 'image')),
    status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'reviewing', 'approved', 'rejected', 'published')),
    submitted_at TIMESTAMPTZ,
    file_url TEXT,
    caption TEXT NOT NULL DEFAULT '',
    operator_feedback TEXT,
    published_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Create applicants table (Recruitment Pipeline)
CREATE TABLE IF NOT EXISTS public.applicants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    username TEXT UNIQUE NOT NULL,
    email TEXT NOT NULL,
    category TEXT NOT NULL,
    platforms TEXT[] DEFAULT '{}',
    status TEXT DEFAULT 'applied' CHECK (status IN ('applied', 'interview', 'approved', 'rejected')),
    applied_date DATE DEFAULT CURRENT_DATE,
    bio TEXT DEFAULT '',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Create notifications table
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    text TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('creator', 'campaign', 'content', 'recruitment', 'payment')),
    timestamp TIMESTAMPTZ DEFAULT NOW(),
    read BOOLEAN DEFAULT FALSE,
    link TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Trigger to automatically create a creator profile when a user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
    base_username TEXT;
    final_username TEXT;
    counter INTEGER := 0;
BEGIN
    -- Determine base username from metadata (Google name or email prefix)
    base_username := LOWER(COALESCE(
        new.raw_user_meta_data->>'username',
        new.raw_user_meta_data->>'full_name',
        new.raw_user_meta_data->>'name',
        SPLIT_PART(new.email, '@', 1)
    ));
    
    -- Replace spaces and special characters with underscores
    base_username := REGEXP_REPLACE(base_username, '[^a-z0-9_]', '_', 'g');
    
    -- Fallback default if username is empty
    IF base_username IS NULL OR base_username = '' THEN
        base_username := 'creator';
    END IF;
    
    final_username := base_username;

    -- Automatically append a counter if the username is already taken
    WHILE EXISTS (SELECT 1 FROM public.creator_profiles WHERE username = final_username) LOOP
        counter := counter + 1;
        final_username := SUBSTRING(base_username FROM 1 FOR 15) || '_' || counter;
    END LOOP;

    -- Insert profile safely
    INSERT INTO public.creator_profiles (
        user_id,
        name,
        username,
        email,
        category,
        status,
        bio,
        avatar_url
    )
    VALUES (
        new.id,
        COALESCE(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', 'New Creator'),
        final_username,
        new.email,
        'General',
        'new',
        'New creator bio details...',
        COALESCE(new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture', '')
    );
    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger execution
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
