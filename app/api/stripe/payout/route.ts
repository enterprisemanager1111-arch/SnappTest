import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { stripe } from '@/lib/stripe/server'

// Initialize Supabase with service role for admin operations
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || ''
)

/**
 * Process a payout to a tester for an approved test response
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { responseId, founderId } = body

    if (!responseId) {
      return NextResponse.json(
        { error: 'Response ID is required' },
        { status: 400 }
      )
    }

    // Get the test response
    const { data: response, error: responseError } = await supabaseAdmin
      .from('test_responses')
      .select(`
        *,
        tests:test_id(founder_id, title)
      `)
      .eq('id', responseId)
      .single()

    if (responseError || !response) {
      return NextResponse.json(
        { error: 'Response not found' },
        { status: 404 }
      )
    }

    // Verify the founder owns this test
    if (founderId && response.tests?.founder_id !== founderId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      )
    }

    // Check if response is approved
    if (response.status !== 'approved') {
      return NextResponse.json(
        { error: 'Response must be approved before payout' },
        { status: 400 }
      )
    }

    // Check if already paid
    if (response.payout_status === 'paid') {
      return NextResponse.json(
        { error: 'This response has already been paid' },
        { status: 400 }
      )
    }

    // Get tester's Stripe Connect account
    const { data: testerProfile, error: testerError } = await supabaseAdmin
      .from('tester_profiles')
      .select('stripe_connect_id, stripe_connect_status, payout_method, payout_email')
      .eq('id', response.tester_id)
      .single()

    if (testerError || !testerProfile) {
      return NextResponse.json(
        { error: 'Tester profile not found' },
        { status: 404 }
      )
    }

    // Check if tester has a connected Stripe account
    if (!testerProfile.stripe_connect_id || testerProfile.stripe_connect_status !== 'active') {
      // Mark as pending for manual payout or alternative method
      await supabaseAdmin
        .from('test_responses')
        .update({ payout_status: 'pending' })
        .eq('id', responseId)

      return NextResponse.json({
        success: false,
        message: 'Tester does not have an active Stripe Connect account. Marked for manual payout.',
        payoutStatus: 'pending',
      })
    }

    // Calculate payout amount (in cents)
    const payoutAmountCents = Math.round(response.payout_amount * 100)

    // Update status to processing
    await supabaseAdmin
      .from('test_responses')
      .update({ payout_status: 'processing' })
      .eq('id', responseId)

    try {
      // Create a transfer to the tester's Connect account
      const transfer = await stripe.transfers.create({
        amount: payoutAmountCents,
        currency: 'usd',
        destination: testerProfile.stripe_connect_id,
        metadata: {
          response_id: responseId,
          test_id: response.test_id,
          tester_id: response.tester_id,
        },
        description: `Payout for test: ${response.tests?.title || response.test_id}`,
      })

      // Update response with payment info
      await supabaseAdmin
        .from('test_responses')
        .update({
          payout_status: 'paid',
          paid_at: new Date().toISOString(),
        })
        .eq('id', responseId)

      // Update tester's total earnings
      // Try RPC first, then fallback to manual update
      const rpcResult = await supabaseAdmin.rpc('increment_tester_earnings', {
        p_tester_id: response.tester_id,
        p_amount: response.payout_amount,
      })

      if (rpcResult.error) {
        // Fallback: fetch and update manually if RPC doesn't exist
        const { data: testerData } = await supabaseAdmin
          .from('tester_profiles')
          .select('total_earnings')
          .eq('id', response.tester_id)
          .single()
        
        if (testerData) {
          await supabaseAdmin
            .from('tester_profiles')
            .update({ total_earnings: (testerData.total_earnings || 0) + response.payout_amount })
            .eq('id', response.tester_id)
        }
      }

      // Record the transaction
      await supabaseAdmin.from('transactions').insert({
        user_id: response.tester_id,
        transaction_type: 'tester_payout',
        amount: response.payout_amount,
        currency: 'USD',
        status: 'completed',
        test_id: response.test_id,
        response_id: responseId,
        stripe_transfer_id: transfer.id,
        description: `Payout for test: ${response.tests?.title || 'Test'}`,
      })

      return NextResponse.json({
        success: true,
        transferId: transfer.id,
        amount: response.payout_amount,
        payoutStatus: 'paid',
      })
    } catch (stripeError: unknown) {
      // If transfer fails, revert to pending
      await supabaseAdmin
        .from('test_responses')
        .update({ payout_status: 'failed' })
        .eq('id', responseId)

      // Record failed transaction
      await supabaseAdmin.from('transactions').insert({
        user_id: response.tester_id,
        transaction_type: 'tester_payout',
        amount: response.payout_amount,
        currency: 'USD',
        status: 'failed',
        test_id: response.test_id,
        response_id: responseId,
        description: `Failed payout for test: ${response.tests?.title || 'Test'}`,
        metadata: {
          error: stripeError instanceof Error ? stripeError.message : 'Transfer failed',
        },
      })

      throw stripeError
    }
  } catch (error: unknown) {
    console.error('Error processing payout:', error)
    const message = error instanceof Error ? error.message : 'Internal server error'
    return NextResponse.json(
      { error: message },
      { status: 500 }
    )
  }
}

/**
 * Get payout status for a response
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const responseId = searchParams.get('responseId')

    if (!responseId) {
      return NextResponse.json(
        { error: 'Response ID is required' },
        { status: 400 }
      )
    }

    const { data: response, error } = await supabaseAdmin
      .from('test_responses')
      .select('payout_amount, payout_status, paid_at')
      .eq('id', responseId)
      .single()

    if (error || !response) {
      return NextResponse.json(
        { error: 'Response not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(response)
  } catch (error: unknown) {
    console.error('Error getting payout status:', error)
    const message = error instanceof Error ? error.message : 'Internal server error'
    return NextResponse.json(
      { error: message },
      { status: 500 }
    )
  }
}

