import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import Stripe from 'stripe'
import { constructWebhookEvent } from '@/lib/stripe/server'

// Initialize Supabase with service role for admin operations
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || ''
)

/**
 * Get plan slug from Stripe price ID by querying the database
 */
async function getPlanSlugFromPriceId(priceId: string): Promise<string> {
  const { data: plan } = await supabaseAdmin
    .from('subscription_plans')
    .select('slug')
    .eq('stripe_price_id', priceId)
    .single()

  return plan?.slug || 'free'
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const signature = request.headers.get('stripe-signature')

    if (!signature) {
      return NextResponse.json({ error: 'No signature' }, { status: 400 })
    }

    let event: Stripe.Event

    try {
      event = constructWebhookEvent(body, signature)
    } catch (err) {
      console.error('Webhook signature verification failed:', err)
      return NextResponse.json(
        { error: 'Webhook signature verification failed' },
        { status: 400 }
      )
    }

    // Handle different event types
    switch (event.type) {
      // Subscription Events
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        await handleCheckoutSessionCompleted(session)
        break
      }

      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription
        await handleSubscriptionChange(subscription)
        break
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription
        await handleSubscriptionDeleted(subscription)
        break
      }

      case 'invoice.paid': {
        const invoice = event.data.object as Stripe.Invoice
        await handleInvoicePaid(invoice)
        break
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice
        await handleInvoicePaymentFailed(invoice)
        break
      }

      // One-time payment events
      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent
        await handlePaymentIntentSucceeded(paymentIntent)
        break
      }

      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent
        console.error('Payment failed:', paymentIntent.id)
        break
      }

      default:
        console.log(`Unhandled event type: ${event.type}`)
    }

    return NextResponse.json({ received: true })
  } catch (error: unknown) {
    console.error('Webhook error:', error)
    const message = error instanceof Error ? error.message : 'Webhook handler failed'
    return NextResponse.json(
      { error: message },
      { status: 400 }
    )
  }
}

async function handleCheckoutSessionCompleted(session: Stripe.Checkout.Session) {
  const userId = session.metadata?.user_id
  const type = session.metadata?.type

  if (!userId) {
    console.error('No user_id in checkout session metadata')
    return
  }

  // Handle one-time test payment
  if (type === 'test_payment') {
    const testId = session.metadata?.testId
    if (!testId) return

    // Update test status to active
    const { error: updateError } = await supabaseAdmin
      .from('tests')
      .update({
        status: 'active',
        started_at: new Date().toISOString(),
      })
      .eq('id', testId)

    if (updateError) {
      console.error('Error updating test:', updateError)
      return
    }

    // Record transaction
    await supabaseAdmin.from('transactions').insert({
      user_id: userId,
      transaction_type: 'test_payment',
      amount: (session.amount_total || 0) / 100,
      currency: 'USD',
      status: 'completed',
      test_id: testId,
      stripe_payment_intent_id: session.payment_intent as string,
      description: `Payment for test: ${testId}`,
    })
  }

  // For subscription checkouts, the subscription events will handle the update
}

async function handleSubscriptionChange(subscription: Stripe.Subscription) {
  const userId = subscription.metadata?.user_id
  
  if (!userId) {
    // Try to find user by customer ID
    const customerId = subscription.customer as string
    const { data: profile } = await supabaseAdmin
      .from('profiles')
      .select('id')
      .eq('stripe_customer_id', customerId)
      .single()
    
    if (!profile) {
      console.error('Could not find user for subscription:', subscription.id)
      return
    }
    
    await updateUserSubscription(profile.id, subscription)
  } else {
    await updateUserSubscription(userId, subscription)
  }
}

