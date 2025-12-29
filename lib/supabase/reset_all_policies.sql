-- ============================================
-- RESET ALL ROW LEVEL SECURITY POLICIES
-- ============================================
-- This script will:
-- 1. Remove ALL existing policies from all tables
-- 2. Grant admins full access to all tables
-- 3. Grant founders access to their related tables only
-- 4. Grant testers access to their related tables only
--
-- Run this in your Supabase SQL Editor
-- ============================================

-- ============================================
-- STEP 1: DROP ALL EXISTING POLICIES
-- ============================================

-- Drop all policies from profiles
DO $$ 
DECLARE 
    r RECORD;
BEGIN
    FOR r IN (SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = 'profiles') LOOP
        EXECUTE 'DROP POLICY IF EXISTS "' || r.policyname || '" ON profiles';
    END LOOP;
END $$;

-- Drop all policies from tester_profiles
DO $$ 
DECLARE 
    r RECORD;
BEGIN
    FOR r IN (SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = 'tester_profiles') LOOP
        EXECUTE 'DROP POLICY IF EXISTS "' || r.policyname || '" ON tester_profiles';
    END LOOP;
END $$;

-- Drop all policies from tests
DO $$ 
DECLARE 
    r RECORD;
BEGIN
    FOR r IN (SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = 'tests') LOOP
        EXECUTE 'DROP POLICY IF EXISTS "' || r.policyname || '" ON tests';
    END LOOP;
END $$;

-- Drop all policies from test_assets
DO $$ 
DECLARE 
    r RECORD;
BEGIN
    FOR r IN (SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = 'test_assets') LOOP
        EXECUTE 'DROP POLICY IF EXISTS "' || r.policyname || '" ON test_assets';
    END LOOP;
END $$;

-- Drop all policies from test_questions
DO $$ 
DECLARE 
    r RECORD;
BEGIN
    FOR r IN (SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = 'test_questions') LOOP
        EXECUTE 'DROP POLICY IF EXISTS "' || r.policyname || '" ON test_questions';
    END LOOP;
END $$;

-- Drop all policies from test_responses
DO $$ 
DECLARE 
    r RECORD;
BEGIN
    FOR r IN (SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = 'test_responses') LOOP
        EXECUTE 'DROP POLICY IF EXISTS "' || r.policyname || '" ON test_responses';
    END LOOP;
END $$;

-- Drop all policies from response_answers
DO $$ 
DECLARE 
    r RECORD;
BEGIN
    FOR r IN (SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = 'response_answers') LOOP
        EXECUTE 'DROP POLICY IF EXISTS "' || r.policyname || '" ON response_answers';
    END LOOP;
END $$;

-- Drop all policies from response_videos
DO $$ 
DECLARE 
    r RECORD;
BEGIN
    FOR r IN (SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = 'response_videos') LOOP
        EXECUTE 'DROP POLICY IF EXISTS "' || r.policyname || '" ON response_videos';
    END LOOP;
END $$;

-- Drop all policies from ai_summaries
DO $$ 
DECLARE 
    r RECORD;
BEGIN
    FOR r IN (SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = 'ai_summaries') LOOP
        EXECUTE 'DROP POLICY IF EXISTS "' || r.policyname || '" ON ai_summaries';
    END LOOP;
END $$;

-- Drop all policies from transactions
DO $$ 
DECLARE 
    r RECORD;
BEGIN
    FOR r IN (SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = 'transactions') LOOP
        EXECUTE 'DROP POLICY IF EXISTS "' || r.policyname || '" ON transactions';
    END LOOP;
END $$;

-- Drop all policies from credit_balances
DO $$ 
DECLARE 
    r RECORD;
BEGIN
    FOR r IN (SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = 'credit_balances') LOOP
        EXECUTE 'DROP POLICY IF EXISTS "' || r.policyname || '" ON credit_balances';
    END LOOP;
END $$;

-- Drop all policies from subscription_plans (if exists)
DO $$ 
DECLARE 
    r RECORD;
BEGIN
    IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'subscription_plans') THEN
        FOR r IN (SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = 'subscription_plans') LOOP
            EXECUTE 'DROP POLICY IF EXISTS "' || r.policyname || '" ON subscription_plans';
        END LOOP;
    END IF;
