// Stripe configuration

export const STRIPE_CONFIG = {
  publishableKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '',
  secretKey: process.env.STRIPE_SECRET_KEY || '',
  webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
}

// Subscription plan type (can be used on client side)
export type SubscriptionPlan = 'free' | 'starter' | 'pro' | 'team'

// Simple 3-Tier Pricing Structure
export const TEST_PRICING = {
  // Tier 1: Basic Survey - Simple questionnaire format
  basic_survey: {
    name: 'Basic Survey',
    description: 'Quick questionnaire responses',
    founderPrice: 49, // $49 total
    testerPayout: 1.5, // $1.50 per tester
    defaultTesters: 10,
    maxQuestions: 10,
    features: [
      'Text-based responses',
      '10 testers included',
      'Basic analytics dashboard',
      '48-hour delivery'
    ]
  },
  
  // Tier 2: Video Insights - Screen recording with AI analysis
  video_insights: {
    name: 'Video Insights',
    description: 'Video walkthroughs with AI-powered analysis',
    founderPrice: 149, // $149 total
    testerPayout: 4, // $4 per tester
    defaultTesters: 10,
    maxQuestions: 15,
    features: [
      'Screen + audio recording',
      '10 testers included',
      'AI-powered insights',
      'Sentiment analysis',
      'Friction point detection',
      '24-hour delivery'
    ]
  },
  
  // Tier 3: Deep Dive - Premium testing with advanced analytics
  deep_dive: {
    name: 'Deep Dive',
    description: 'Comprehensive testing with expert analysis',
    founderPrice: 299, // $299 total
    testerPayout: 6, // $6 per tester
    defaultTesters: 20,
    maxQuestions: 25,
    features: [
      'Everything in Video Insights',
      '20 testers included',
      'Advanced analytics & heatmaps',
      'Demographic filtering',
      'Priority matching',
      'Expert tester pool',
      '12-hour express delivery'
    ]
  }
} as const

export type TestType = keyof typeof TEST_PRICING

// Add-on pricing (per test)
export const ADD_ONS = {
  extra_testers: {
    name: 'Additional Testers',
    pricePerTester: {
      basic_survey: 4, // $4 per extra tester (includes $1.50 payout + platform fee)
      video_insights: 12, // $12 per extra tester
      deep_dive: 12 // $12 per extra tester
    }
  },
  rush_delivery: {
    name: 'Rush Delivery (6 hours)',
    price: 50
  },
  demographic_filter: {
    name: 'Specific Demographics',
    price: 25
  },
  expert_testers: {
    name: 'Expert Testers Only (4.5+ rating)',
    price: 40
  }
} as const

// Helper function to calculate test pricing
export function calculateTestPricing(testType: TestType, numTesters?: number) {
  const config = TEST_PRICING[testType]
  const testers = numTesters || config.defaultTesters
  
  // Calculate base price
  let founderPrice = config.founderPrice
  
  // Add cost for extra testers beyond default
  if (testers > config.defaultTesters) {
    const extraTesters = testers - config.defaultTesters
    const addonRate = ADD_ONS.extra_testers.pricePerTester[testType]
    founderPrice += extraTesters * addonRate
  }
  
  const totalTesterPayout = config.testerPayout * testers
  const platformFee = founderPrice - totalTesterPayout
  
  return {
    founderPrice,
    testerPayout: config.testerPayout,
    totalTesterPayout,
    platformFee,
    numTesters: testers,
    pricePerTester: config.testerPayout
  }
}

// Helper to calculate price with add-ons
export function calculateTotalWithAddons(
  testType: TestType,
  numTesters: number,
  addOns: {
    rushDelivery?: boolean
    demographicFilter?: boolean
    expertTesters?: boolean
  } = {}
) {
  const basePrice = calculateTestPricing(testType, numTesters)
  let total = basePrice.founderPrice
  
  if (addOns.rushDelivery) total += ADD_ONS.rush_delivery.price
  if (addOns.demographicFilter) total += ADD_ONS.demographic_filter.price
  if (addOns.expertTesters) total += ADD_ONS.expert_testers.price
  
  return {
    ...basePrice,
    addOnCosts: {
      rushDelivery: addOns.rushDelivery ? ADD_ONS.rush_delivery.price : 0,
      demographicFilter: addOns.demographicFilter ? ADD_ONS.demographic_filter.price : 0,
      expertTesters: addOns.expertTesters ? ADD_ONS.expert_testers.price : 0
    },
    finalPrice: total
  }
}
