-- ShortForge AI - Supabase Schema
-- Run this in Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ────────────────────────────────────────────────────────────
-- PROFILES TABLE
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  plan TEXT DEFAULT 'free' CHECK (plan IN ('free', 'pro', 'enterprise')),
  videos_generated INTEGER DEFAULT 0,
  credits_remaining INTEGER DEFAULT 10,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ────────────────────────────────────────────────────────────
-- VIDEO PROJECTS TABLE
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS video_projects (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL DEFAULT 'Untitled Video',
  status TEXT DEFAULT 'draft' CHECK (
    status IN (
      'draft', 'processing', 'generating_script',
      'generating_voice', 'generating_subtitles',
      'rendering', 'completed', 'failed'
    )
  ),
  platform TEXT DEFAULT 'tiktok' CHECK (
    platform IN ('tiktok', 'instagram', 'youtube', 'linkedin')
  ),
  format TEXT DEFAULT '9:16' CHECK (format IN ('9:16', '1:1', '16:9')),
  duration INTEGER DEFAULT 30 CHECK (duration IN (15, 30, 60)),
  style TEXT DEFAULT 'business',
  input_type TEXT DEFAULT 'topic' CHECK (
    input_type IN ('topic', 'prompt', 'text', 'transcript', 'url')
  ),
  input_content TEXT NOT NULL,
  hook TEXT,
  script TEXT,
  storyboard JSONB,
  voice_config JSONB,
  seo_data JSONB,
  video_url TEXT,
  thumbnail_url TEXT,
  viral_score INTEGER CHECK (viral_score >= 0 AND viral_score <= 100),
  generation_time_ms INTEGER,
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ────────────────────────────────────────────────────────────
-- VIDEO TEMPLATES TABLE
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS video_templates (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  style TEXT NOT NULL,
  platform TEXT NOT NULL,
  duration INTEGER NOT NULL,
  preview_url TEXT,
  description TEXT,
  is_premium BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ────────────────────────────────────────────────────────────
-- USAGE LOGS TABLE
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS usage_logs (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  action TEXT NOT NULL,
  tokens_used INTEGER DEFAULT 0,
  cost_cents INTEGER DEFAULT 0,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ────────────────────────────────────────────────────────────
-- INDEXES
-- ────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_video_projects_user_id ON video_projects(user_id);
CREATE INDEX IF NOT EXISTS idx_video_projects_status ON video_projects(status);
CREATE INDEX IF NOT EXISTS idx_video_projects_created_at ON video_projects(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_usage_logs_user_id ON usage_logs(user_id);

-- ────────────────────────────────────────────────────────────
-- ROW LEVEL SECURITY
-- ────────────────────────────────────────────────────────────
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE video_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE usage_logs ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE USING (auth.uid() = id);

-- Video projects policies
CREATE POLICY "Users can view own videos"
  ON video_projects FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own videos"
  ON video_projects FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own videos"
  ON video_projects FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own videos"
  ON video_projects FOR DELETE USING (auth.uid() = user_id);

-- Usage logs policies
CREATE POLICY "Users can view own usage"
  ON usage_logs FOR SELECT USING (auth.uid() = user_id);

-- Templates are public
ALTER TABLE video_templates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Templates are viewable by all"
  ON video_templates FOR SELECT USING (TRUE);

-- ────────────────────────────────────────────────────────────
-- FUNCTIONS & TRIGGERS
-- ────────────────────────────────────────────────────────────

-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_video_projects_updated_at
  BEFORE UPDATE ON video_projects
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ────────────────────────────────────────────────────────────
-- STORAGE BUCKETS
-- ────────────────────────────────────────────────────────────
INSERT INTO storage.buckets (id, name, public)
VALUES ('videos', 'videos', true)
ON CONFLICT DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('audio', 'audio', true)
ON CONFLICT DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('thumbnails', 'thumbnails', true)
ON CONFLICT DO NOTHING;

-- Storage policies
CREATE POLICY "Users can upload own videos"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'videos' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Videos are publicly readable"
  ON storage.objects FOR SELECT
  USING (bucket_id IN ('videos', 'audio', 'thumbnails'));

-- ────────────────────────────────────────────────────────────
-- SEED TEMPLATES
-- ────────────────────────────────────────────────────────────
INSERT INTO video_templates (name, style, platform, duration, description, is_premium) VALUES
  ('Business Impact', 'business', 'linkedin', 60, 'Professional business content for LinkedIn executives', false),
  ('TikTok Viral', 'motivation', 'tiktok', 30, 'High-energy motivational content optimized for TikTok virality', false),
  ('Reels Story', 'storytelling', 'instagram', 30, 'Captivating story-driven content for Instagram Reels', false),
  ('AI Tech Brief', 'ai', 'youtube', 60, 'Educational AI and technology content for YouTube Shorts', false),
  ('Wellness Journey', 'wellness', 'instagram', 30, 'Mindful wellness and lifestyle content', true),
  ('Luxury Brand', 'luxury', 'instagram', 15, 'Premium brand storytelling with cinematic aesthetic', true),
  ('Logistics Expert', 'logistics', 'linkedin', 60, 'Supply chain and logistics thought leadership', false),
  ('Corporate Story', 'corporate', 'linkedin', 30, 'Corporate culture and values communication', false);
