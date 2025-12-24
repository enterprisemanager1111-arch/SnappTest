-- ============================================
-- FIX RLS POLICIES FOR TEST_OFFERS AND TEST_PROPOSALS
-- ============================================
-- This migration fixes issues where testers cannot see
-- their offers in the tester dashboard.
--
-- Run this in your Supabase SQL Editor
-- ============================================

-- ============================================
-- STEP 1: DROP EXISTING POLICIES (if any)
-- ============================================

-- Drop test_proposals policies
DROP POLICY IF EXISTS "Testers can view their own proposals" ON test_proposals;
DROP POLICY IF EXISTS "Founders can view proposals for their tests" ON test_proposals;
DROP POLICY IF EXISTS "Testers can create proposals" ON test_proposals;
DROP POLICY IF EXISTS "Founders can update proposals for their tests" ON test_proposals;
DROP POLICY IF EXISTS "admin_full_access_test_proposals" ON test_proposals;
DROP POLICY IF EXISTS "tester_view_own_proposals" ON test_proposals;
DROP POLICY IF EXISTS "tester_create_proposals" ON test_proposals;
DROP POLICY IF EXISTS "founder_view_test_proposals" ON test_proposals;
DROP POLICY IF EXISTS "founder_update_test_proposals" ON test_proposals;

-- Drop test_offers policies
DROP POLICY IF EXISTS "Testers can view their offers" ON test_offers;
DROP POLICY IF EXISTS "Founders can view offers for their tests" ON test_offers;
DROP POLICY IF EXISTS "Founders can create offers" ON test_offers;
DROP POLICY IF EXISTS "Testers can respond to offers" ON test_offers;
DROP POLICY IF EXISTS "Founders can update their offers" ON test_offers;
DROP POLICY IF EXISTS "admin_full_access_test_offers" ON test_offers;
DROP POLICY IF EXISTS "tester_view_own_offers" ON test_offers;
DROP POLICY IF EXISTS "tester_update_own_offers" ON test_offers;
DROP POLICY IF EXISTS "founder_view_test_offers" ON test_offers;
DROP POLICY IF EXISTS "founder_create_test_offers" ON test_offers;
DROP POLICY IF EXISTS "founder_update_test_offers" ON test_offers;

-- Drop founder_reviews policies
DROP POLICY IF EXISTS "Anyone can view founder reviews" ON founder_reviews;
DROP POLICY IF EXISTS "Testers can create founder reviews" ON founder_reviews;
DROP POLICY IF EXISTS "admin_full_access_founder_reviews" ON founder_reviews;
DROP POLICY IF EXISTS "public_view_founder_reviews" ON founder_reviews;
DROP POLICY IF EXISTS "tester_create_founder_reviews" ON founder_reviews;

-- Drop response_messages policies
DROP POLICY IF EXISTS "admin_full_access_response_messages" ON response_messages;
DROP POLICY IF EXISTS "founder_view_response_messages" ON response_messages;
DROP POLICY IF EXISTS "tester_view_own_response_messages" ON response_messages;
DROP POLICY IF EXISTS "founder_create_response_messages" ON response_messages;
DROP POLICY IF EXISTS "tester_create_response_messages" ON response_messages;
DROP POLICY IF EXISTS "mark_messages_as_read" ON response_messages;

-- ============================================
-- STEP 2: CREATE HELPER FUNCTIONS (SECURITY DEFINER)
-- ============================================
-- These functions bypass RLS to prevent infinite recursion

CREATE OR REPLACE FUNCTION public.get_user_role()
RETURNS TEXT
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

-- Check if user owns a test (bypasses RLS)
CREATE OR REPLACE FUNCTION public.is_test_owner(p_test_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.tests 
    WHERE id = p_test_id AND founder_id = auth.uid()
  );
$$;

-- Check if tester has a proposal for a test (bypasses RLS)
CREATE OR REPLACE FUNCTION public.tester_has_proposal(p_test_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.test_proposals 
    WHERE test_id = p_test_id AND tester_id = auth.uid()
  );
$$;

