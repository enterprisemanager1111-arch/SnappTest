-- ============================================
-- PROPOSAL-OFFER WORKFLOW MIGRATION
-- Run this in your Supabase SQL Editor
-- ============================================

-- ============================================
-- NEW TABLES
-- ============================================

-- Test proposals - Tester applications to tests
CREATE TABLE IF NOT EXISTS test_proposals (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  test_id UUID REFERENCES tests(id) ON DELETE CASCADE NOT NULL,
  tester_id UUID REFERENCES tester_profiles(id) NOT NULL,
  
  -- Proposal content
  cover_letter TEXT NOT NULL,
  
  -- Status
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  
  -- Founder response
  rejection_reason TEXT,
  responded_at TIMESTAMP WITH TIME ZONE,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Prevent duplicate proposals
  UNIQUE(test_id, tester_id)
);

-- Test offers - Founder offers to accepted testers
CREATE TABLE IF NOT EXISTS test_offers (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  proposal_id UUID REFERENCES test_proposals(id) ON DELETE CASCADE NOT NULL,
  test_id UUID REFERENCES tests(id) ON DELETE CASCADE NOT NULL,
  tester_id UUID REFERENCES tester_profiles(id) NOT NULL,
  
  -- Offer details
  offer_message TEXT,
  payout_amount DECIMAL(10, 2) NOT NULL,
  
  -- Status
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined', 'expired')),
  
  -- Expiration
  expires_at TIMESTAMP WITH TIME ZONE,
  
  -- Response tracking
  responded_at TIMESTAMP WITH TIME ZONE,
  decline_reason TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- One offer per proposal
  UNIQUE(proposal_id)
);

-- Founder reviews - Tester ratings of founders (multi-criteria)
CREATE TABLE IF NOT EXISTS founder_reviews (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  test_id UUID REFERENCES tests(id) ON DELETE CASCADE NOT NULL,
  response_id UUID REFERENCES test_responses(id) ON DELETE CASCADE NOT NULL,
  tester_id UUID REFERENCES tester_profiles(id) NOT NULL,
  founder_id UUID REFERENCES profiles(id) NOT NULL,
  
  -- Multi-criteria ratings (1-5)
  rating_clarity INTEGER NOT NULL CHECK (rating_clarity >= 1 AND rating_clarity <= 5),
  rating_communication INTEGER NOT NULL CHECK (rating_communication >= 1 AND rating_communication <= 5),
  rating_fairness INTEGER NOT NULL CHECK (rating_fairness >= 1 AND rating_fairness <= 5),
  overall_rating INTEGER NOT NULL CHECK (overall_rating >= 1 AND overall_rating <= 5),
  
  -- Written review
  review_text TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- One review per response
  UNIQUE(response_id)
);

-- ============================================
-- MODIFY EXISTING TABLES
-- ============================================

-- Add revision tracking to test_responses
ALTER TABLE test_responses 
ADD COLUMN IF NOT EXISTS revision_number INTEGER DEFAULT 1;

ALTER TABLE test_responses 
ADD COLUMN IF NOT EXISTS revision_requested_at TIMESTAMP WITH TIME ZONE;

ALTER TABLE test_responses 
ADD COLUMN IF NOT EXISTS revision_notes TEXT;

ALTER TABLE test_responses 
ADD COLUMN IF NOT EXISTS offer_id UUID REFERENCES test_offers(id);

-- Update test_responses status constraint to include new statuses
-- First drop the existing constraint
ALTER TABLE test_responses 
DROP CONSTRAINT IF EXISTS test_responses_status_check;

-- Add new constraint with additional statuses
ALTER TABLE test_responses 
ADD CONSTRAINT test_responses_status_check 
CHECK (status IN ('in_progress', 'submitted', 'revision_requested', 'approved', 'rejected', 'completed'));

-- Add proposals_enabled flag to tests
ALTER TABLE tests 
ADD COLUMN IF NOT EXISTS proposals_enabled BOOLEAN DEFAULT true;

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

CREATE INDEX IF NOT EXISTS idx_test_proposals_test_id ON test_proposals(test_id);
CREATE INDEX IF NOT EXISTS idx_test_proposals_tester_id ON test_proposals(tester_id);
CREATE INDEX IF NOT EXISTS idx_test_proposals_status ON test_proposals(status);
CREATE INDEX IF NOT EXISTS idx_test_proposals_created_at ON test_proposals(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_test_offers_test_id ON test_offers(test_id);
CREATE INDEX IF NOT EXISTS idx_test_offers_tester_id ON test_offers(tester_id);
CREATE INDEX IF NOT EXISTS idx_test_offers_proposal_id ON test_offers(proposal_id);
CREATE INDEX IF NOT EXISTS idx_test_offers_status ON test_offers(status);

CREATE INDEX IF NOT EXISTS idx_founder_reviews_test_id ON founder_reviews(test_id);
CREATE INDEX IF NOT EXISTS idx_founder_reviews_founder_id ON founder_reviews(founder_id);
CREATE INDEX IF NOT EXISTS idx_founder_reviews_tester_id ON founder_reviews(tester_id);

-- ============================================
-- ENABLE ROW LEVEL SECURITY
-- ============================================

ALTER TABLE test_proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE founder_reviews ENABLE ROW LEVEL SECURITY;

-- ============================================
-- RLS POLICIES FOR TEST_PROPOSALS
-- ============================================

-- Testers can view their own proposals
CREATE POLICY "Testers can view their own proposals" ON test_proposals
  FOR SELECT USING (auth.uid() = tester_id);

-- Founders can view proposals for their tests
CREATE POLICY "Founders can view proposals for their tests" ON test_proposals
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM tests 
      WHERE tests.id = test_proposals.test_id 
      AND tests.founder_id = auth.uid()
    )
  );