END $$;

-- Drop all storage policies
DO $$ 
DECLARE 
    r RECORD;
BEGIN
    FOR r IN (SELECT policyname FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects') LOOP
        EXECUTE 'DROP POLICY IF EXISTS "' || r.policyname || '" ON storage.objects';
    END LOOP;
END $$;

-- ============================================
-- STEP 2: CREATE OR REPLACE HELPER FUNCTIONS
-- ============================================

-- Function to check if user is admin (security definer to bypass RLS)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 
    FROM public.profiles 
    WHERE id = auth.uid() 
    AND role = 'admin'
  );
END;
$$;

-- Function to check if user is founder
CREATE OR REPLACE FUNCTION public.is_founder()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 
    FROM public.profiles 
    WHERE id = auth.uid() 
    AND role = 'founder'
  );
END;
$$;

-- Function to check if user is tester
CREATE OR REPLACE FUNCTION public.is_tester()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 
    FROM public.profiles 
    WHERE id = auth.uid() 
    AND role = 'tester'
  );
END;
$$;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_founder() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_tester() TO authenticated;

-- ============================================
-- STEP 3: CREATE NEW POLICIES
-- ============================================

-- ============================================
-- PROFILES TABLE
-- ============================================

-- Admin: Full access
CREATE POLICY "Admins have full access to profiles" ON profiles
  FOR ALL USING (is_admin());

-- Founder: Can view all profiles (for tester discovery), manage own profile
CREATE POLICY "Founders can view all profiles" ON profiles
  FOR SELECT USING (is_founder());

CREATE POLICY "Founders can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id AND is_founder());

CREATE POLICY "Founders can insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id AND is_founder());

-- Tester: Can view all profiles, manage own profile
CREATE POLICY "Testers can view all profiles" ON profiles
  FOR SELECT USING (is_tester());

CREATE POLICY "Testers can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id AND is_tester());

CREATE POLICY "Testers can insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id AND is_tester());

-- ============================================
-- TESTER_PROFILES TABLE
-- ============================================

-- Admin: Full access
CREATE POLICY "Admins have full access to tester profiles" ON tester_profiles
  FOR ALL USING (is_admin());

-- Founder: Can view all tester profiles (for matching)
CREATE POLICY "Founders can view tester profiles" ON tester_profiles
  FOR SELECT USING (is_founder());

-- Tester: Full access to own profile only
CREATE POLICY "Testers can view own profile" ON tester_profiles
  FOR SELECT USING (auth.uid() = id AND is_tester());

CREATE POLICY "Testers can update own profile" ON tester_profiles
  FOR UPDATE USING (auth.uid() = id AND is_tester());

CREATE POLICY "Testers can insert own profile" ON tester_profiles
  FOR INSERT WITH CHECK (auth.uid() = id AND is_tester());

CREATE POLICY "Testers can delete own profile" ON tester_profiles
  FOR DELETE USING (auth.uid() = id AND is_tester());

-- ============================================
-- TESTS TABLE
-- ============================================

-- Admin: Full access
CREATE POLICY "Admins have full access to tests" ON tests
  FOR ALL USING (is_admin());

-- Founder: Full access to own tests only
CREATE POLICY "Founders can view own tests" ON tests
  FOR SELECT USING (auth.uid() = founder_id AND is_founder());

CREATE POLICY "Founders can create tests" ON tests
  FOR INSERT WITH CHECK (auth.uid() = founder_id AND is_founder());

CREATE POLICY "Founders can update own tests" ON tests
  FOR UPDATE USING (auth.uid() = founder_id AND is_founder());

CREATE POLICY "Founders can delete own tests" ON tests
  FOR DELETE USING (auth.uid() = founder_id AND is_founder());

-- Tester: Can view active/collecting tests only
CREATE POLICY "Testers can view available tests" ON tests
  FOR SELECT USING (
    status IN ('active', 'collecting') AND is_tester()
  );

-- ============================================
-- TEST_ASSETS TABLE
-- ============================================

