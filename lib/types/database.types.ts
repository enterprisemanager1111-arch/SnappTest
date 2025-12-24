// ============================================
// ENUMS & TYPES
// ============================================

export type UserRole = 'founder' | 'tester' | 'admin'

export type SubscriptionTier = 'free' | 'starter' | 'pro' | 'team'
export type SubscriptionStatus = 'active' | 'cancelled' | 'expired'

export type TestType = 'basic_survey' | 'video_insights' | 'deep_dive'
export type TestStatus = 'draft' | 'active' | 'collecting' | 'completed' | 'cancelled'

export type ResponseStatus = 'in_progress' | 'submitted' | 'revision_requested' | 'approved' | 'rejected' | 'completed'
export type PayoutStatus = 'pending' | 'processing' | 'paid' | 'failed'

export type ProposalStatus = 'pending' | 'accepted' | 'rejected'
export type OfferStatus = 'pending' | 'accepted' | 'declined' | 'expired'

export type TransactionType = 
  | 'test_payment' 
  | 'tester_payout' 
  | 'subscription' 
  | 'credit_purchase' 
  | 'refund'

export type TransactionStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'refunded'

export type AgeRange = '18-24' | '25-34' | '35-44' | '45-54' | '55+'
export type DeviceType = 'ios' | 'android' | 'desktop' | 'tablet'
export type PayoutMethod = 'stripe' | 'paypal' | 'cashapp' | 'venmo'

export type AssetType = 'url' | 'screenshot' | 'figma' | 'video' | 'document'
export type QuestionType = 'text' | 'rating' | 'multiple_choice' | 'yes_no'

// ============================================
// DATABASE TABLES
// ============================================

export interface Profile {
  id: string
  email: string
  full_name: string
  role: UserRole
  avatar_url: string | null
  
  // Privacy setting
  is_public: boolean
  
  // Subscription info (for founders)
  subscription_tier: SubscriptionTier | null
  subscription_status: SubscriptionStatus | null
  subscription_expires_at: string | null
  
  // Stripe integration
  stripe_customer_id: string | null
  stripe_subscription_id: string | null
  
  created_at: string
  updated_at: string
}

export interface TesterProfile {
  id: string
  
  // Demographics
  age_range: AgeRange | null
  gender: string | null
  location_country: string | null
  location_city: string | null
  
  // Device info
  primary_device: DeviceType | null
  device_models: string[] | null
  
  // Segments
  segments: string[]
  
  // Quality metrics
  quality_score: number
  total_tests_completed: number
  total_tests_approved: number
  total_tests_rejected: number
  average_completion_time: number | null
  
  // Availability
  is_available: boolean
  last_active_at: string
  
  // Privacy setting
  is_public: boolean
  
  // Payout info
  payout_method: PayoutMethod | null
  payout_email: string | null
  total_earnings: number
  
  created_at: string
  updated_at: string
}

export interface Test {
  id: string
  founder_id: string
  
  // Test configuration
  title: string
  description: string | null
  requirements: string | null
  test_type: TestType
  
  // Status
  status: TestStatus
  
  // Target configuration
  num_testers_needed: number
  num_testers_responded: number
  deadline: string | null
  
  // Segmentation filters
  required_segments: string[]
  required_devices: string[]
  required_countries: string[]
  
  // Pricing
  price_per_tester: number
  total_price: number
  
  // Proposal workflow
  proposals_enabled: boolean
  
  // Timestamps
  started_at: string | null
  completed_at: string | null
  created_at: string
  updated_at: string
}

export interface TestAsset {
  id: string
  test_id: string
  
  asset_type: AssetType
  asset_url: string
  asset_name: string | null
  display_order: number
  
  created_at: string
}

export interface TestQuestion {
  id: string
  test_id: string
  
  question_text: string
  question_type: QuestionType
  question_order: number
  
  // For multiple choice questions
  options: { options?: string[] } | null
  
  is_required: boolean
  created_at: string
}

export interface TestResponse {
  id: string
  test_id: string
  tester_id: string
  
  // Status
  status: ResponseStatus
  
  // Completion tracking
  started_at: string
  submitted_at: string | null
  completion_time_seconds: number | null
  
  // Device info
  device_type: string | null
  device_model: string | null
  browser: string | null
  os: string | null
  