-- Check if tester has an offer for a test (bypasses RLS)
CREATE OR REPLACE FUNCTION public.tester_has_offer(p_test_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.test_offers 
    WHERE test_id = p_test_id AND tester_id = auth.uid()
  );
$$;

-- Check if tester has a response for a test (bypasses RLS)
CREATE OR REPLACE FUNCTION public.tester_has_response(p_test_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.test_responses 
    WHERE test_id = p_test_id AND tester_id = auth.uid()
  );
$$;

-- Check if user can access a response (as tester or founder)
CREATE OR REPLACE FUNCTION public.can_access_response(p_response_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.test_responses tr
    LEFT JOIN public.tests t ON t.id = tr.test_id
    WHERE tr.id = p_response_id 
    AND (tr.tester_id = auth.uid() OR t.founder_id = auth.uid())
  );
$$;

-- Get test_id from a response (bypasses RLS)
CREATE OR REPLACE FUNCTION public.get_response_test_id(p_response_id UUID)
RETURNS UUID
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT test_id FROM public.test_responses WHERE id = p_response_id;
$$;

-- Check if user is the tester for a response
CREATE OR REPLACE FUNCTION public.is_response_tester(p_response_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.test_responses 
    WHERE id = p_response_id AND tester_id = auth.uid()
  );
$$;

-- Check if response is completed (for reviews)
CREATE OR REPLACE FUNCTION public.is_response_completed(p_response_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.test_responses 
    WHERE id = p_response_id 
    AND tester_id = auth.uid()
    AND status = 'completed'
  );
$$;

