-- SnappTest Database Schema - Real-Time UX Feedback Marketplace
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- CORE USER TABLES
-- ============================================

-- Profiles table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('founder', 'tester', 'admin')),
  avatar_url TEXT,
  
  -- Subscription info (for founders)
  subscription_tier TEXT CHECK (subscription_tier IN ('free', 'starter', 'pro', 'team')),
  subscription_status TEXT CHECK (subscription_status IN ('active', 'cancelled', 'expired')),
  subscription_expires_at TIMESTAMP WITH TIME ZONE,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tester profiles with demographics and quality scoring
CREATE TABLE IF NOT EXISTS tester_profiles (
  id UUID REFERENCES profiles(id) PRIMARY KEY,
  
  -- Demographics for segmentation
  age_range TEXT CHECK (age_range IN ('18-24', '25-34', '35-44', '45-54', '55+')),
  gender TEXT,
  location_country TEXT,
  location_city TEXT,
  
  -- Device info
  primary_device TEXT CHECK (primary_device IN ('ios', 'android', 'desktop', 'tablet')),
  device_models TEXT[], -- e.g., ['iPhone 15', 'MacBook Pro']
  
  -- Tester segments/tags
  segments TEXT[] DEFAULT '{}', -- e.g., ['parent', 'gen-z', 'designer', 'tech-savvy']
  
  -- Quality metrics
  quality_score DECIMAL(3, 2) DEFAULT 5.00 CHECK (quality_score >= 0 AND quality_score <= 5),
  total_tests_completed INTEGER DEFAULT 0,
  total_tests_approved INTEGER DEFAULT 0,
  total_tests_rejected INTEGER DEFAULT 0,
  average_completion_time INTEGER, -- in seconds
  
  -- Availability
  is_available BOOLEAN DEFAULT true,
  last_active_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Payout info
  payout_method TEXT CHECK (payout_method IN ('stripe', 'paypal', 'cashapp', 'venmo')),
  payout_email TEXT,
  total_earnings DECIMAL(10, 2) DEFAULT 0.00,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- TEST MANAGEMENT TABLES
-- ============================================

-- Tests (replaces old "projects" table)
CREATE TABLE IF NOT EXISTS tests (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  founder_id UUID REFERENCES profiles(id) NOT NULL,
  
  -- Test configuration
  title TEXT NOT NULL,
  description TEXT,
  requirements TEXT, -- Testing requirements/instructions
  test_type TEXT NOT NULL CHECK (test_type IN ('quick_pulse', 'video_walkthrough', 'deep_dive')),
  
  -- Test status
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'collecting', 'completed', 'cancelled')),
  
  -- Target configuration
  num_testers_needed INTEGER NOT NULL DEFAULT 5,
  num_testers_responded INTEGER DEFAULT 0,
  deadline TIMESTAMP WITH TIME ZONE, -- null = instant, otherwise scheduled
  
  -- Segmentation filters (optional)
  required_segments TEXT[] DEFAULT '{}',
  required_devices TEXT[] DEFAULT '{}',
  required_countries TEXT[] DEFAULT '{}',
  
  -- Pricing
  price_per_tester DECIMAL(10, 2) NOT NULL, -- how much founder pays per tester
  total_price DECIMAL(10, 2) NOT NULL, -- total test cost
  
  -- Timestamps
  started_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Test assets (URLs, screenshots, prototypes)
CREATE TABLE IF NOT EXISTS test_assets (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  test_id UUID REFERENCES tests(id) ON DELETE CASCADE NOT NULL,
  
  asset_type TEXT NOT NULL CHECK (asset_type IN ('url', 'screenshot', 'figma', 'video', 'document')),
  asset_url TEXT NOT NULL, -- URL or storage path
  asset_name TEXT,
  display_order INTEGER DEFAULT 0,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Test questions (for Quick Pulse and structured tests)
CREATE TABLE IF NOT EXISTS test_questions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  test_id UUID REFERENCES tests(id) ON DELETE CASCADE NOT NULL,
  
  question_text TEXT NOT NULL,
  question_type TEXT NOT NULL CHECK (question_type IN ('text', 'rating', 'multiple_choice', 'yes_no')),
  question_order INTEGER NOT NULL,
  
  -- For multiple choice questions
  options JSONB, -- e.g., {"options": ["Option 1", "Option 2"]}
  
  is_required BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- RESPONSE & COMPLETION TABLES
-- ============================================

-- Test responses (replaces old "test_submissions")
CREATE TABLE IF NOT EXISTS test_responses (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  test_id UUID REFERENCES tests(id) ON DELETE CASCADE NOT NULL,
  tester_id UUID REFERENCES tester_profiles(id) NOT NULL,
  
  -- Response status
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'submitted', 'approved', 'rejected')),
  
  -- Completion tracking
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  submitted_at TIMESTAMP WITH TIME ZONE,
  completion_time_seconds INTEGER, -- time taken to complete
  
  -- Device info at time of test
  device_type TEXT,
  device_model TEXT,
  browser TEXT,
  os TEXT,
  
  -- Quality metrics
  founder_rating INTEGER CHECK (founder_rating >= 1 AND founder_rating <= 5),
  founder_feedback TEXT,
  
  -- Simple test results (for backward compatibility)
  test_results TEXT, -- Tester's written feedback
  result_files JSONB DEFAULT '[]', -- Array of file URLs
  
  -- Payment
  payout_amount DECIMAL(10, 2) NOT NULL,
  payout_status TEXT NOT NULL DEFAULT 'pending' CHECK (payout_status IN ('pending', 'processing', 'paid', 'failed')),
  paid_at TIMESTAMP WITH TIME ZONE,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Prevent duplicate responses
  UNIQUE(test_id, tester_id)
);