  // Quality metrics
  founder_rating: number | null
  founder_feedback: string | null
  
  // Simple test results (for backward compatibility)
  test_results: string | null
  result_files: any[] | null
  
  // Payment
  payout_amount: number
  payout_status: PayoutStatus
  paid_at: string | null
  
  // Revision tracking
  revision_number: number
  revision_requested_at: string | null
  revision_notes: string | null
  offer_id: string | null
  
  created_at: string
  updated_at: string
}

export interface ResponseAnswer {
  id: string
  response_id: string
  question_id: string
  
  answer_text: string | null
  answer_rating: number | null
  answer_choice: string | null
  
  created_at: string
}

export interface ResponseVideo {
  id: string
  response_id: string
  
  video_url: string
  video_duration_seconds: number | null
  thumbnail_url: string | null
  transcription: string | null
  
  created_at: string
}

export interface ResponseMessage {
  id: string
  response_id: string
  
  sender_id: string
  sender_role: 'founder' | 'tester'
  message_text: string
  
  is_read: boolean
  read_at: string | null
  
  created_at: string
}

// ============================================
// PROPOSAL & OFFER WORKFLOW
// ============================================

export interface TestProposal {
  id: string
  test_id: string
  tester_id: string
  
  // Proposal content
  cover_letter: string
  
  // Status
  status: ProposalStatus
  
  // Founder response
  rejection_reason: string | null
  responded_at: string | null
  
  created_at: string
  updated_at: string
}

export interface TestOffer {
  id: string
  proposal_id: string
  test_id: string
  tester_id: string
  
  // Offer details
  offer_message: string | null
  payout_amount: number
  
  // Status
  status: OfferStatus
  
  // Expiration
  expires_at: string | null
  
  // Response tracking
  responded_at: string | null
  decline_reason: string | null
  
  created_at: string
  updated_at: string
}

export interface FounderReview {
  id: string
  test_id: string
  response_id: string
  tester_id: string
  founder_id: string
  
  // Multi-criteria ratings (1-5)
  rating_clarity: number
  rating_communication: number
  rating_fairness: number
  overall_rating: number
  
  // Written review
  review_text: string | null
  
  created_at: string
}

export interface AISummary {
  id: string
  test_id: string
  
  // AI-generated content
  key_findings: string[]
  friction_points: string[]
  suggestions: string[]
  sentiment_score: number | null
  priority_actions: Record<string, any> | null
  
  // Full summary
  summary_text: string | null
  
  // Generation metadata
  ai_model: string | null
  generated_at: string
  tokens_used: number | null
  
  created_at: string
}

export interface Transaction {
  id: string
  user_id: string
  transaction_type: TransactionType
  
  // Amounts
  amount: number
  currency: string
  
  // Status
  status: TransactionStatus
  
  // References
  test_id: string | null
  response_id: string | null
  
  // Payment provider info
  stripe_payment_intent_id: string | null
  stripe_transfer_id: string | null
  paypal_transaction_id: string | null
  
  // Metadata
  description: string | null
  metadata: Record<string, any> | null
  
  created_at: string
  updated_at: string
}

export interface CreditBalance {
  id: string
  founder_id: string
  
  balance: number
  lifetime_purchased: number
  lifetime_spent: number
  
  updated_at: string
}

