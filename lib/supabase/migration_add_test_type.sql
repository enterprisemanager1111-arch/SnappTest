-- Migration: Add test_type field to existing tests table
-- Date: 2025-12-16

-- Step 1: Add the test_type column with a default value (nullable first)
ALTER TABLE tests 
ADD COLUMN IF NOT EXISTS test_type TEXT;

-- Step 2: Update existing rows to have a default value (e.g., 'basic_survey')
-- This ensures all existing tests have a valid test_type
UPDATE tests 
SET test_type = 'basic_survey' 
WHERE test_type IS NULL;

-- Step 3: Now make the column NOT NULL and add the CHECK constraint
ALTER TABLE tests 
ALTER COLUMN test_type SET NOT NULL;

-- Drop the constraint if it exists, then add it
ALTER TABLE tests 
DROP CONSTRAINT IF EXISTS tests_test_type_check;

ALTER TABLE tests 
ADD CONSTRAINT tests_test_type_check 
CHECK (test_type IN ('basic_survey', 'video_insights', 'deep_dive'));
