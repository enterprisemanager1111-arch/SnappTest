-- ============================================
-- MESSAGING SYSTEM FOR FOUNDER-TESTER COMMUNICATION
-- Run this in your Supabase SQL Editor
-- ============================================

-- Response messages table for founder-tester communication
CREATE TABLE IF NOT EXISTS response_messages (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  response_id UUID REFERENCES test_responses(id) ON DELETE CASCADE NOT NULL,
  
  -- Message content
  sender_id UUID REFERENCES profiles(id) NOT NULL,
  sender_role TEXT NOT NULL CHECK (sender_role IN ('founder', 'tester')),
  message_text TEXT NOT NULL,
  
  -- Read status
  is_read BOOLEAN DEFAULT false,
  read_at TIMESTAMP WITH TIME ZONE,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_response_messages_response_id ON response_messages(response_id);
CREATE INDEX IF NOT EXISTS idx_response_messages_sender_id ON response_messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_response_messages_created_at ON response_messages(created_at DESC);

-- Enable RLS
ALTER TABLE response_messages ENABLE ROW LEVEL SECURITY;

-- RLS Policies for response_messages

-- Founders can view messages for responses to their tests
CREATE POLICY "Founders can view messages for their test responses" ON response_messages
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM test_responses tr
      JOIN tests t ON t.id = tr.test_id
      WHERE tr.id = response_messages.response_id 
      AND t.founder_id = auth.uid()
    )
  );

-- Testers can view messages for their own responses
CREATE POLICY "Testers can view messages for their responses" ON response_messages
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM test_responses tr
      WHERE tr.id = response_messages.response_id 
      AND tr.tester_id = auth.uid()
    )
  );

-- Founders can send messages on responses to their tests
CREATE POLICY "Founders can send messages on their test responses" ON response_messages
  FOR INSERT WITH CHECK (
    sender_id = auth.uid() AND
    sender_role = 'founder' AND
    EXISTS (
      SELECT 1 FROM test_responses tr
      JOIN tests t ON t.id = tr.test_id
      WHERE tr.id = response_messages.response_id 
      AND t.founder_id = auth.uid()
    )
  );

-- Testers can send messages on their own responses
CREATE POLICY "Testers can send messages on their responses" ON response_messages
  FOR INSERT WITH CHECK (
    sender_id = auth.uid() AND
    sender_role = 'tester' AND
    EXISTS (
      SELECT 1 FROM test_responses tr
      WHERE tr.id = response_messages.response_id 
      AND tr.tester_id = auth.uid()
    )
  );

-- Users can mark messages as read
CREATE POLICY "Users can mark messages as read" ON response_messages
  FOR UPDATE USING (
    -- Can update if they are the recipient (not the sender)
    sender_id != auth.uid() AND
    (
      -- Founder reading tester's message
      EXISTS (
        SELECT 1 FROM test_responses tr
        JOIN tests t ON t.id = tr.test_id
        WHERE tr.id = response_messages.response_id 
        AND t.founder_id = auth.uid()
      )
      OR
      -- Tester reading founder's message
      EXISTS (
        SELECT 1 FROM test_responses tr
        WHERE tr.id = response_messages.response_id 
        AND tr.tester_id = auth.uid()
      )
    )
  ) WITH CHECK (
    -- Only allow updating read status
    is_read = true
  );

-- Add a column for tester reply to feedback (optional enhancement)
-- This adds a field for testers to see founder feedback on their dashboard

-- Add unread message count function for notifications
CREATE OR REPLACE FUNCTION get_unread_message_count(user_uuid UUID)
RETURNS INTEGER AS $$
DECLARE
  unread_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO unread_count
  FROM response_messages rm
  WHERE rm.sender_id != user_uuid
    AND rm.is_read = false
    AND (
      -- For founders: messages on responses to their tests
      EXISTS (
        SELECT 1 FROM test_responses tr
        JOIN tests t ON t.id = tr.test_id
        WHERE tr.id = rm.response_id 
        AND t.founder_id = user_uuid
      )
      OR
      -- For testers: messages on their responses
      EXISTS (
        SELECT 1 FROM test_responses tr
        WHERE tr.id = rm.response_id 
        AND tr.tester_id = user_uuid
      )
    );
  RETURN unread_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;