async function updateUserSubscription(userId: string, subscription: Stripe.Subscription) {
  // Get the price ID from the subscription
  const priceId = subscription.items.data[0]?.price.id
  
  // Look up the plan slug from the database using the price ID
  const planSlug = await getPlanSlugFromPriceId(priceId)

  // Determine subscription status
  let subscriptionStatus: 'active' | 'cancelled' | 'expired' = 'active'
  if (subscription.status === 'canceled' || subscription.cancel_at_period_end) {
    subscriptionStatus = 'cancelled'
  } else if (subscription.status === 'past_due' || subscription.status === 'unpaid') {
    subscriptionStatus = 'expired'
  }

  // Access current_period_end safely
  const currentPeriodEnd = (subscription as any).current_period_end as number | undefined

  // Update user profile
  const { error } = await supabaseAdmin
    .from('profiles')
    .update({
      subscription_tier: planSlug,
      subscription_status: subscriptionStatus,
      subscription_expires_at: currentPeriodEnd
        ? new Date(currentPeriodEnd * 1000).toISOString()
        : null,
      stripe_subscription_id: subscription.id,
    })
    .eq('id', userId)

  if (error) {
    console.error('Error updating user subscription:', error)
  }
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  const customerId = subscription.customer as string

  // Find user by customer ID
  const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('id')
    .eq('stripe_customer_id', customerId)
    .single()

  if (!profile) {
    console.error('Could not find user for deleted subscription:', subscription.id)
    return
  }

  // Downgrade to free tier
  const { error } = await supabaseAdmin
    .from('profiles')
    .update({
      subscription_tier: 'free',
      subscription_status: 'cancelled',
      subscription_expires_at: null,
      stripe_subscription_id: null,
    })
    .eq('id', profile.id)

  if (error) {
    console.error('Error downgrading user subscription:', error)
  }

  // Record transaction
  await supabaseAdmin.from('transactions').insert({
    user_id: profile.id,
    transaction_type: 'subscription',
    amount: 0,
    currency: 'USD',
    status: 'completed',
    description: 'Subscription cancelled',
    metadata: { subscription_id: subscription.id },
  })
}

async function handleInvoicePaid(invoice: Stripe.Invoice) {
  const subscriptionId = (invoice as any).subscription as string | undefined
  if (!subscriptionId) return

  const customerId = invoice.customer as string

  // Find user by customer ID
  const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('id')
    .eq('stripe_customer_id', customerId)
    .single()

  if (!profile) {
    console.error('Could not find user for invoice:', invoice.id)
    return
  }

  // Record subscription payment transaction
  await supabaseAdmin.from('transactions').insert({
    user_id: profile.id,
    transaction_type: 'subscription',
    amount: ((invoice as any).amount_paid || 0) / 100,
    currency: 'USD',
    status: 'completed',
    stripe_payment_intent_id: (invoice as any).payment_intent as string,
    description: `Subscription payment - ${(invoice as any).lines?.data?.[0]?.description || 'Monthly'}`,
    metadata: {
      invoice_id: invoice.id,
      subscription_id: subscriptionId,
    },
  })
}

async function handleInvoicePaymentFailed(invoice: Stripe.Invoice) {
  const subscriptionId = (invoice as any).subscription as string | undefined
  if (!subscriptionId) return

  const customerId = invoice.customer as string

  // Find user by customer ID
  const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('id')
    .eq('stripe_customer_id', customerId)
    .single()

  if (!profile) {
    console.error('Could not find user for failed invoice:', invoice.id)
    return
  }

  // Update subscription status
  await supabaseAdmin
    .from('profiles')
    .update({
      subscription_status: 'expired',
    })
    .eq('id', profile.id)

  // Record failed transaction
  await supabaseAdmin.from('transactions').insert({
    user_id: profile.id,
    transaction_type: 'subscription',
    amount: ((invoice as any).amount_due || 0) / 100,
    currency: 'USD',
    status: 'failed',
    description: 'Subscription payment failed',
    metadata: {
      invoice_id: invoice.id,
      subscription_id: subscriptionId,
    },
  })
}

async function handlePaymentIntentSucceeded(paymentIntent: Stripe.PaymentIntent) {
  // This handles successful one-time payments that weren't part of checkout
  // Most logic is handled in checkout.session.completed
  console.log('Payment succeeded:', paymentIntent.id)
}