-- Testers can create proposals
CREATE POLICY "Testers can create proposals" ON test_proposals
  FOR INSERT WITH CHECK (auth.uid() = tester_id);

-- Founders can update proposal status (accept/reject)
CREATE POLICY "Founders can update proposals for their tests" ON test_proposals
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM tests 
      WHERE tests.id = test_proposals.test_id 
      AND tests.founder_id = auth.uid()
    )
  );

-- ============================================
-- RLS POLICIES FOR TEST_OFFERS
-- ============================================

-- Testers can view offers sent to them
CREATE POLICY "Testers can view their offers" ON test_offers
  FOR SELECT USING (auth.uid() = tester_id);

-- Founders can view offers they created
CREATE POLICY "Founders can view offers for their tests" ON test_offers
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM tests 
      WHERE tests.id = test_offers.test_id 
      AND tests.founder_id = auth.uid()
    )
  );

-- Founders can create offers
CREATE POLICY "Founders can create offers" ON test_offers
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM tests 
      WHERE tests.id = test_offers.test_id 
      AND tests.founder_id = auth.uid()
    )
  );

-- Testers can update offer status (accept/decline)
CREATE POLICY "Testers can respond to offers" ON test_offers
  FOR UPDATE USING (auth.uid() = tester_id);

-- Founders can also update offers (e.g., cancel)
CREATE POLICY "Founders can update their offers" ON test_offers
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM tests 
      WHERE tests.id = test_offers.test_id 
      AND tests.founder_id = auth.uid()
    )
  );

-- ============================================
-- RLS POLICIES FOR FOUNDER_REVIEWS
-- ============================================

-- Anyone can view founder reviews (for transparency)
CREATE POLICY "Anyone can view founder reviews" ON founder_reviews
  FOR SELECT USING (true);

-- Testers can create reviews for completed responses
CREATE POLICY "Testers can create founder reviews" ON founder_reviews
  FOR INSERT WITH CHECK (
    auth.uid() = tester_id AND
    EXISTS (
      SELECT 1 FROM test_responses 
      WHERE test_responses.id = founder_reviews.response_id 
      AND test_responses.tester_id = auth.uid()
      AND test_responses.status = 'completed'
    )
  );

-- ============================================
-- UPDATE TEST_RESPONSES RLS POLICIES
-- ============================================

-- Allow founders to update response status (for revision requests and completion)
DROP POLICY IF EXISTS "Founders can update responses for their tests" ON test_responses;
CREATE POLICY "Founders can update responses for their tests" ON test_responses
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM tests 
      WHERE tests.id = test_responses.test_id 
      AND tests.founder_id = auth.uid()
    )
  );

-- Update tester policy to allow updates for revisions
DROP POLICY IF EXISTS "Testers can update their in-progress responses" ON test_responses;
CREATE POLICY "Testers can update their responses" ON test_responses
  FOR UPDATE USING (
    auth.uid() = tester_id AND 
    status IN ('in_progress', 'revision_requested')
  );

-- ============================================
-- TRIGGERS
-- ============================================

-- Update updated_at for test_proposals
CREATE TRIGGER update_test_proposals_updated_at 
  BEFORE UPDATE ON test_proposals
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Update updated_at for test_offers
CREATE TRIGGER update_test_offers_updated_at 
  BEFORE UPDATE ON test_offers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- HELPER FUNCTIONS
-- ============================================

-- Function to get founder's average ratings
CREATE OR REPLACE FUNCTION get_founder_average_ratings(founder_uuid UUID)
RETURNS TABLE (
  avg_clarity DECIMAL(3, 2),
  avg_communication DECIMAL(3, 2),
  avg_fairness DECIMAL(3, 2),
  avg_overall DECIMAL(3, 2),
  total_reviews INTEGER
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    ROUND(AVG(rating_clarity)::DECIMAL, 2) as avg_clarity,
    ROUND(AVG(rating_communication)::DECIMAL, 2) as avg_communication,
    ROUND(AVG(rating_fairness)::DECIMAL, 2) as avg_fairness,
    ROUND(AVG(overall_rating)::DECIMAL, 2) as avg_overall,
    COUNT(*)::INTEGER as total_reviews
  FROM founder_reviews
  WHERE founder_id = founder_uuid;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if offer has expired
CREATE OR REPLACE FUNCTION check_offer_expiration()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.expires_at IS NOT NULL AND NEW.expires_at < NOW() AND NEW.status = 'pending' THEN
    NEW.status := 'expired';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER check_offer_expiration_trigger
  BEFORE UPDATE ON test_offers
  FOR EACH ROW
  EXECUTE FUNCTION check_offer_expiration();


