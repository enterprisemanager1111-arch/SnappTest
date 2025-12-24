-- ============================================
-- FIX RLS POLICIES FOR TEST RESPONSES
-- ============================================
-- This migration fixes issues where founders cannot see
-- test responses submitted by testers.
--
-- Run this in your Supabase SQL Editor
-- ============================================

-- ============================================
-- STEP 1: DROP EXISTING PROBLEMATIC POLICIES
-- ============================================

-- Drop test_responses policies
DROP POLICY IF EXISTS "Founders can view responses to their tests" ON test_responses;
DROP POLICY IF EXISTS "Founders can view responses to own tests" ON test_responses;
DROP POLICY IF EXISTS "Founders can update responses to own tests" ON test_responses;
DROP POLICY IF EXISTS "Testers can view their own responses" ON test_responses;
DROP POLICY IF EXISTS "Testers can view own responses" ON test_responses;
DROP POLICY IF EXISTS "Testers can create responses" ON test_responses;
DROP POLICY IF EXISTS "Testers can create own responses" ON test_responses;
DROP POLICY IF EXISTS "Testers can update their in-progress responses" ON test_responses;
DROP POLICY IF EXISTS "Testers can update own responses" ON test_responses;
DROP POLICY IF EXISTS "Testers can delete own responses" ON test_responses;
DROP POLICY IF EXISTS "Admins have full access to test responses" ON test_responses;

-- Drop response_answers policies
DROP POLICY IF EXISTS "Users can view answers for their responses" ON response_answers;
DROP POLICY IF EXISTS "Founders can view answers to own tests" ON response_answers;
DROP POLICY IF EXISTS "Testers can manage their own answers" ON response_answers;
DROP POLICY IF EXISTS "Testers can manage own answers" ON response_answers;
DROP POLICY IF EXISTS "Admins have full access to response answers" ON response_answers;

-- Drop response_videos policies
DROP POLICY IF EXISTS "Users can view videos for their responses" ON response_videos;
DROP POLICY IF EXISTS "Founders can view videos for own tests" ON response_videos;
DROP POLICY IF EXISTS "Testers can manage their own videos" ON response_videos;
DROP POLICY IF EXISTS "Testers can manage own videos" ON response_videos;
DROP POLICY IF EXISTS "Admins have full access to response videos" ON response_videos;

-- ============================================
-- STEP 2: CREATE SIMPLIFIED HELPER FUNCTION
-- ============================================

-- Function to get user role (avoids RLS recursion issues)
CREATE OR REPLACE FUNCTION public.get_user_role()
RETURNS TEXT
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION public.get_user_role() TO authenticated;

-- ============================================
-- STEP 3: CREATE NEW TEST_RESPONSES POLICIES
-- ============================================

-- Admin: Full access
CREATE POLICY "admin_full_access_test_responses" ON test_responses
  FOR ALL 
  USING (get_user_role() = 'admin');

-- Founders: Can view ALL responses to their tests (simplified, no extra role check)
CREATE POLICY "founder_view_test_responses" ON test_responses
  FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM tests 
      WHERE tests.id = test_responses.test_id 
      AND tests.founder_id = auth.uid()
    )
  );

-- Founders: Can update responses to their tests (for approve/reject)
CREATE POLICY "founder_update_test_responses" ON test_responses
  FOR UPDATE 
  USING (
    EXISTS (
      SELECT 1 FROM tests 
      WHERE tests.id = test_responses.test_id 
      AND tests.founder_id = auth.uid()
    )
  );

-- Testers: Can view their own responses
CREATE POLICY "tester_view_own_responses" ON test_responses
  FOR SELECT 
  USING (auth.uid() = tester_id);