GRANT EXECUTE ON FUNCTION public.get_user_role() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_test_owner(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.tester_has_proposal(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.tester_has_offer(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.tester_has_response(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.can_access_response(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_response_test_id(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_response_tester(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_response_completed(UUID) TO authenticated;

-- ============================================
-- STEP 3: CREATE TEST_PROPOSALS POLICIES
-- ============================================

-- Admin: Full access
CREATE POLICY "admin_full_access_test_proposals" ON test_proposals
  FOR ALL 
  USING (get_user_role() = 'admin');

-- Testers: Can view their own proposals
CREATE POLICY "tester_view_own_proposals" ON test_proposals
  FOR SELECT 
  USING (auth.uid() = tester_id);

-- Testers: Can create proposals
CREATE POLICY "tester_create_proposals" ON test_proposals
  FOR INSERT 
  WITH CHECK (auth.uid() = tester_id);

-- Founders: Can view proposals for their tests
CREATE POLICY "founder_view_test_proposals" ON test_proposals
  FOR SELECT 
  USING (is_test_owner(test_id));

-- Founders: Can update proposals for their tests (accept/reject)
CREATE POLICY "founder_update_test_proposals" ON test_proposals
  FOR UPDATE 
  USING (is_test_owner(test_id));

-- ============================================
-- STEP 4: CREATE TEST_OFFERS POLICIES
-- ============================================

-- Admin: Full access
CREATE POLICY "admin_full_access_test_offers" ON test_offers
  FOR ALL 
  USING (get_user_role() = 'admin');

-- Testers: Can view offers sent to them
CREATE POLICY "tester_view_own_offers" ON test_offers
  FOR SELECT 
  USING (auth.uid() = tester_id);

-- Testers: Can update offer status (accept/decline)
CREATE POLICY "tester_update_own_offers" ON test_offers
  FOR UPDATE 
  USING (auth.uid() = tester_id);

-- Founders: Can view offers for their tests
CREATE POLICY "founder_view_test_offers" ON test_offers
  FOR SELECT 
  USING (is_test_owner(test_id));

-- Founders: Can create offers
CREATE POLICY "founder_create_test_offers" ON test_offers
  FOR INSERT 
  WITH CHECK (is_test_owner(test_id));

-- Founders: Can update their offers
CREATE POLICY "founder_update_test_offers" ON test_offers
  FOR UPDATE 
  USING (is_test_owner(test_id));

-- ============================================
-- STEP 5: CREATE FOUNDER_REVIEWS POLICIES
-- ============================================

-- Admin: Full access
CREATE POLICY "admin_full_access_founder_reviews" ON founder_reviews
  FOR ALL 
  USING (get_user_role() = 'admin');

-- Anyone can view founder reviews (transparency)
CREATE POLICY "public_view_founder_reviews" ON founder_reviews
  FOR SELECT 
  USING (true);

-- Testers: Can create reviews for completed responses
CREATE POLICY "tester_create_founder_reviews" ON founder_reviews
  FOR INSERT 
  WITH CHECK (
    auth.uid() = tester_id AND
    is_response_completed(response_id)
  );

-- ============================================
-- STEP 6: CREATE RESPONSE_MESSAGES POLICIES
-- ============================================

-- Admin: Full access
CREATE POLICY "admin_full_access_response_messages" ON response_messages
  FOR ALL 
  USING (get_user_role() = 'admin');

-- Founders: Can view messages for their test responses
CREATE POLICY "founder_view_response_messages" ON response_messages
  FOR SELECT 
  USING (is_test_owner(get_response_test_id(response_id)));

-- Testers: Can view messages for their own responses
CREATE POLICY "tester_view_own_response_messages" ON response_messages
  FOR SELECT 
  USING (is_response_tester(response_id));

-- Founders: Can create messages for their test responses
CREATE POLICY "founder_create_response_messages" ON response_messages
  FOR INSERT 
  WITH CHECK (
    auth.uid() = sender_id AND
    sender_role = 'founder' AND
    is_test_owner(get_response_test_id(response_id))
  );

-- Testers: Can create messages for their own responses
CREATE POLICY "tester_create_response_messages" ON response_messages
  FOR INSERT 
  WITH CHECK (
    auth.uid() = sender_id AND
    sender_role = 'tester' AND
    is_response_tester(response_id)
  );

-- Both can mark messages as read
CREATE POLICY "mark_messages_as_read" ON response_messages
  FOR UPDATE 
  USING (can_access_response(response_id));

-- ============================================
-- STEP 7: FIX TESTS TABLE POLICY FOR TESTERS
-- ============================================
-- Testers need to view tests they have offers or proposals for,
-- even if the test status is not 'active' or 'collecting'

-- Drop existing tester policy for tests
DROP POLICY IF EXISTS "Testers can view available tests" ON tests;
DROP POLICY IF EXISTS "tester_view_available_tests" ON tests;
DROP POLICY IF EXISTS "tester_view_tests" ON tests;

-- Create expanded policy: testers can view active/collecting tests
-- OR tests they have proposals/offers for
-- Uses helper functions to prevent infinite recursion
CREATE POLICY "tester_view_tests" ON tests
  FOR SELECT 
  USING (
    -- Active/collecting tests visible to all testers
    (status IN ('active', 'collecting') AND get_user_role() = 'tester')
    OR
    -- Tests where tester has a proposal (uses SECURITY DEFINER function)
    tester_has_proposal(id)
    OR
    -- Tests where tester has an offer (uses SECURITY DEFINER function)
    tester_has_offer(id)
    OR
    -- Tests where tester has a response (uses SECURITY DEFINER function)
    tester_has_response(id)
  );

-- ============================================
-- VERIFICATION
-- ============================================

-- Check policies for test_proposals
SELECT tablename, policyname, cmd 
FROM pg_policies 
WHERE tablename = 'test_proposals'
ORDER BY policyname;

-- Check policies for test_offers
SELECT tablename, policyname, cmd 
FROM pg_policies 
WHERE tablename = 'test_offers'
ORDER BY policyname;

-- Check policies for tests (should include tester_view_tests)
SELECT tablename, policyname, cmd 
FROM pg_policies 
WHERE tablename = 'tests'
ORDER BY policyname;

-- Check policies for founder_reviews
SELECT tablename, policyname, cmd 
FROM pg_policies 
WHERE tablename = 'founder_reviews'
ORDER BY policyname;

-- Check policies for response_messages
SELECT tablename, policyname, cmd 
FROM pg_policies 
WHERE tablename = 'response_messages'
ORDER BY policyname;

SELECT 'Migration completed! Policies for test_offers, test_proposals, founder_reviews, and response_messages have been fixed.' as status;

