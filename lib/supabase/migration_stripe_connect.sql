-- Migration: Add Stripe Connect fields to tester_profiles
-- Run this in Supabase SQL Editor

-- Add Stripe Connect columns to tester_profiles
ALTER TABLE tester_profiles 
ADD COLUMN IF NOT EXISTS stripe_connect_id TEXT,
ADD COLUMN IF NOT EXISTS stripe_connect_status TEXT DEFAULT 'pending';

-- Add index for faster lookups
CREATE INDEX IF NOT EXISTS idx_tester_profiles_stripe_connect_id 
ON tester_profiles(stripe_connect_id) 
WHERE stripe_connect_id IS NOT NULL;

-- Create a function to increment tester earnings (used by payout API)
CREATE OR REPLACE FUNCTION increment_tester_earnings(p_tester_id UUID, p_amount DECIMAL)
RETURNS VOID AS $$
BEGIN
  UPDATE tester_profiles 
  SET total_earnings = COALESCE(total_earnings, 0) + p_amount,
      updated_at = NOW()
  WHERE id = p_tester_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Add RLS policy for tester_profiles stripe connect fields
-- Testers can view their own stripe connect info
DROP POLICY IF EXISTS "Testers can view own stripe connect info" ON tester_profiles;
CREATE POLICY "Testers can view own stripe connect info"
ON tester_profiles
FOR SELECT
USING (auth.uid() = id);

-- Only system can update stripe connect info (via service role)
-- This is handled by existing update policies

COMMENT ON COLUMN tester_profiles.stripe_connect_id IS 'Stripe Connect Express account ID for receiving payouts';
COMMENT ON COLUMN tester_profiles.stripe_connect_status IS 'Status of Stripe Connect account: pending, active, or restricted';