-- Testers: Can create responses (for tests they haven't responded to yet)
CREATE POLICY "tester_create_responses" ON test_responses
  FOR INSERT 
  WITH CHECK (auth.uid() = tester_id);

-- Testers: Can update their own in-progress responses
CREATE POLICY "tester_update_own_responses" ON test_responses
  FOR UPDATE 
  USING (auth.uid() = tester_id AND status IN ('in_progress', 'submitted'));

-- ============================================
-- STEP 4: CREATE NEW RESPONSE_ANSWERS POLICIES
-- ============================================

-- Admin: Full access
CREATE POLICY "admin_full_access_response_answers" ON response_answers
  FOR ALL 
  USING (get_user_role() = 'admin');

-- Founders: Can view answers for responses to their tests
CREATE POLICY "founder_view_response_answers" ON response_answers
  FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM test_responses 
      JOIN tests ON tests.id = test_responses.test_id
      WHERE test_responses.id = response_answers.response_id 
      AND tests.founder_id = auth.uid()
    )
  );

-- Testers: Can view their own answers
CREATE POLICY "tester_view_own_answers" ON response_answers
  FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM test_responses 
      WHERE test_responses.id = response_answers.response_id 
      AND test_responses.tester_id = auth.uid()
    )
  );

-- Testers: Can create their own answers
CREATE POLICY "tester_create_own_answers" ON response_answers
  FOR INSERT 
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM test_responses 
      WHERE test_responses.id = response_answers.response_id 
      AND test_responses.tester_id = auth.uid()
    )
  );

-- Testers: Can update their own answers
CREATE POLICY "tester_update_own_answers" ON response_answers
  FOR UPDATE 
  USING (
    EXISTS (
      SELECT 1 FROM test_responses 
      WHERE test_responses.id = response_answers.response_id 
      AND test_responses.tester_id = auth.uid()
    )
  );

-- ============================================
-- STEP 5: CREATE NEW RESPONSE_VIDEOS POLICIES
-- ============================================

-- Admin: Full access
CREATE POLICY "admin_full_access_response_videos" ON response_videos
  FOR ALL 
  USING (get_user_role() = 'admin');

-- Founders: Can view videos for responses to their tests
CREATE POLICY "founder_view_response_videos" ON response_videos
  FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM test_responses 
      JOIN tests ON tests.id = test_responses.test_id
      WHERE test_responses.id = response_videos.response_id 
      AND tests.founder_id = auth.uid()
    )
  );

-- Testers: Can manage their own videos
CREATE POLICY "tester_manage_own_videos" ON response_videos
  FOR ALL 
  USING (
    EXISTS (
      SELECT 1 FROM test_responses 
      WHERE test_responses.id = response_videos.response_id 
      AND test_responses.tester_id = auth.uid()
    )
  );

-- ============================================
-- STEP 6: FIX TESTER_PROFILES POLICIES
-- ============================================
-- Founders need to view tester profiles when viewing responses

DROP POLICY IF EXISTS "Anyone can view tester profiles" ON tester_profiles;
DROP POLICY IF EXISTS "Founders can view tester profiles" ON tester_profiles;
DROP POLICY IF EXISTS "Testers can view own profile" ON tester_profiles;
DROP POLICY IF EXISTS "Testers can update their own profile" ON tester_profiles;
DROP POLICY IF EXISTS "Testers can update own profile" ON tester_profiles;
DROP POLICY IF EXISTS "Testers can insert their own profile" ON tester_profiles;
DROP POLICY IF EXISTS "Testers can insert own profile" ON tester_profiles;
DROP POLICY IF EXISTS "Testers can delete own profile" ON tester_profiles;
DROP POLICY IF EXISTS "Admins have full access to tester profiles" ON tester_profiles;

-- Admin: Full access
CREATE POLICY "admin_full_access_tester_profiles" ON tester_profiles
  FOR ALL 
  USING (get_user_role() = 'admin');

-- Anyone authenticated can view tester profiles (needed for founder to see tester info on responses)
CREATE POLICY "authenticated_view_tester_profiles" ON tester_profiles
  FOR SELECT 
  USING (auth.uid() IS NOT NULL);

-- Testers: Can manage their own profile
CREATE POLICY "tester_manage_own_profile" ON tester_profiles
  FOR ALL 
  USING (auth.uid() = id);