// ============================================
// DATABASE TYPE
// ============================================

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile
        Insert: Omit<Profile, 'created_at' | 'updated_at'>
        Update: Partial<Omit<Profile, 'id' | 'created_at' | 'updated_at'>>
      }
      tester_profiles: {
        Row: TesterProfile
        Insert: Omit<TesterProfile, 'quality_score' | 'total_tests_completed' | 'total_tests_approved' | 'total_tests_rejected' | 'total_earnings' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<TesterProfile, 'id' | 'created_at' | 'updated_at'>>
      }
      tests: {
        Row: Test
        Insert: Omit<Test, 'id' | 'num_testers_responded' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Test, 'id' | 'founder_id' | 'created_at' | 'updated_at'>>
      }
      test_assets: {
        Row: TestAsset
        Insert: Omit<TestAsset, 'id' | 'created_at'>
        Update: Partial<Omit<TestAsset, 'id' | 'test_id' | 'created_at'>>
      }
      test_questions: {
        Row: TestQuestion
        Insert: Omit<TestQuestion, 'id' | 'created_at'>
        Update: Partial<Omit<TestQuestion, 'id' | 'test_id' | 'created_at'>>
      }
      test_responses: {
        Row: TestResponse
        Insert: Omit<TestResponse, 'id' | 'started_at' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<TestResponse, 'id' | 'test_id' | 'tester_id' | 'created_at' | 'updated_at'>>
      }
      response_answers: {
        Row: ResponseAnswer
        Insert: Omit<ResponseAnswer, 'id' | 'created_at'>
        Update: Partial<Omit<ResponseAnswer, 'id' | 'response_id' | 'question_id' | 'created_at'>>
      }
      response_videos: {
        Row: ResponseVideo
        Insert: Omit<ResponseVideo, 'id' | 'created_at'>
        Update: Partial<Omit<ResponseVideo, 'id' | 'response_id' | 'created_at'>>
      }
      response_messages: {
        Row: ResponseMessage
        Insert: Omit<ResponseMessage, 'id' | 'is_read' | 'read_at' | 'created_at'>
        Update: Partial<Omit<ResponseMessage, 'id' | 'response_id' | 'sender_id' | 'sender_role' | 'created_at'>>
      }
      ai_summaries: {
        Row: AISummary
        Insert: Omit<AISummary, 'id' | 'created_at'>
        Update: Partial<Omit<AISummary, 'id' | 'test_id' | 'created_at'>>
      }
      transactions: {
        Row: Transaction
        Insert: Omit<Transaction, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Transaction, 'id' | 'created_at' | 'updated_at'>>
      }
      credit_balances: {
        Row: CreditBalance
        Insert: Omit<CreditBalance, 'id' | 'updated_at'>
        Update: Partial<Omit<CreditBalance, 'id' | 'founder_id' | 'updated_at'>>
      }
      test_proposals: {
        Row: TestProposal
        Insert: Omit<TestProposal, 'id' | 'status' | 'rejection_reason' | 'responded_at' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<TestProposal, 'id' | 'test_id' | 'tester_id' | 'created_at' | 'updated_at'>>
      }
      test_offers: {
        Row: TestOffer
        Insert: Omit<TestOffer, 'id' | 'status' | 'responded_at' | 'decline_reason' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<TestOffer, 'id' | 'proposal_id' | 'test_id' | 'tester_id' | 'created_at' | 'updated_at'>>
      }
      founder_reviews: {
        Row: FounderReview
        Insert: Omit<FounderReview, 'id' | 'created_at'>
        Update: Partial<Omit<FounderReview, 'id' | 'test_id' | 'response_id' | 'tester_id' | 'founder_id' | 'created_at'>>
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}

// ============================================
// HELPER TYPES FOR COMMON USE CASES
// ============================================

// Test with related data
export interface TestWithDetails extends Test {
  founder?: Profile
  assets?: TestAsset[]
  questions?: TestQuestion[]
  responses?: TestResponse[]
  ai_summary?: AISummary
  proposals?: TestProposal[]
  offers?: TestOffer[]
  test_questions?: TestQuestion[]
  test_assets?: TestAsset[]
  test_responses?: ResponseWithDetails[]
  test_proposals?: ProposalWithDetails[]
  test_offers?: OfferWithDetails[]
}

// Response with related data
export interface ResponseWithDetails extends TestResponse {
  tester?: TesterProfile & { profiles?: Profile }
  answers?: ResponseAnswer[]
  videos?: ResponseVideo[]
  messages?: ResponseMessage[]
  response_messages?: ResponseMessage[]
  response_answers?: ResponseAnswer[]
  test?: Test
  founder_review?: FounderReview
}

// Proposal with related data
export interface ProposalWithDetails extends TestProposal {
  tester?: TesterProfile & { profiles?: Profile }
  test?: Test
  offer?: TestOffer
}

// Offer with related data
export interface OfferWithDetails extends TestOffer {
  tester?: TesterProfile & { profiles?: Profile }
  test?: Test
  proposal?: TestProposal
  response?: TestResponse
}

// Tester with profile
export interface TesterWithProfile extends TesterProfile {
  profile?: Profile
}

// Transaction with user info
export interface TransactionWithUser extends Transaction {
  user?: Profile
}

// ============================================
// LEGACY TYPE ALIASES (for backward compatibility)
// ============================================

export type Project = Test
export type TestSubmission = TestResponse

