-- Migration: Update test types to new simplified pricing structure
-- Date: 2025-12-16
-- Description: Rename test types from old structure to new simplified tiers

-- First, remove the old CHECK constraint
ALTER TABLE tests DROP CONSTRAINT IF EXISTS tests_test_type_check;

-- Update existing test records to new naming
UPDATE tests 
SET test_type = 'basic_survey' 
WHERE test_type = 'quick_pulse';

UPDATE tests 
SET test_type = 'video_insights' 
WHERE test_type = 'video_walkthrough';

-- deep_dive stays the same, no update needed

-- Add the new CHECK constraint with updated values
ALTER TABLE tests 
ADD CONSTRAINT tests_test_type_check 
CHECK (test_type IN ('basic_survey', 'video_insights', 'deep_dive'));

-- Optional: Update pricing for existing tests to match new structure
-- Basic Survey: $49 for 10 testers, $1.50 per tester
UPDATE tests
SET 
  price_per_tester = 1.5,
  total_price = 49,
  num_testers_needed = GREATEST(num_testers_needed, 10)
WHERE test_type = 'basic_survey' AND status = 'draft';

-- Video Insights: $149 for 10 testers, $4 per tester
UPDATE tests
SET 
  price_per_tester = 4,
  total_price = 149,
  num_testers_needed = GREATEST(num_testers_needed, 10)
WHERE test_type = 'video_insights' AND status = 'draft';

-- Deep Dive: $299 for 20 testers, $6 per tester
UPDATE tests
SET 
  price_per_tester = 6,
  total_price = 299,
  num_testers_needed = GREATEST(num_testers_needed, 20)
WHERE test_type = 'deep_dive' AND status = 'draft';

-- Note: Only draft tests are updated. Active/completed tests retain their original pricing.