-- ============================================
-- STEP 7: FIX PROFILES POLICIES FOR NESTED QUERIES
-- ============================================

DROP POLICY IF EXISTS "Anyone can view basic profiles" ON profiles;
DROP POLICY IF EXISTS "Admins have full access to profiles" ON profiles;
DROP POLICY IF EXISTS "Founders can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Founders can update own profile" ON profiles;
DROP POLICY IF EXISTS "Founders can insert own profile" ON profiles;
DROP POLICY IF EXISTS "Testers can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Testers can update own profile" ON profiles;
DROP POLICY IF EXISTS "Testers can insert own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON profiles;

-- Admin: Full access
CREATE POLICY "admin_full_access_profiles" ON profiles
  FOR ALL 
  USING (get_user_role() = 'admin');

-- Anyone authenticated can view profiles (needed for nested queries)
CREATE POLICY "authenticated_view_profiles" ON profiles
  FOR SELECT 
  USING (auth.uid() IS NOT NULL);

-- Users can manage their own profile
CREATE POLICY "user_manage_own_profile" ON profiles
  FOR UPDATE 
  USING (auth.uid() = id);

CREATE POLICY "user_insert_own_profile" ON profiles
  FOR INSERT 
  WITH CHECK (auth.uid() = id);

-- ============================================
-- STEP 8: FIX THE TRIGGER FOR RESPONSE COUNT
-- ============================================
-- The original trigger only fires on UPDATE, but testers INSERT
-- responses directly with status='submitted'. We need to also
-- handle INSERT events.

-- Drop existing trigger
DROP TRIGGER IF EXISTS update_test_response_count_trigger ON test_responses;

-- Create improved function that handles both INSERT and UPDATE
CREATE OR REPLACE FUNCTION update_test_response_count()
RETURNS TRIGGER AS $$
BEGIN
  -- Handle INSERT with status='submitted'
  IF TG_OP = 'INSERT' AND NEW.status = 'submitted' THEN
    UPDATE tests
    SET num_testers_responded = num_testers_responded + 1,
        status = CASE 
          WHEN num_testers_responded + 1 >= num_testers_needed THEN 'completed'
          ELSE status
        END
    WHERE id = NEW.test_id;
  -- Handle UPDATE to status='submitted'
  ELSIF TG_OP = 'UPDATE' AND NEW.status = 'submitted' AND OLD.status != 'submitted' THEN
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
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for both INSERT and UPDATE
CREATE TRIGGER update_test_response_count_trigger
  AFTER INSERT OR UPDATE ON test_responses
  FOR EACH ROW
  EXECUTE FUNCTION update_test_response_count();

-- ============================================
-- STEP 9: FIX EXISTING DATA
-- ============================================
-- Update num_testers_responded for tests that have responses but show 0

UPDATE tests
SET num_testers_responded = (
  SELECT COUNT(*) 
  FROM test_responses 
  WHERE test_responses.test_id = tests.id 
  AND test_responses.status IN ('submitted', 'approved')
);

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

-- Check that policies were created
SELECT 
  schemaname, 
  tablename, 
  policyname, 
  cmd 
FROM pg_policies 
WHERE tablename IN ('test_responses', 'response_answers', 'response_videos', 'tester_profiles', 'profiles')
ORDER BY tablename, policyname;

-- Verify trigger exists
SELECT tgname, tgtype, tgenabled 
FROM pg_trigger 
WHERE tgname = 'update_test_response_count_trigger';

-- Check response counts vs actual responses
SELECT 
  t.id,
  t.title,
  t.num_testers_responded as stored_count,
  (SELECT COUNT(*) FROM test_responses tr WHERE tr.test_id = t.id AND tr.status IN ('submitted', 'approved')) as actual_count
FROM tests t
WHERE t.num_testers_responded != (
  SELECT COUNT(*) FROM test_responses tr WHERE tr.test_id = t.id AND tr.status IN ('submitted', 'approved')
);

SELECT 'Migration completed successfully! RLS policies and trigger have been fixed.' as status;

