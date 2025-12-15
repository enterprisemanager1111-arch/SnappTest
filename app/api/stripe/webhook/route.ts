import { NextRequest, NextResponse } from 'next/server'
// import Stripe from 'stripe'
// import { createClient } from '@supabase/supabase-js'

// Note: Uncomment when Stripe is installed
// const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
//   apiVersion: '2024-12-18.acacia',
// })

// const supabase = createClient(
//   process.env.NEXT_PUBLIC_SUPABASE_URL || '',
//   process.env.SUPABASE_SERVICE_ROLE_KEY || ''
// )

export async function POST(request: NextRequest) {
  try {
    // TODO: Install Stripe and uncomment
    return NextResponse.json(
      { error: 'Stripe webhook not configured' },
      { status: 501 }
    )

    // const body = await request.text()
    // const signature = request.headers.get('stripe-signature')

    // if (!signature) {
    //   return NextResponse.json({ error: 'No signature' }, { status: 400 })
    // }

    // // Verify webhook signature
    // const event = stripe.webhooks.constructEvent(
    //   body,
    //   signature,
    //   process.env.STRIPE_WEBHOOK_SECRET || ''
    // )

    // // Handle different event types
    // switch (event.type) {
    //   case 'checkout.session.completed': {
    //     const session = event.data.object as Stripe.Checkout.Session
    //     const { testId, founderId } = session.metadata || {}

    //     if (!testId) break

    //     // Update test status to active and record transaction
    //     const { error: updateError } = await supabase
    //       .from('tests')
    //       .update({ 
    //         status: 'active',
    //         started_at: new Date().toISOString()
    //       })
    //       .eq('id', testId)

    //     if (updateError) {
    //       console.error('Error updating test:', updateError)
    //       break
    //     }

    //     // Record transaction
    //     const { error: transactionError } = await supabase
    //       .from('transactions')
    //       .insert({
    //         user_id: founderId,
    //         transaction_type: 'test_payment',
    //         amount: (session.amount_total || 0) / 100,
    //         currency: 'USD',
    //         status: 'completed',
    //         test_id: testId,
    //         stripe_payment_intent_id: session.payment_intent as string,
    //         description: `Payment for test: ${testId}`
    //       })

    //     if (transactionError) {
    //       console.error('Error recording transaction:', transactionError)
    //     }

    //     break
    //   }

    //   case 'payment_intent.payment_failed': {
    //     const paymentIntent = event.data.object as Stripe.PaymentIntent
    //     console.error('Payment failed:', paymentIntent.id)
    //     // TODO: Notify user of payment failure
    //     break
    //   }

    //   default:
    //     console.log(`Unhandled event type: ${event.type}`)
    // }

    // return NextResponse.json({ received: true })
  } catch (error: any) {
    console.error('Webhook error:', error)
    return NextResponse.json(
      { error: error.message || 'Webhook handler failed' },
      { status: 400 }
    )
  }
}
