// Stripe configuration
// Note: Install stripe package with: pnpm add stripe @stripe/stripe-js

export const STRIPE_CONFIG = {
  publishableKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '',
  secretKey: process.env.STRIPE_SECRET_KEY || '',
  webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
}

// Pricing configuration (matches PRD)
export const TEST_PRICING = {
  quick_pulse: {
    founderPrice: 99, // $99 total
    testerPayout: 3.5, // $3.50 per tester average
    defaultTesters: 5
  },
  video_walkthrough: {
    founderPrice: 249, // $249 total
    testerPayout: 13.5, // $13.50 per tester average
    defaultTesters: 5
  },
  deep_dive: {
    founderPrice: 499, // $499 total
    testerPayout: 50, // $50 per tester
    defaultTesters: 1
  }
} as const

export type TestType = keyof typeof TEST_PRICING

export function calculateTestPricing(testType: TestType, numTesters?: number) {
  const config = TEST_PRICING[testType]
  const testers = numTesters || config.defaultTesters
  
  return {
    founderPrice: config.founderPrice,
    testerPayout: config.testerPayout,
    totalTesterPayout: config.testerPayout * testers,
    platformFee: config.founderPrice - (config.testerPayout * testers),
    numTesters: testers
  }
}