-- Admin: Full access
CREATE POLICY "Admins have full access to test assets" ON test_assets
  FOR ALL USING (is_admin());

-- Founder: Full access to assets of own tests
CREATE POLICY "Founders can manage own test assets" ON test_assets
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM tests 
      WHERE tests.id = test_assets.test_id 
      AND tests.founder_id = auth.uid()
    ) AND is_founder()
  );

-- Tester: Can view assets of available tests
CREATE POLICY "Testers can view test assets" ON test_assets
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM tests 
      WHERE tests.id = test_assets.test_id 
      AND tests.status IN ('active', 'collecting')
    ) AND is_tester()
  );

-- ============================================
-- TEST_QUESTIONS TABLE
-- ============================================

-- Admin: Full access
CREATE POLICY "Admins have full access to test questions" ON test_questions
  FOR ALL USING (is_admin());

-- Founder: Full access to questions of own tests
CREATE POLICY "Founders can manage own test questions" ON test_questions
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM tests 
      WHERE tests.id = test_questions.test_id 
      AND tests.founder_id = auth.uid()
    ) AND is_founder()
  );

-- Tester: Can view questions of available tests
CREATE POLICY "Testers can view test questions" ON test_questions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM tests 
      WHERE tests.id = test_questions.test_id 
      AND tests.status IN ('active', 'collecting')
    ) AND is_tester()
  );

-- ============================================
-- TEST_RESPONSES TABLE
-- ============================================

-- Admin: Full access
CREATE POLICY "Admins have full access to test responses" ON test_responses
  FOR ALL USING (is_admin());

-- Founder: Can view/update responses to own tests
CREATE POLICY "Founders can view responses to own tests" ON test_responses
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM tests 
      WHERE tests.id = test_responses.test_id 
      AND tests.founder_id = auth.uid()
    ) AND is_founder()
  );

CREATE POLICY "Founders can update responses to own tests" ON test_responses
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM tests 
      WHERE tests.id = test_responses.test_id 
      AND tests.founder_id = auth.uid()
    ) AND is_founder()
  );

-- Tester: Full access to own responses
CREATE POLICY "Testers can view own responses" ON test_responses
  FOR SELECT USING (auth.uid() = tester_id AND is_tester());

CREATE POLICY "Testers can create own responses" ON test_responses
  FOR INSERT WITH CHECK (auth.uid() = tester_id AND is_tester());

CREATE POLICY "Testers can update own responses" ON test_responses
  FOR UPDATE USING (auth.uid() = tester_id AND is_tester());

CREATE POLICY "Testers can delete own responses" ON test_responses
  FOR DELETE USING (auth.uid() = tester_id AND is_tester());

-- ============================================
-- RESPONSE_ANSWERS TABLE
-- ============================================

-- Admin: Full access
CREATE POLICY "Admins have full access to response answers" ON response_answers
  FOR ALL USING (is_admin());

-- Founder: Can view answers to own tests
CREATE POLICY "Founders can view answers to own tests" ON response_answers
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM test_responses 
      JOIN tests ON tests.id = test_responses.test_id
      WHERE test_responses.id = response_answers.response_id 
      AND tests.founder_id = auth.uid()
    ) AND is_founder()
  );

-- Tester: Full access to own answers
CREATE POLICY "Testers can manage own answers" ON response_answers
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM test_responses 
      WHERE test_responses.id = response_answers.response_id 
      AND test_responses.tester_id = auth.uid()
    ) AND is_tester()
  );

-- ============================================
-- RESPONSE_VIDEOS TABLE
-- ============================================

-- Admin: Full access
CREATE POLICY "Admins have full access to response videos" ON response_videos
  FOR ALL USING (is_admin());

-- Founder: Can view videos for own tests
CREATE POLICY "Founders can view videos for own tests" ON response_videos
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM test_responses 
      JOIN tests ON tests.id = test_responses.test_id
      WHERE test_responses.id = response_videos.response_id 
      AND tests.founder_id = auth.uid()
    ) AND is_founder()
  );

-- Tester: Full access to own videos
CREATE POLICY "Testers can manage own videos" ON response_videos
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM test_responses 
      WHERE test_responses.id = response_videos.response_id 
      AND test_responses.tester_id = auth.uid()
    ) AND is_tester()
  );

