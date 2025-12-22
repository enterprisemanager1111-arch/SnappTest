-- Migration: Add Admin Access Policies
-- This migration adds RLS policies to allow admin users to access all data

-- ============================================
-- ADMIN ACCESS POLICIES FOR TESTS
-- ============================================

-- Admin can view all tests
CREATE POLICY "Admins can view all tests" ON tests
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

-- Admin can update any test
CREATE POLICY "Admins can update any test" ON tests
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

-- Admin can delete any test
CREATE POLICY "Admins can delete any test" ON tests
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

-- ============================================
-- ADMIN ACCESS POLICIES FOR TEST_ASSETS
-- ============================================

CREATE POLICY "Admins can view all test assets" ON test_assets
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

-- ============================================
-- ADMIN ACCESS POLICIES FOR TEST_QUESTIONS
-- ============================================

CREATE POLICY "Admins can view all test questions" ON test_questions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

-- ============================================
-- ADMIN ACCESS POLICIES FOR TEST_RESPONSES
-- ============================================

CREATE POLICY "Admins can view all test responses" ON test_responses
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can update any test response" ON test_responses
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

-- ============================================
-- ADMIN ACCESS POLICIES FOR RESPONSE_ANSWERS
-- ============================================

CREATE POLICY "Admins can view all response answers" ON response_answers
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

-- ============================================
-- ADMIN ACCESS POLICIES FOR RESPONSE_VIDEOS
-- ============================================

CREATE POLICY "Admins can view all response videos" ON response_videos
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

-- ============================================
-- ADMIN ACCESS POLICIES FOR AI_SUMMARIES
-- ============================================

CREATE POLICY "Admins can view all AI summaries" ON ai_summaries
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

-- ============================================
-- ADMIN ACCESS POLICIES FOR TRANSACTIONS
-- ============================================

CREATE POLICY "Admins can view all transactions" ON transactions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can update any transaction" ON transactions
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

-- ============================================
-- ADMIN ACCESS POLICIES FOR CREDIT_BALANCES
-- ============================================

CREATE POLICY "Admins can view all credit balances" ON credit_balances
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );
