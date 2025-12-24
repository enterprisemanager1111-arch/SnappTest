import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import {
  stripe,
  getOrCreateStripeCustomer,
  createSubscriptionCheckoutSession,
} from '@/lib/stripe/server'

// Initialize Supabase with service role for admin operations
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || ''
)

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { type, testId, amount, planSlug, userId } = body

    // Handle subscription checkout (using planSlug to fetch from database)
    if (type === 'subscription' && planSlug) {
      return await handleSubscriptionCheckout(planSlug, userId, body.email, body.name)
    }

    // Handle one-time test payment (existing functionality)
    if (type === 'test_payment' && testId) {
      return await handleTestPaymentCheckout(testId, amount, userId)
    }

    return NextResponse.json(
      { error: 'Invalid checkout type. Specify "subscription" with planSlug or "test_payment" with testId' },
      { status: 400 }
    )
  } catch (error: unknown) {
    console.error('Error creating checkout session:', error)
    const message = error instanceof Error ? error.message : 'Internal server error'
    return NextResponse.json(
      { error: message },
      { status: 500 }
    )
  }
}

async function handleSubscriptionCheckout(
  planSlug: string,
  userId: string,
  email: string,
  name: string
) {
  // Fetch the plan from the database
  const { data: plan, error: planError } = await supabaseAdmin
    .from('subscription_plans')
    .select('*')
    .eq('slug', planSlug)
    .eq('is_active', true)
    .single()

  if (planError || !plan) {
    return NextResponse.json(
      { error: 'Invalid subscription plan' },
      { status: 400 }
    )
  }

  // Free plan doesn't need checkout
  if (plan.price === 0 || !plan.stripe_price_id) {
    return NextResponse.json(
      { error: 'This plan does not require payment or is not configured for Stripe checkout.' },
      { status: 400 }
    )
  }

  // Get user's existing Stripe customer ID
  const { data: profile, error: profileError } = await supabaseAdmin
    .from('profiles')
    .select('stripe_customer_id, email, full_name')
    .eq('id', userId)
    .single()

  if (profileError) {
    console.error('Error fetching profile:', profileError)
    return NextResponse.json(
      { error: 'User not found' },
      { status: 404 }
    )
  }

  // Use provided email/name or fallback to profile
  const customerEmail = email || profile.email
  const customerName = name || profile.full_name

  // Get or create Stripe customer
  const customerId = await getOrCreateStripeCustomer(
    userId,
    customerEmail,
    customerName,
    profile.stripe_customer_id
  )

  // Update profile with Stripe customer ID if new
  if (customerId !== profile.stripe_customer_id) {
    await supabaseAdmin
      .from('profiles')
      .update({ stripe_customer_id: customerId })
      .eq('id', userId)
  }

  // Create checkout session
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  const session = await createSubscriptionCheckoutSession(
    customerId,
    plan.stripe_price_id,
    `${appUrl}/founder/subscription?success=true&session_id={CHECKOUT_SESSION_ID}`,
    `${appUrl}/founder/subscription?cancelled=true`,
    userId
  )

  return NextResponse.json({
    sessionId: session.id,
    url: session.url,
  })
}

async function handleTestPaymentCheckout(
  testId: string,
  amount: number,
  userId: string
) {
  // Get test details
  const { data: test, error: testError } = await supabaseAdmin
    .from('tests')
    .select('*')
    .eq('id', testId)
    .single()

  if (testError || !test) {
    return NextResponse.json({ error: 'Test not found' }, { status: 404 })
  }

  // Verify user owns this test
  if (test.founder_id !== userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }

  // Get user profile for customer creation
  const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('stripe_customer_id, email, full_name')
    .eq('id', userId)
    .single()

  // Get or create customer
  const customerId = await getOrCreateStripeCustomer(
    userId,
    profile?.email || '',
    profile?.full_name || '',
    profile?.stripe_customer_id
  )

  // Update profile with customer ID
  if (customerId !== profile?.stripe_customer_id) {
    await supabaseAdmin
      .from('profiles')
      .update({ stripe_customer_id: customerId })
      .eq('id', userId)
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

  // Create Stripe checkout session for one-time payment
  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    payment_method_types: ['card'],
    line_items: [
      {
        price_data: {
          currency: 'usd',
          product_data: {
            name: test.title,
            description: `${test.test_type} test with ${test.num_testers_needed} testers`,
          },
          unit_amount: Math.round(amount * 100), // Convert to cents
        },
        quantity: 1,
      },
    ],
    mode: 'payment',
    success_url: `${appUrl}/founder/tests/${testId}?payment=success`,
    cancel_url: `${appUrl}/founder/tests/create?payment=cancelled`,
    metadata: {
      testId,
      founderId: userId,
      user_id: userId, // Required by webhook handler
      type: 'test_payment',
    },
  })

  return NextResponse.json({ 
    sessionId: session.id,
    url: session.url,
  })
}