-- ============================================
-- AI_SUMMARIES TABLE
-- ============================================

-- Admin: Full access
CREATE POLICY "Admins have full access to AI summaries" ON ai_summaries
  FOR ALL USING (is_admin());

-- Founder: Can view summaries for own tests
CREATE POLICY "Founders can view AI summaries for own tests" ON ai_summaries
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM tests 
      WHERE tests.id = ai_summaries.test_id 
      AND tests.founder_id = auth.uid()
    ) AND is_founder()
  );

-- Tester: No access to AI summaries

-- ============================================
-- TRANSACTIONS TABLE
-- ============================================

-- Admin: Full access
CREATE POLICY "Admins have full access to transactions" ON transactions
  FOR ALL USING (is_admin());

-- Founder: Can view own transactions
CREATE POLICY "Founders can view own transactions" ON transactions
  FOR SELECT USING (auth.uid() = user_id AND is_founder());

-- Tester: Can view own transactions
CREATE POLICY "Testers can view own transactions" ON transactions
  FOR SELECT USING (auth.uid() = user_id AND is_tester());

-- ============================================
-- CREDIT_BALANCES TABLE
-- ============================================

-- Admin: Full access
CREATE POLICY "Admins have full access to credit balances" ON credit_balances
  FOR ALL USING (is_admin());

-- Founder: Can view own credit balance
CREATE POLICY "Founders can view own credit balance" ON credit_balances
  FOR SELECT USING (auth.uid() = founder_id AND is_founder());

-- Tester: No access to credit balances

-- ============================================
-- SUBSCRIPTION_PLANS TABLE (if exists)
-- ============================================

DO $$ 
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'subscription_plans') THEN
    -- Admin: Full access
    EXECUTE 'CREATE POLICY "Admins have full access to subscription plans" ON subscription_plans
      FOR ALL USING (is_admin())';

    -- Founder: Can view all active plans
    EXECUTE 'CREATE POLICY "Founders can view active subscription plans" ON subscription_plans
      FOR SELECT USING (is_active = true AND is_founder())';

    -- Tester: No access to subscription plans
  END IF;
END $$;

-- ============================================
-- STORAGE POLICIES
-- ============================================

-- Test Assets Bucket
CREATE POLICY "Admins have full access to test assets storage" ON storage.objects
  FOR ALL USING (bucket_id = 'test-assets' AND is_admin());

CREATE POLICY "Founders can manage test assets storage" ON storage.objects
  FOR ALL USING (bucket_id = 'test-assets' AND is_founder());

CREATE POLICY "Testers can view test assets storage" ON storage.objects
  FOR SELECT USING (bucket_id = 'test-assets' AND is_tester());

-- Response Videos Bucket
CREATE POLICY "Admins have full access to response videos storage" ON storage.objects
  FOR ALL USING (bucket_id = 'response-videos' AND is_admin());

CREATE POLICY "Founders can view response videos storage" ON storage.objects
  FOR SELECT USING (bucket_id = 'response-videos' AND is_founder());

CREATE POLICY "Testers can manage response videos storage" ON storage.objects
  FOR ALL USING (bucket_id = 'response-videos' AND is_tester());

-- Response Screenshots Bucket
CREATE POLICY "Admins have full access to response screenshots storage" ON storage.objects
  FOR ALL USING (bucket_id = 'response-screenshots' AND is_admin());

CREATE POLICY "Founders can view response screenshots storage" ON storage.objects
  FOR SELECT USING (bucket_id = 'response-screenshots' AND is_founder());

CREATE POLICY "Testers can manage response screenshots storage" ON storage.objects
  FOR ALL USING (bucket_id = 'response-screenshots' AND is_tester());

-- ============================================
-- VERIFICATION
-- ============================================

SELECT 'All policies have been reset successfully!' as message;
SELECT 'Admin: Full access to all tables' as admin_access;
SELECT 'Founder: Access to own tests, test-related tables, and can view tester profiles' as founder_access;
SELECT 'Tester: Access to own responses, test participation, and own profile' as tester_access;




