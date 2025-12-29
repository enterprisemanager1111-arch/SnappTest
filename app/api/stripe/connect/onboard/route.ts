import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { stripe } from '@/lib/stripe/server'

// Initialize Supabase with service role for admin operations
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || ''
)

/**
 * Creates a Stripe Connect account for a tester and returns an onboarding link
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId } = body

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }

    // Get user profile
    const { data: profile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('email, full_name, role')
      .eq('id', userId)
      .single()

    if (profileError || !profile) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    if (profile.role !== 'tester') {
      return NextResponse.json(
        { error: 'Only testers can create Connect accounts' },
        { status: 403 }
      )
    }

    // Check if tester already has a Connect account
    const { data: testerProfile } = await supabaseAdmin
      .from('tester_profiles')
      .select('stripe_connect_id, stripe_connect_status')
      .eq('id', userId)
      .single()

    let accountId = testerProfile?.stripe_connect_id

    if (!accountId) {
      // Create a new Stripe Connect Express account
      const account = await stripe.accounts.create({
        type: 'express',
        country: 'US', // Default to US, can be updated during onboarding
        email: profile.email,
        capabilities: {
          transfers: { requested: true },
        },
        business_type: 'individual',
        metadata: {
          supabase_user_id: userId,
        },
      })

      accountId = account.id

      // Save the Connect account ID to the tester profile
      await supabaseAdmin
        .from('tester_profiles')
        .update({
          stripe_connect_id: accountId,
          stripe_connect_status: 'pending',
        })
        .eq('id', userId)
    }

    // Create an account link for onboarding
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
    const accountLink = await stripe.accountLinks.create({
      account: accountId,
      refresh_url: `${appUrl}/tester/onboarding?refresh=true`,
      return_url: `${appUrl}/tester/onboarding?success=true`,
      type: 'account_onboarding',
    })

    return NextResponse.json({
      url: accountLink.url,
      accountId,
    })
  } catch (error: unknown) {
    console.error('Error creating Connect account:', error)
    const message = error instanceof Error ? error.message : 'Internal server error'
    return NextResponse.json(
      { error: message },
      { status: 500 }
    )
  }
}

/**
 * Check the status of a tester's Stripe Connect account
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }

    // Get tester profile with Connect ID
    const { data: testerProfile, error: testerError } = await supabaseAdmin
      .from('tester_profiles')
      .select('stripe_connect_id, stripe_connect_status')
      .eq('id', userId)
      .single()

    if (testerError || !testerProfile) {
      return NextResponse.json({
        connected: false,
        status: null,
        message: 'No Connect account found',
      })
    }

    if (!testerProfile.stripe_connect_id) {
      return NextResponse.json({
        connected: false,
        status: null,
        message: 'Connect account not created yet',
      })
    }

    // Get account details from Stripe
    const account = await stripe.accounts.retrieve(testerProfile.stripe_connect_id)

    // Check if account is fully onboarded
    const isComplete = account.charges_enabled && account.payouts_enabled

    // Update status in database if changed
    const newStatus = isComplete ? 'active' : 'pending'
    if (newStatus !== testerProfile.stripe_connect_status) {
      await supabaseAdmin
        .from('tester_profiles')
        .update({ stripe_connect_status: newStatus })
        .eq('id', userId)
    }

    return NextResponse.json({
      connected: isComplete,
      status: newStatus,
      chargesEnabled: account.charges_enabled,
      payoutsEnabled: account.payouts_enabled,
      accountId: account.id,
    })
  } catch (error: unknown) {
    console.error('Error checking Connect status:', error)
    const message = error instanceof Error ? error.message : 'Internal server error'
    return NextResponse.json(
      { error: message },
      { status: 500 }
    )
  }
}



