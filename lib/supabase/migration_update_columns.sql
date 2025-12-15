-- Migration to add/update columns in existing tables
-- Run this in your Supabase SQL Editor

-- ============================================
-- UPDATE TESTS TABLE
-- ============================================

-- Add requirements column to tests table if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'tests' AND column_name = 'requirements'
  ) THEN
    ALTER TABLE tests ADD COLUMN requirements TEXT;
  END IF;
END $$;

-- ============================================
-- UPDATE TEST_RESPONSES TABLE
-- ============================================

-- Add test_results column to test_responses table if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'test_responses' AND column_name = 'test_results'
  ) THEN
    ALTER TABLE test_responses ADD COLUMN test_results TEXT;
  END IF;
END $$;

-- Add result_files column to test_responses table if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'test_responses' AND column_name = 'result_files'
  ) THEN
    ALTER TABLE test_responses ADD COLUMN result_files JSONB DEFAULT '[]';
  END IF;
END $$;

-- Set default value for existing rows (if column was just created)
UPDATE test_responses 
SET result_files = '[]'::jsonb 
WHERE result_files IS NULL;
