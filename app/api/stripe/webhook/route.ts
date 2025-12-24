import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import Stripe from 'stripe'
import { constructWebhookEvent, stripe } from '@/lib/stripe/server'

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

/**
 * Map Stripe subscription status to our database status
 */
function mapSubscriptionStatus(
  stripeStatus: Stripe.Subscription.Status,
  cancelAtPeriodEnd: boolean
): 'active' | 'cancelled' | 'expired' {
  if (stripeStatus === 'active' && !cancelAtPeriodEnd) {
    return 'active'
  }
  if (stripeStatus === 'active' && cancelAtPeriodEnd) {
    return 'cancelled' // Will cancel at end of period
  }
  if (stripeStatus === 'canceled') {
    return 'cancelled'
  }
  if (['past_due', 'unpaid', 'incomplete', 'incomplete_expired'].includes(stripeStatus)) {
    return 'expired'
  }
  // For trialing, paused, etc. treat as active
  if (stripeStatus === 'trialing') {
    return 'active'
  }
  return 'expired'
}

/**
 * Map Stripe subscription status to subscriptions table status
 */
function mapDetailedSubscriptionStatus(
  stripeStatus: Stripe.Subscription.Status
): 'active' | 'cancelled' | 'past_due' | 'unpaid' | 'trialing' | 'incomplete' {
  const statusMap: Record<string, 'active' | 'cancelled' | 'past_due' | 'unpaid' | 'trialing' | 'incomplete'> = {
    active: 'active',
    canceled: 'cancelled',
    past_due: 'past_due',
    unpaid: 'unpaid',
    trialing: 'trialing',
    incomplete: 'incomplete',
    incomplete_expired: 'incomplete',
    paused: 'active', // Treat paused as active for our purposes
  }
  return statusMap[stripeStatus] || 'incomplete'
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

    console.log(`Processing webhook event: ${event.type} (${event.id})`)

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

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice
        await handleInvoicePaymentSucceeded(invoice)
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

      // Stripe Connect events
      case 'account.updated': {
        const account = event.data.object as Stripe.Account
        await handleAccountUpdated(account)
        break
      }

      case 'transfer.created': {
        const transfer = event.data.object as Stripe.Transfer
        console.log(`Transfer created: ${transfer.id} - $${transfer.amount / 100} to ${transfer.destination}`)
        break
      }

      case 'transfer.reversed': {
        const transfer = event.data.object as Stripe.Transfer
        await handleTransferFailed(transfer)
        break
      }

      case 'transfer.updated': {
        const transfer = event.data.object as Stripe.Transfer
        // Check if transfer was reversed or had issues
        if (transfer.reversed) {
          await handleTransferFailed(transfer)
        }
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
  const type = session.metadata?.type
  
  // For test payments, also check founderId as fallback for backwards compatibility
  const userId = session.metadata?.user_id || session.metadata?.founderId
  
  // Handle one-time test payment
  if (type === 'test_payment') {
    const testId = session.metadata?.testId
    const founderId = session.metadata?.founderId || session.metadata?.user_id
    
    if (!testId) {
      console.error('No testId in test_payment checkout session metadata')
      return
    }
    
    if (!founderId) {
      console.error('No founderId/user_id in test_payment checkout session metadata')
      return
    }

    console.log(`Processing test payment for test ${testId} by founder ${founderId}`)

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
      user_id: founderId,
      transaction_type: 'test_payment',
      amount: (session.amount_total || 0) / 100,
      currency: 'USD',
      status: 'completed',
      test_id: testId,
      stripe_payment_intent_id: typeof session.payment_intent === 'string' 
        ? session.payment_intent 
        : session.payment_intent?.id || null,
      description: `Payment for test: ${testId}`,
    })

    console.log(`Test payment completed for test ${testId} by founder ${founderId}`)
    return  // Exit after handling test payment
  }

  // For subscription checkouts, require user_id
  if (!userId) {
    console.error('No user_id in checkout session metadata for subscription')
    return
  }

  // For subscription checkouts, directly handle the subscription update
  // This ensures the subscription is recorded even if subscription events fail
  if (session.mode === 'subscription' && session.subscription) {
    const subscriptionId = typeof session.subscription === 'string'
      ? session.subscription
      : session.subscription.id

    const customerId = typeof session.customer === 'string'
      ? session.customer
      : session.customer?.id

    if (!customerId) {
      console.error('No customer ID in checkout session')
      return
    }

    try {
      // Fetch the full subscription from Stripe
      const subscription = await stripe.subscriptions.retrieve(subscriptionId)
      
      // Ensure the subscription has user_id in metadata
      await stripe.subscriptions.update(subscriptionId, {
        metadata: {
          user_id: userId,
        },
      })
      
      console.log(`Processing subscription ${subscriptionId} from checkout session for user ${userId}`)
      
      // Directly update the user subscription (don't rely solely on subscription events)
      await updateUserSubscription(userId, subscription, customerId)
      
      console.log(`Subscription ${subscriptionId} successfully processed for user ${userId}`)
    } catch (error) {
      console.error('Error processing subscription from checkout:', error)
    }
  }
}