-- Response answers (individual question responses)
CREATE TABLE IF NOT EXISTS response_answers (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  response_id UUID REFERENCES test_responses(id) ON DELETE CASCADE NOT NULL,
  question_id UUID REFERENCES test_questions(id) ON DELETE CASCADE NOT NULL,
  
  answer_text TEXT,
  answer_rating INTEGER,
  answer_choice TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Response videos (for video walkthrough tests)
CREATE TABLE IF NOT EXISTS response_videos (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  response_id UUID REFERENCES test_responses(id) ON DELETE CASCADE NOT NULL,
  
  video_url TEXT NOT NULL, -- storage path
  video_duration_seconds INTEGER,
  thumbnail_url TEXT,
  transcription TEXT, -- optional AI transcription
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- AI & INSIGHTS TABLES
-- ============================================

-- AI summaries (generated insights)
CREATE TABLE IF NOT EXISTS ai_summaries (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  test_id UUID REFERENCES tests(id) ON DELETE CASCADE NOT NULL,
  
  -- AI-generated content
  key_findings TEXT[],
  friction_points TEXT[],
  suggestions TEXT[],
  sentiment_score DECIMAL(3, 2), -- e.g., 4.2 out of 5
  priority_actions JSONB, -- structured action items
  
  -- Full summary
  summary_text TEXT,
  
  -- Generation metadata
  ai_model TEXT, -- e.g., 'gpt-4', 'gemini-pro'
  generated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  tokens_used INTEGER,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- PAYMENT & TRANSACTION TABLES
-- ============================================

-- Transactions (financial records)
CREATE TABLE IF NOT EXISTS transactions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  
  -- Party info
  user_id UUID REFERENCES profiles(id) NOT NULL,
  transaction_type TEXT NOT NULL CHECK (transaction_type IN ('test_payment', 'tester_payout', 'subscription', 'credit_purchase', 'refund')),
  
  -- Amounts
  amount DECIMAL(10, 2) NOT NULL,
  currency TEXT DEFAULT 'USD',
  
  -- Status
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'refunded')),
  
  -- References
  test_id UUID REFERENCES tests(id),
  response_id UUID REFERENCES test_responses(id),
  
  -- Payment provider info
  stripe_payment_intent_id TEXT,
  stripe_transfer_id TEXT,
  paypal_transaction_id TEXT,
  
  -- Metadata
  description TEXT,
  metadata JSONB,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Founder credit balances (for credit packs)
CREATE TABLE IF NOT EXISTS credit_balances (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  founder_id UUID REFERENCES profiles(id) UNIQUE NOT NULL,
  
  balance DECIMAL(10, 2) DEFAULT 0.00,
  lifetime_purchased DECIMAL(10, 2) DEFAULT 0.00,
  lifetime_spent DECIMAL(10, 2) DEFAULT 0.00,
  
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

-- Profiles
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles(email);

-- Tester profiles
CREATE INDEX IF NOT EXISTS idx_tester_profiles_quality_score ON tester_profiles(quality_score DESC);
CREATE INDEX IF NOT EXISTS idx_tester_profiles_is_available ON tester_profiles(is_available);
CREATE INDEX IF NOT EXISTS idx_tester_profiles_segments ON tester_profiles USING GIN(segments);

-- Tests
CREATE INDEX IF NOT EXISTS idx_tests_founder_id ON tests(founder_id);
CREATE INDEX IF NOT EXISTS idx_tests_status ON tests(status);
CREATE INDEX IF NOT EXISTS idx_tests_test_type ON tests(test_type);
CREATE INDEX IF NOT EXISTS idx_tests_created_at ON tests(created_at DESC);

-- Test responses
CREATE INDEX IF NOT EXISTS idx_test_responses_test_id ON test_responses(test_id);
CREATE INDEX IF NOT EXISTS idx_test_responses_tester_id ON test_responses(tester_id);
CREATE INDEX IF NOT EXISTS idx_test_responses_status ON test_responses(status);
CREATE INDEX IF NOT EXISTS idx_test_responses_payout_status ON test_responses(payout_status);

-- Transactions
CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_type ON transactions(transaction_type);
CREATE INDEX IF NOT EXISTS idx_transactions_status ON transactions(status);

-- ============================================
-- TRIGGERS
-- ============================================

-- Update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tester_profiles_updated_at BEFORE UPDATE ON tester_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tests_updated_at BEFORE UPDATE ON tests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_test_responses_updated_at BEFORE UPDATE ON test_responses
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_transactions_updated_at BEFORE UPDATE ON transactions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Auto-update tester quality score when response is approved/rejected
CREATE OR REPLACE FUNCTION update_tester_quality_score()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'approved' AND OLD.status != 'approved' THEN
    UPDATE tester_profiles
    SET 
      total_tests_approved = total_tests_approved + 1,
      total_tests_completed = total_tests_completed + 1,
      quality_score = CASE 
        WHEN total_tests_completed = 0 THEN 5.00
        ELSE LEAST(5.00, (total_tests_approved + 1.0) / (total_tests_completed + 1.0) * 5.0)
      END
    WHERE id = NEW.tester_id;
  ELSIF NEW.status = 'rejected' AND OLD.status != 'rejected' THEN
    UPDATE tester_profiles
    SET 
      total_tests_rejected = total_tests_rejected + 1,
      total_tests_completed = total_tests_completed + 1,
      quality_score = CASE 
        WHEN total_tests_completed = 0 THEN 5.00
        ELSE LEAST(5.00, (total_tests_approved * 1.0) / (total_tests_completed + 1.0) * 5.0)
      END
    WHERE id = NEW.tester_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_tester_quality_score_trigger
  AFTER UPDATE ON test_responses
  FOR EACH ROW
  WHEN (NEW.status != OLD.status)
  EXECUTE FUNCTION update_tester_quality_score();

-- Auto-update test response count
CREATE OR REPLACE FUNCTION update_test_response_count()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'submitted' AND OLD.status != 'submitted' THEN
    UPDATE tests
    SET num_testers_responded = num_testers_responded + 1,
        status = CASE 
          WHEN num_testers_responded + 1 >= num_testers_needed THEN 'completed'
          ELSE status
        END
    WHERE id = NEW.test_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_test_response_count_trigger
  AFTER UPDATE ON test_responses
  FOR EACH ROW
  WHEN (NEW.status != OLD.status)
  EXECUTE FUNCTION update_test_response_count();

-- ============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE tester_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE response_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE response_videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_summaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE credit_balances ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Anyone can view basic profiles" ON profiles
  FOR SELECT USING (true);

CREATE POLICY "Users can update their own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Tester profiles policies
CREATE POLICY "Anyone can view tester profiles" ON tester_profiles
  FOR SELECT USING (true);

CREATE POLICY "Testers can update their own profile" ON tester_profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Testers can insert their own profile" ON tester_profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Tests policies
CREATE POLICY "Anyone can view active tests" ON tests
  FOR SELECT USING (status IN ('active', 'collecting'));

CREATE POLICY "Founders can view their own tests" ON tests
  FOR SELECT USING (auth.uid() = founder_id);

CREATE POLICY "Founders can create tests" ON tests
  FOR INSERT WITH CHECK (auth.uid() = founder_id);

CREATE POLICY "Founders can update their own tests" ON tests
  FOR UPDATE USING (auth.uid() = founder_id);

CREATE POLICY "Founders can delete their own draft tests" ON tests
  FOR DELETE USING (auth.uid() = founder_id AND status = 'draft');

-- Test assets policies
CREATE POLICY "Anyone can view assets for active tests" ON test_assets
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM tests 
      WHERE tests.id = test_assets.test_id 
      AND tests.status IN ('active', 'collecting', 'completed')
    )
  );

