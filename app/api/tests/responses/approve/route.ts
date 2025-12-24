import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { stripe } from '@/lib/stripe/server'

// Initialize Supabase with service role for admin operations
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || ''
)

/**
 * Approve a test response and trigger payout to tester
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { responseId, founderId, rating, feedback } = body

    if (!responseId || !founderId) {
      return NextResponse.json(
        { error: 'Response ID and founder ID are required' },
        { status: 400 }
      )
    }

    // Get the test response with test info
    const { data: response, error: responseError } = await supabaseAdmin
      .from('test_responses')
      .select(`
        *,
        tests:test_id(founder_id, title, num_testers_responded, num_testers_needed, status)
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
    if (response.tests?.founder_id !== founderId) {
      return NextResponse.json(
        { error: 'Unauthorized - you do not own this test' },
        { status: 403 }
      )
    }

    // Check if already approved
    if (response.status === 'approved') {
      return NextResponse.json(
        { error: 'Response is already approved' },
        { status: 400 }
      )
    }

    // Update response status to approved
    const { error: updateError } = await supabaseAdmin
      .from('test_responses')
      .update({
        status: 'approved',
        founder_rating: rating || null,
        founder_feedback: feedback || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', responseId)

    if (updateError) {
      throw updateError
    }

    // Update tester stats - increment approved count
    const { data: testerData, error: testerFetchError } = await supabaseAdmin
      .from('tester_profiles')
      .select('total_tests_approved, total_tests_completed')
      .eq('id', response.tester_id)
      .single()
    
    if (testerData) {
      const newApproved = (testerData.total_tests_approved || 0) + 1
      const newCompleted = (testerData.total_tests_completed || 0) + 1
      
      await supabaseAdmin
        .from('tester_profiles')
        .update({ 
          total_tests_approved: newApproved,
          total_tests_completed: newCompleted 
        })
        .eq('id', response.tester_id)
    }

    // Check if test is complete (all testers responded)
    const test = response.tests
    if (test) {
      const { data: allResponses } = await supabaseAdmin
        .from('test_responses')
        .select('status')
        .eq('test_id', response.test_id)
        .eq('status', 'approved')

      const approvedCount = allResponses?.length || 0
      
      // Update test status if all testers have approved responses
      if (approvedCount >= test.num_testers_needed) {
        await supabaseAdmin
          .from('tests')
          .update({
            status: 'completed',
            completed_at: new Date().toISOString(),
          })
          .eq('id', response.test_id)
      }
    }

    // Process payout to tester
    let payoutResult = null
    try {
      // Get tester's Stripe Connect account
      const { data: testerProfile } = await supabaseAdmin
        .from('tester_profiles')
        .select('stripe_connect_id, stripe_connect_status')
        .eq('id', response.tester_id)
        .single()

      if (testerProfile?.stripe_connect_id && testerProfile.stripe_connect_status === 'active') {
        // Process immediate payout via Stripe Transfer
        const payoutAmountCents = Math.round(response.payout_amount * 100)

        const transfer = await stripe.transfers.create({
          amount: payoutAmountCents,
          currency: 'usd',
          destination: testerProfile.stripe_connect_id,
          metadata: {
            response_id: responseId,
            test_id: response.test_id,
            tester_id: response.tester_id,
          },
          description: `Payout for test: ${test?.title || response.test_id}`,
        })

        // Update response with payment info
        await supabaseAdmin
          .from('test_responses')
          .update({
            payout_status: 'paid',
            paid_at: new Date().toISOString(),
          })
          .eq('id', responseId)

        // Update tester earnings
        const rpcResult = await supabaseAdmin.rpc('increment_tester_earnings', {
          p_tester_id: response.tester_id,
          p_amount: response.payout_amount,
        })
        
        if (rpcResult.error) {
          const { data: earningsData } = await supabaseAdmin
            .from('tester_profiles')
            .select('total_earnings')
            .eq('id', response.tester_id)
            .single()
          
          if (earningsData) {
            await supabaseAdmin
              .from('tester_profiles')
              .update({ total_earnings: (earningsData.total_earnings || 0) + response.payout_amount })
              .eq('id', response.tester_id)
          }
        }

        // Record successful transaction
        await supabaseAdmin.from('transactions').insert({
          user_id: response.tester_id,
          transaction_type: 'tester_payout',
          amount: response.payout_amount,
          currency: 'USD',
          status: 'completed',
          test_id: response.test_id,
          response_id: responseId,
          stripe_transfer_id: transfer.id,
          description: `Payout for test: ${test?.title || 'Test'}`,
        })

        payoutResult = {
          success: true,
          transferId: transfer.id,
          amount: response.payout_amount,
          status: 'paid',
        }
      } else {
        // Tester doesn't have active Stripe Connect - mark for manual payout
        await supabaseAdmin
          .from('test_responses')
          .update({ payout_status: 'pending' })
          .eq('id', responseId)

        payoutResult = {
          success: false,
          message: 'Tester does not have active Stripe Connect. Marked for manual payout.',
          status: 'pending',
        }
      }
    } catch (payoutError) {
      console.error('Payout error:', payoutError)
      
      // Mark payout as failed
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
        description: `Failed payout for test: ${test?.title || 'Test'}`,
        metadata: {
          error: payoutError instanceof Error ? payoutError.message : 'Transfer failed',
        },
      })

      payoutResult = {
        success: false,
        error: payoutError instanceof Error ? payoutError.message : 'Payout failed',
        status: 'failed',
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Response approved successfully',
      payout: payoutResult,
    })
  } catch (error: unknown) {
    console.error('Error approving response:', error)
    const message = error instanceof Error ? error.message : 'Internal server error'
    return NextResponse.json(
      { error: message },
      { status: 500 }
    )
  }
}

/**
 * Reject a test response
 */
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const responseId = searchParams.get('responseId')
    const founderId = searchParams.get('founderId')
    const feedback = searchParams.get('feedback')

    if (!responseId || !founderId) {
      return NextResponse.json(
        { error: 'Response ID and founder ID are required' },
        { status: 400 }
      )
    }

    // Get the test response
    const { data: response, error: responseError } = await supabaseAdmin
      .from('test_responses')
      .select(`
        *,
        tests:test_id(founder_id)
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
    if (response.tests?.founder_id !== founderId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      )
    }

    // Update response status to rejected
    const { error: updateError } = await supabaseAdmin
      .from('test_responses')
      .update({
        status: 'rejected',
        founder_feedback: feedback || null,
        payout_status: 'failed', // No payout for rejected responses
        updated_at: new Date().toISOString(),
      })
      .eq('id', responseId)

    if (updateError) {
      throw updateError
    }

    // Update tester stats - increment rejected count
    const { data: rejectTesterData } = await supabaseAdmin
      .from('tester_profiles')
      .select('total_tests_rejected')
      .eq('id', response.tester_id)
      .single()
    
    if (rejectTesterData) {
      await supabaseAdmin
        .from('tester_profiles')
        .update({ total_tests_rejected: (rejectTesterData.total_tests_rejected || 0) + 1 })
        .eq('id', response.tester_id)
    }

    return NextResponse.json({
      success: true,
      message: 'Response rejected',
    })
  } catch (error: unknown) {
    console.error('Error rejecting response:', error)
    const message = error instanceof Error ? error.message : 'Internal server error'
    return NextResponse.json(
      { error: message },
      { status: 500 }
    )
  }
}

