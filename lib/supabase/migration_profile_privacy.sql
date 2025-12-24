-- ============================================
-- PROFILE PRIVACY SETTINGS
-- Run this in your Supabase SQL Editor
-- ============================================

-- Add is_public column to profiles table
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS is_public BOOLEAN DEFAULT true;

-- Add is_public column to tester_profiles table (for additional tester-specific privacy)
ALTER TABLE tester_profiles 
ADD COLUMN IF NOT EXISTS is_public BOOLEAN DEFAULT true;

-- Set all existing profiles to public by default (run this BEFORE policies)
UPDATE profiles SET is_public = true WHERE is_public IS NULL;
UPDATE tester_profiles SET is_public = true WHERE is_public IS NULL;

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_profiles_is_public ON profiles(is_public);
CREATE INDEX IF NOT EXISTS idx_tester_profiles_is_public ON tester_profiles(is_public);

-- ============================================
-- RLS POLICIES FOR PROFILES TABLE
-- ============================================

-- Drop existing policies if they exist (to recreate with new logic)
DROP POLICY IF EXISTS "Anyone can view basic profiles" ON profiles;
DROP POLICY IF EXISTS "Anyone can view public profiles" ON profiles;
DROP POLICY IF EXISTS "Users can view their own profile" ON profiles;
DROP POLICY IF EXISTS "Founders can view tester profiles for proposals" ON profiles;
DROP POLICY IF EXISTS "profiles_select_policy" ON profiles;

-- Combined SELECT policy for profiles
-- Allows viewing if: public, owner, or has proposal relationship
CREATE POLICY "profiles_select_policy" ON profiles
  FOR SELECT USING (
    -- Profile is public (default true if NULL)
    COALESCE(is_public, true) = true
    OR
    -- Viewer is the owner
    auth.uid() = id
    OR
    -- Founders can view testers they have relationships with
    EXISTS (
      SELECT 1 FROM test_proposals tp
      JOIN tests t ON t.id = tp.test_id
      WHERE tp.tester_id = profiles.id
      AND t.founder_id = auth.uid()
    )
    OR
    EXISTS (
      SELECT 1 FROM test_offers o
      JOIN tests t ON t.id = o.test_id
      WHERE o.tester_id = profiles.id
      AND t.founder_id = auth.uid()
    )
    OR
    EXISTS (
      SELECT 1 FROM test_responses tr
      JOIN tests t ON t.id = tr.test_id
      WHERE tr.tester_id = profiles.id
      AND t.founder_id = auth.uid()
    )
  );

-- ============================================
-- RLS POLICIES FOR TESTER_PROFILES TABLE
-- ============================================

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Anyone can view tester profiles" ON tester_profiles;
DROP POLICY IF EXISTS "Anyone can view public tester profiles" ON tester_profiles;
DROP POLICY IF EXISTS "Testers can view their own profile" ON tester_profiles;
DROP POLICY IF EXISTS "Founders can view tester profiles for proposals" ON tester_profiles;
DROP POLICY IF EXISTS "tester_profiles_select_policy" ON tester_profiles;

-- Combined SELECT policy for tester_profiles
-- Allows viewing if: public, owner, or has proposal relationship
CREATE POLICY "tester_profiles_select_policy" ON tester_profiles
  FOR SELECT USING (
    -- Profile is public (default true if NULL)
    COALESCE(is_public, true) = true
    OR
    -- Viewer is the owner
    auth.uid() = id
    OR
    -- Founders can view testers they have relationships with
    EXISTS (
      SELECT 1 FROM test_proposals tp
      JOIN tests t ON t.id = tp.test_id
      WHERE tp.tester_id = tester_profiles.id
      AND t.founder_id = auth.uid()
    )
    OR
    EXISTS (
      SELECT 1 FROM test_offers o
      JOIN tests t ON t.id = o.test_id
      WHERE o.tester_id = tester_profiles.id
      AND t.founder_id = auth.uid()
    )
    OR
    EXISTS (
      SELECT 1 FROM test_responses tr
      JOIN tests t ON t.id = tr.test_id
      WHERE tr.tester_id = tester_profiles.id
      AND t.founder_id = auth.uid()
    )
  );

-- ============================================
-- FUNCTION TO CHECK IF USER CAN VIEW PROFILE
-- ============================================

-- Helper function to check if a user can view another user's profile
CREATE OR REPLACE FUNCTION can_view_profile(viewer_id UUID, target_profile_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  target_is_public BOOLEAN;
  has_proposal_relationship BOOLEAN;
BEGIN
  -- Check if target profile is public (default to true if NULL)
  SELECT COALESCE(is_public, true) INTO target_is_public FROM profiles WHERE id = target_profile_id;
  
  -- If profile is public, anyone can view
  IF target_is_public = true THEN
    RETURN true;
  END IF;
  
  -- If viewer is the owner, they can view
  IF viewer_id = target_profile_id THEN
    RETURN true;
  END IF;
  
  -- Check for proposal/offer/response relationship (founder viewing tester)
  SELECT EXISTS (
    SELECT 1 FROM test_proposals tp
    JOIN tests t ON t.id = tp.test_id
    WHERE tp.tester_id = target_profile_id
    AND t.founder_id = viewer_id
    UNION
    SELECT 1 FROM test_offers o
    JOIN tests t ON t.id = o.test_id
    WHERE o.tester_id = target_profile_id
    AND t.founder_id = viewer_id
    UNION
    SELECT 1 FROM test_responses tr
    JOIN tests t ON t.id = tr.test_id
    WHERE tr.tester_id = target_profile_id
    AND t.founder_id = viewer_id
  ) INTO has_proposal_relationship;
  
  RETURN has_proposal_relationship;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