CREATE POLICY "Founders can manage their test assets" ON test_assets
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM tests 
      WHERE tests.id = test_assets.test_id 
      AND tests.founder_id = auth.uid()
    )
  );

-- Test questions policies
CREATE POLICY "Anyone can view questions for active tests" ON test_questions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM tests 
      WHERE tests.id = test_questions.test_id 
      AND tests.status IN ('active', 'collecting', 'completed')
    )
  );

CREATE POLICY "Founders can manage their test questions" ON test_questions
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM tests 
      WHERE tests.id = test_questions.test_id 
      AND tests.founder_id = auth.uid()
    )
  );

-- Test responses policies
CREATE POLICY "Founders can view responses to their tests" ON test_responses
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM tests 
      WHERE tests.id = test_responses.test_id 
      AND tests.founder_id = auth.uid()
    )
  );

CREATE POLICY "Testers can view their own responses" ON test_responses
  FOR SELECT USING (auth.uid() = tester_id);

CREATE POLICY "Testers can create responses" ON test_responses
  FOR INSERT WITH CHECK (auth.uid() = tester_id);

CREATE POLICY "Testers can update their in-progress responses" ON test_responses
  FOR UPDATE USING (auth.uid() = tester_id AND status = 'in_progress');

-- Response answers policies
CREATE POLICY "Users can view answers for their responses" ON response_answers
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM test_responses 
      WHERE test_responses.id = response_answers.response_id 
      AND (test_responses.tester_id = auth.uid() OR 
           EXISTS (SELECT 1 FROM tests WHERE tests.id = test_responses.test_id AND tests.founder_id = auth.uid()))
    )
  );

CREATE POLICY "Testers can manage their own answers" ON response_answers
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM test_responses 
      WHERE test_responses.id = response_answers.response_id 
      AND test_responses.tester_id = auth.uid()
    )
  );

-- Response videos policies
CREATE POLICY "Users can view videos for their responses" ON response_videos
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM test_responses 
      WHERE test_responses.id = response_videos.response_id 
      AND (test_responses.tester_id = auth.uid() OR 
           EXISTS (SELECT 1 FROM tests WHERE tests.id = test_responses.test_id AND tests.founder_id = auth.uid()))
    )
  );

CREATE POLICY "Testers can manage their own videos" ON response_videos
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM test_responses 
      WHERE test_responses.id = response_videos.response_id 
      AND test_responses.tester_id = auth.uid()
    )
  );

-- AI summaries policies
CREATE POLICY "Founders can view AI summaries for their tests" ON ai_summaries
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM tests 
      WHERE tests.id = ai_summaries.test_id 
      AND tests.founder_id = auth.uid()
    )
  );

-- Transactions policies
CREATE POLICY "Users can view their own transactions" ON transactions
  FOR SELECT USING (auth.uid() = user_id);

-- Credit balances policies
CREATE POLICY "Founders can view their own credit balance" ON credit_balances
  FOR SELECT USING (auth.uid() = founder_id);

-- ============================================
-- AUTH TRIGGER FOR AUTO-CREATING PROFILES
-- ============================================

-- Function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Insert into profiles table
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'role', 'founder')
  );
  
  -- If role is tester, create tester profile
  IF COALESCE(NEW.raw_user_meta_data->>'role', 'founder') = 'tester' THEN
    INSERT INTO public.tester_profiles (id, segments, is_available)
    VALUES (NEW.id, ARRAY[]::text[], true);
  END IF;
  
  -- If role is founder, set subscription info
  IF COALESCE(NEW.raw_user_meta_data->>'role', 'founder') = 'founder' THEN
    UPDATE public.profiles
    SET 
      subscription_tier = 'free',
      subscription_status = 'active'
    WHERE id = NEW.id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger that calls the function on user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- STORAGE BUCKETS
-- ============================================

-- Create storage buckets
INSERT INTO storage.buckets (id, name, public) 
VALUES ('test-assets', 'test-assets', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public) 
VALUES ('response-videos', 'response-videos', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public) 
VALUES ('response-screenshots', 'response-screenshots', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for test-assets
CREATE POLICY "Anyone can view test assets" ON storage.objects
  FOR SELECT USING (bucket_id = 'test-assets');

CREATE POLICY "Authenticated users can upload test assets" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'test-assets' AND auth.role() = 'authenticated');

-- Storage policies for response-videos
CREATE POLICY "Anyone can view response videos" ON storage.objects
  FOR SELECT USING (bucket_id = 'response-videos');

CREATE POLICY "Authenticated users can upload response videos" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'response-videos' AND auth.role() = 'authenticated');

-- Storage policies for response-screenshots
CREATE POLICY "Anyone can view response screenshots" ON storage.objects
  FOR SELECT USING (bucket_id = 'response-screenshots');

CREATE POLICY "Authenticated users can upload response screenshots" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'response-screenshots' AND auth.role() = 'authenticated');

