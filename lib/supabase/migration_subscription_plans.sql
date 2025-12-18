-- Migration: Subscription Plans Management
-- This creates a table to store subscription plans that sync with Stripe
-- Run this in your Supabase SQL Editor

-- Create subscription_plans table
CREATE TABLE IF NOT EXISTS subscription_plans (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  
  -- Plan identification
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE, -- e.g., 'starter', 'pro', 'team'
  description TEXT,
  
  -- Stripe integration
  stripe_product_id TEXT UNIQUE,
  stripe_price_id TEXT UNIQUE,
  
  -- Pricing
  price DECIMAL(10, 2) NOT NULL DEFAULT 0, -- Monthly price in dollars
  currency TEXT NOT NULL DEFAULT 'USD',
  billing_interval TEXT NOT NULL DEFAULT 'month' CHECK (billing_interval IN ('month', 'year')),
  
  -- Plan limits
  limits JSONB NOT NULL DEFAULT '{
    "activeTests": 1,
    "testersPerTest": 5,
    "aiInsights": false,
    "customBranding": false,
    "teamMembers": 1,
    "exportResults": false,
    "prioritySupport": false
  }'::jsonb,
  
  -- Features list for display
  features TEXT[] NOT NULL DEFAULT '{}',
  
  -- Status
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_featured BOOLEAN NOT NULL DEFAULT false, -- Show as "Popular" or recommended
  sort_order INTEGER NOT NULL DEFAULT 0,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_subscription_plans_slug ON subscription_plans(slug);
CREATE INDEX IF NOT EXISTS idx_subscription_plans_is_active ON subscription_plans(is_active);
CREATE INDEX IF NOT EXISTS idx_subscription_plans_stripe_price_id ON subscription_plans(stripe_price_id);
CREATE INDEX IF NOT EXISTS idx_subscription_plans_sort_order ON subscription_plans(sort_order);

-- Enable RLS
ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;

-- RLS policies: Anyone can view active plans
CREATE POLICY "Anyone can view active subscription plans" ON subscription_plans
  FOR SELECT USING (is_active = true);

-- Admins can manage all plans (using service role key bypasses RLS)
-- For admin operations, we'll use the service role

-- Add trigger for updated_at
CREATE TRIGGER update_subscription_plans_updated_at 
  BEFORE UPDATE ON subscription_plans
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default plans
INSERT INTO subscription_plans (name, slug, description, price, features, limits, sort_order, is_active)
VALUES 
  (
    'Free',
    'free',
    'Get started with basic features',
    0,
    ARRAY['1 active test', '5 testers per test', 'Basic analytics', 'Email support'],
    '{"activeTests": 1, "testersPerTest": 5, "aiInsights": false, "customBranding": false, "teamMembers": 1, "exportResults": false, "prioritySupport": false}'::jsonb,
    0,
    true
  ),
  (
    'Starter',
    'starter',
    'Perfect for small teams',
    29,
    ARRAY['5 active tests', '10 testers per test', 'Advanced analytics', 'Priority support', 'Export results'],
    '{"activeTests": 5, "testersPerTest": 10, "aiInsights": false, "customBranding": false, "teamMembers": 1, "exportResults": true, "prioritySupport": true}'::jsonb,
    1,
    true
  ),
  (
    'Pro',
    'pro',
    'For growing businesses',
    99,
    ARRAY['Unlimited tests', 'Unlimited testers', 'AI-powered insights', 'Priority support', 'Export results', 'Custom branding'],
    '{"activeTests": -1, "testersPerTest": -1, "aiInsights": true, "customBranding": true, "teamMembers": 1, "exportResults": true, "prioritySupport": true}'::jsonb,
    2,
    true
  ),
  (
    'Team',
    'team',
    'For large organizations',
    249,
    ARRAY['Everything in Pro', 'Team collaboration', 'Advanced permissions', 'Dedicated account manager', 'Custom integrations', 'SLA guarantee'],
    '{"activeTests": -1, "testersPerTest": -1, "aiInsights": true, "customBranding": true, "teamMembers": -1, "exportResults": true, "prioritySupport": true}'::jsonb,
    3,
    true
  )
ON CONFLICT (slug) DO NOTHING;

-- Comment: After running this migration, use the admin panel to sync plans with Stripe