async function handleSubscriptionChange(subscription: Stripe.Subscription) {
  const userId = subscription.metadata?.user_id
  const customerId = typeof subscription.customer === 'string'
    ? subscription.customer
    : subscription.customer.id

  console.log(`Processing subscription change: ${subscription.id}, status: ${subscription.status}`)
  console.log(`  User ID from metadata: ${userId || 'not found'}`)
  console.log(`  Customer ID: ${customerId}`)

  let targetUserId = userId

  // If no user_id in metadata, try to find user by customer ID
  if (!targetUserId) {
    console.log(`  Looking up user by stripe_customer_id: ${customerId}`)
    const { data: profile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('id')
      .eq('stripe_customer_id', customerId)
      .single()

    if (profileError) {
      console.error('  Error looking up profile:', profileError)
    }

    if (!profile) {
      console.error('  Could not find user for subscription:', subscription.id)
      return
    }
    targetUserId = profile.id
    console.log(`  Found user by customer ID: ${targetUserId}`)
  }

  await updateUserSubscription(targetUserId, subscription, customerId)
}

async function updateUserSubscription(
  userId: string,
  subscription: Stripe.Subscription,
  customerId: string
) {
  console.log(`Updating subscription for user ${userId}`)
  
  // Get the price ID from the subscription
  const subscriptionItem = subscription.items.data[0]
  const priceId = subscriptionItem?.price.id

  if (!priceId) {
    console.error('No price ID found in subscription:', subscription.id)
    return
  }

  console.log(`  Price ID: ${priceId}`)

  // Look up the plan slug from the database using the price ID
  const planSlug = await getPlanSlugFromPriceId(priceId)
  console.log(`  Plan slug: ${planSlug}`)

  // Map subscription status
  const profileStatus = mapSubscriptionStatus(
    subscription.status,
    subscription.cancel_at_period_end
  )
  const detailedStatus = mapDetailedSubscriptionStatus(subscription.status)
  console.log(`  Status: ${subscription.status} -> profile: ${profileStatus}, detailed: ${detailedStatus}`)

  // Get current period from subscription item (Stripe API structure)
  // In newer Stripe API versions, period is on the subscription item
  const subAny = subscription as unknown as Record<string, unknown>
  const periodEnd = subAny.current_period_end as number | undefined
  const periodStart = subAny.current_period_start as number | undefined

  const currentPeriodEnd = periodEnd
    ? new Date(periodEnd * 1000).toISOString()
    : null

  const currentPeriodStart = periodStart
    ? new Date(periodStart * 1000).toISOString()
    : null

  console.log(`  Period: ${currentPeriodStart} to ${currentPeriodEnd}`)

  // Update user profile with subscription info
  const { error: profileError, data: profileData } = await supabaseAdmin
    .from('profiles')
    .update({
      subscription_tier: planSlug,
      subscription_status: profileStatus,
      subscription_expires_at: currentPeriodEnd,
      stripe_subscription_id: subscription.id,
      stripe_customer_id: customerId,
    })
    .eq('id', userId)
    .select()

  if (profileError) {
    console.error('Error updating user profile:', profileError)
  } else {
    console.log(`  Profile updated successfully:`, profileData)
  }

  // Upsert into subscriptions table for detailed tracking
  const subscriptionData = {
    user_id: userId,
    stripe_subscription_id: subscription.id,
    stripe_customer_id: customerId,
    stripe_price_id: priceId,
    plan: planSlug,
    status: detailedStatus,
    current_period_start: currentPeriodStart,
    current_period_end: currentPeriodEnd,
    cancel_at_period_end: subscription.cancel_at_period_end,
    metadata: {
      stripe_status: subscription.status,
      created: subscription.created,
    },
  }
  
  console.log(`  Upserting subscription record:`, subscriptionData)

  const { error: subscriptionError, data: subscriptionResult } = await supabaseAdmin
    .from('subscriptions')
    .upsert(subscriptionData, {
      onConflict: 'stripe_subscription_id',
    })
    .select()

  if (subscriptionError) {
    console.error('Error upserting subscription record:', subscriptionError)
  } else {
    console.log(`  Subscription record upserted successfully:`, subscriptionResult)
  }

  console.log(`Subscription ${subscription.id} updated for user ${userId}: ${planSlug} (${profileStatus})`)
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  const customerId = typeof subscription.customer === 'string'
    ? subscription.customer
    : subscription.customer.id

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
  const { error: profileError } = await supabaseAdmin
    .from('profiles')
    .update({
      subscription_tier: 'free',
      subscription_status: 'cancelled',
      subscription_expires_at: null,
      stripe_subscription_id: null,
    })
    .eq('id', profile.id)

  if (profileError) {
    console.error('Error downgrading user subscription:', profileError)
  }

  // Update subscriptions table
  const { error: subscriptionError } = await supabaseAdmin
    .from('subscriptions')
    .update({
      status: 'cancelled',
      cancel_at_period_end: false,
    })
    .eq('stripe_subscription_id', subscription.id)

  if (subscriptionError) {
    console.error('Error updating subscription record:', subscriptionError)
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

  console.log(`Subscription ${subscription.id} deleted for user ${profile.id}`)
}

async function handleInvoicePaymentSucceeded(invoice: Stripe.Invoice) {
  // Access invoice properties that may not be in TypeScript types
  const invoiceAny = invoice as unknown as Record<string, unknown>
  
  // Get subscription ID from invoice
  const subscriptionRaw = invoiceAny.subscription
  const subscriptionId = typeof subscriptionRaw === 'string'
    ? subscriptionRaw
    : (subscriptionRaw as { id?: string } | null)?.id

  if (!subscriptionId) {
    console.log('Invoice payment succeeded without subscription:', invoice.id)
    return
  }

  const customerId = typeof invoice.customer === 'string'
    ? invoice.customer
    : invoice.customer?.id

  if (!customerId) {
    console.error('No customer ID in invoice:', invoice.id)
    return
  }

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

  // Fetch the subscription to update period dates
  try {
    const subscription = await stripe.subscriptions.retrieve(subscriptionId)
    const subAny = subscription as unknown as Record<string, unknown>
    
    const periodEnd = subAny.current_period_end as number | undefined
    const periodStart = subAny.current_period_start as number | undefined
    
    const currentPeriodEnd = periodEnd
      ? new Date(periodEnd * 1000).toISOString()
      : null

    const currentPeriodStart = periodStart
      ? new Date(periodStart * 1000).toISOString()
      : null

    // Update profile with new period end
    await supabaseAdmin
      .from('profiles')
      .update({
        subscription_status: 'active',
        subscription_expires_at: currentPeriodEnd,
      })
      .eq('id', profile.id)

    // Update subscriptions table
    await supabaseAdmin
      .from('subscriptions')
      .update({
        status: 'active',
        current_period_start: currentPeriodStart,
        current_period_end: currentPeriodEnd,
      })
      .eq('stripe_subscription_id', subscriptionId)
  } catch (error) {
    console.error('Error fetching subscription for invoice:', error)
  }

  // Record subscription payment transaction
  const amountPaid = invoice.amount_paid || 0
  const invoiceLines = invoice.lines?.data || []
  const lineDescription = invoiceLines[0]?.description || 'Subscription payment'
  
  // Get payment intent from invoice
  const paymentIntentRaw = invoiceAny.payment_intent
  const paymentIntentId = typeof paymentIntentRaw === 'string'
    ? paymentIntentRaw
    : (paymentIntentRaw as { id?: string } | null)?.id || null

  await supabaseAdmin.from('transactions').insert({
    user_id: profile.id,
    transaction_type: 'subscription',
    amount: amountPaid / 100,
    currency: (invoice.currency || 'usd').toUpperCase(),
    status: 'completed',
    stripe_payment_intent_id: paymentIntentId,
    description: lineDescription,
    metadata: {
      invoice_id: invoice.id,
      subscription_id: subscriptionId,
      billing_reason: invoice.billing_reason,
    },
  })

  console.log(`Invoice ${invoice.id} paid for user ${profile.id}`)
}

async function handleInvoicePaymentFailed(invoice: Stripe.Invoice) {
  // Access invoice properties that may not be in TypeScript types
  const invoiceAny = invoice as unknown as Record<string, unknown>
  
  const subscriptionRaw = invoiceAny.subscription
  const subscriptionId = typeof subscriptionRaw === 'string'
    ? subscriptionRaw
    : (subscriptionRaw as { id?: string } | null)?.id

  if (!subscriptionId) {
    console.log('Invoice payment failed without subscription:', invoice.id)
    return
  }

  const customerId = typeof invoice.customer === 'string'
    ? invoice.customer
    : invoice.customer?.id

  if (!customerId) {
    console.error('No customer ID in failed invoice:', invoice.id)
    return
  }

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

  // Update profile subscription status
  await supabaseAdmin
    .from('profiles')
    .update({
      subscription_status: 'expired',
    })
    .eq('id', profile.id)

  // Update subscriptions table
  await supabaseAdmin
    .from('subscriptions')
    .update({
      status: 'past_due',
    })
    .eq('stripe_subscription_id', subscriptionId)

  // Record failed transaction
  await supabaseAdmin.from('transactions').insert({
    user_id: profile.id,
    transaction_type: 'subscription',
    amount: (invoice.amount_due || 0) / 100,
    currency: (invoice.currency || 'usd').toUpperCase(),
    status: 'failed',
    description: 'Subscription payment failed',
    metadata: {
      invoice_id: invoice.id,
      subscription_id: subscriptionId,
    },
  })

  console.log(`Invoice ${invoice.id} payment failed for user ${profile.id}`)
}

async function handlePaymentIntentSucceeded(paymentIntent: Stripe.PaymentIntent) {
  // This handles successful one-time payments that weren't part of checkout
  // Most logic is handled in checkout.session.completed
  console.log('Payment succeeded:', paymentIntent.id)
}

async function handleAccountUpdated(account: Stripe.Account) {
  const userId = account.metadata?.supabase_user_id

  if (!userId) {
    // Try to find user by account ID
    const { data: testerProfile } = await supabaseAdmin
      .from('tester_profiles')
      .select('id')
      .eq('stripe_connect_id', account.id)
      .single()

    if (!testerProfile) {
      console.log(`No user found for Connect account ${account.id}`)
      return
    }

    // Update the account status
    const isComplete = account.charges_enabled && account.payouts_enabled
    await supabaseAdmin
      .from('tester_profiles')
      .update({
        stripe_connect_status: isComplete ? 'active' : 'pending',
      })
      .eq('id', testerProfile.id)

    console.log(`Connect account ${account.id} updated for user ${testerProfile.id}: ${isComplete ? 'active' : 'pending'}`)
    return
  }

  // Update the account status for the user
  const isComplete = account.charges_enabled && account.payouts_enabled
  await supabaseAdmin
    .from('tester_profiles')
    .update({
      stripe_connect_status: isComplete ? 'active' : 'pending',
    })
    .eq('id', userId)

  console.log(`Connect account ${account.id} updated for user ${userId}: ${isComplete ? 'active' : 'pending'}`)
}

async function handleTransferFailed(transfer: Stripe.Transfer) {
  const responseId = transfer.metadata?.response_id

  if (!responseId) {
    console.log('Transfer failed without response ID:', transfer.id)
    return
  }

  // Update the response payout status to failed
  await supabaseAdmin
    .from('test_responses')
    .update({ payout_status: 'failed' })
    .eq('id', responseId)

  // Update the transaction record
  await supabaseAdmin
    .from('transactions')
    .update({
      status: 'failed',
      metadata: {
        transfer_id: transfer.id,
        failure_reason: 'Transfer failed',
      },
    })
    .eq('stripe_transfer_id', transfer.id)

  console.log(`Transfer ${transfer.id} failed for response ${responseId}`)
}
