import Stripe from 'stripe'

// Initialize Stripe with the secret key
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-12-15.clover',
  typescript: true,
})

// ============================================
// SUBSCRIPTION PLANS
// ============================================
// NOTE: Subscription plans are now managed in the database (subscription_plans table)
// and synced with Stripe via the admin panel. The hardcoded config below is kept
// for backward compatibility but should not be used for new features.
// Use the /api/subscription-plans endpoint or query the database directly.

/**
 * @deprecated Use database subscription_plans table instead.
 * This is kept for backward compatibility only.
 */
export const SUBSCRIPTION_PLANS = {
  free: {
    name: 'Free',
    description: 'Get started with basic features',
    price: 0,
    priceId: null,
    features: ['1 active test', '5 testers per test', 'Basic analytics', 'Email support'],
    limits: { activeTests: 1, testersPerTest: 5 },
  },
  starter: {
    name: 'Starter',
    description: 'Perfect for small teams',
    price: 29,
    priceId: process.env.STRIPE_STARTER_PRICE_ID || null,
    features: ['5 active tests', '10 testers per test', 'Advanced analytics', 'Priority support', 'Export results'],
    limits: { activeTests: 5, testersPerTest: 10 },
  },
  pro: {
    name: 'Pro',
    description: 'For growing businesses',
    price: 99,
    priceId: process.env.STRIPE_PRO_PRICE_ID || null,
    features: ['Unlimited tests', 'Unlimited testers', 'AI-powered insights', 'Priority support', 'Export results', 'Custom branding'],
    limits: { activeTests: -1, testersPerTest: -1 },
  },
  team: {
    name: 'Team',
    description: 'For large organizations',
    price: 249,
    priceId: process.env.STRIPE_TEAM_PRICE_ID || null,
    features: ['Everything in Pro', 'Team collaboration', 'Advanced permissions', 'Dedicated account manager', 'Custom integrations', 'SLA guarantee'],
    limits: { activeTests: -1, testersPerTest: -1 },
  },
} as const

export type SubscriptionPlan = keyof typeof SUBSCRIPTION_PLANS

/**
 * Create or retrieve a Stripe customer for a user
 */
export async function getOrCreateStripeCustomer(
  userId: string,
  email: string,
  name: string,
  existingCustomerId?: string | null
): Promise<string> {
  // If customer already exists, return it
  if (existingCustomerId) {
    try {
      const customer = await stripe.customers.retrieve(existingCustomerId)
      if (!customer.deleted) {
        return existingCustomerId
      }
    } catch {
      // Customer doesn't exist, create a new one
    }
  }

  // Create a new customer
  const customer = await stripe.customers.create({
    email,
    name,
    metadata: {
      supabase_user_id: userId,
    },
  })

  return customer.id
}

/**
 * Create a checkout session for subscription
 */
export async function createSubscriptionCheckoutSession(
  customerId: string,
  priceId: string,
  successUrl: string,
  cancelUrl: string,
  userId: string
): Promise<Stripe.Checkout.Session> {
  return await stripe.checkout.sessions.create({
    customer: customerId,
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    success_url: successUrl,
    cancel_url: cancelUrl,
    metadata: {
      user_id: userId,
    },
    subscription_data: {
      metadata: {
        user_id: userId,
      },
    },
  })
}

/**
 * Create a billing portal session for managing subscription
 */
export async function createBillingPortalSession(
  customerId: string,
  returnUrl: string
): Promise<Stripe.BillingPortal.Session> {
  return await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: returnUrl,
  })
}

/**
 * Cancel a subscription
 */
export async function cancelSubscription(
  subscriptionId: string,
  immediately: boolean = false
): Promise<Stripe.Subscription> {
  if (immediately) {
    return await stripe.subscriptions.cancel(subscriptionId)
  }
  
  // Cancel at period end
  return await stripe.subscriptions.update(subscriptionId, {
    cancel_at_period_end: true,
  })
}

/**
 * Get subscription details
 */
export async function getSubscription(
  subscriptionId: string
): Promise<Stripe.Subscription> {
  return await stripe.subscriptions.retrieve(subscriptionId)
}

/**
 * Construct and verify webhook event
 */
export function constructWebhookEvent(
  payload: string | Buffer,
  signature: string
): Stripe.Event {
  return stripe.webhooks.constructEvent(
    payload,
    signature,
    process.env.STRIPE_WEBHOOK_SECRET!
  )
}

/**
 * Get plan tier from price ID
 * @deprecated Use database query instead. See webhook handler for example.
 * This function uses the hardcoded SUBSCRIPTION_PLANS which is deprecated.
 */
export function getPlanFromPriceId(priceId: string): SubscriptionPlan | null {
  for (const [plan, config] of Object.entries(SUBSCRIPTION_PLANS)) {
    if (config.priceId === priceId) {
      return plan as SubscriptionPlan
    }
  }
  return null
}

// ============================================
// SUBSCRIPTION PLAN MANAGEMENT (Admin)
// ============================================

export interface SubscriptionPlanData {
  id?: string
  name: string
  slug: string
  description: string
  price: number
  currency?: string
  billingInterval?: 'month' | 'year'
  features: string[]
  limits: {
    activeTests: number
    testersPerTest: number
    aiInsights: boolean
    customBranding: boolean
    teamMembers: number
    exportResults: boolean
    prioritySupport: boolean
  }
  isActive?: boolean
  isFeatured?: boolean
  sortOrder?: number
  stripeProductId?: string | null
  stripePriceId?: string | null
}

/**
 * Create a Stripe product and price for a subscription plan
 */
export async function createStripeProductAndPrice(
  plan: SubscriptionPlanData
): Promise<{ productId: string; priceId: string }> {
  // Create the product
  const product = await stripe.products.create({
    name: `SnappTest ${plan.name}`,
    description: plan.description,
    metadata: {
      plan_slug: plan.slug,
    },
  })

  // Create the price (only if price > 0)
  let price: Stripe.Price | null = null
  if (plan.price > 0) {
    price = await stripe.prices.create({
      product: product.id,
      unit_amount: Math.round(plan.price * 100), // Convert to cents
      currency: plan.currency || 'usd',
      recurring: {
        interval: plan.billingInterval || 'month',
      },
      metadata: {
        plan_slug: plan.slug,
      },
    })
  }

  return {
    productId: product.id,
    priceId: price?.id || '',
  }
}

/**
 * Update a Stripe product
 */
export async function updateStripeProduct(
  productId: string,
  plan: Partial<SubscriptionPlanData>
): Promise<Stripe.Product> {
  return await stripe.products.update(productId, {
    name: plan.name ? `SnappTest ${plan.name}` : undefined,
    description: plan.description,
    active: plan.isActive,
    metadata: plan.slug ? { plan_slug: plan.slug } : undefined,
  })
}

/**
 * Create a new Stripe price (prices are immutable, so we create a new one)
 */
export async function createNewStripePrice(
  productId: string,
  plan: SubscriptionPlanData,
  archiveOldPrice?: string
): Promise<string> {
  // Archive the old price if provided
  if (archiveOldPrice) {
    await stripe.prices.update(archiveOldPrice, { active: false })
  }

  // Create new price
  if (plan.price > 0) {
    const newPrice = await stripe.prices.create({
      product: productId,
      unit_amount: Math.round(plan.price * 100),
      currency: plan.currency || 'usd',
      recurring: {
        interval: plan.billingInterval || 'month',
      },
      metadata: {
        plan_slug: plan.slug,
      },
    })
    return newPrice.id
  }

  return ''
}

/**
 * Archive a Stripe product and its prices
 */
export async function archiveStripeProduct(productId: string): Promise<void> {
  // First, archive all prices
  const prices = await stripe.prices.list({ product: productId, active: true })
  for (const price of prices.data) {
    await stripe.prices.update(price.id, { active: false })
  }

  // Then archive the product
  await stripe.products.update(productId, { active: false })
}

/**
 * Get all Stripe products for SnappTest
 */
export async function getStripeProducts(): Promise<Stripe.Product[]> {
  const products = await stripe.products.list({
    active: true,
    limit: 100,
  })

  return products.data.filter((p) =>
    p.name.startsWith('SnappTest ')
  )
}

/**
 * Get Stripe price details
 */
export async function getStripePrice(priceId: string): Promise<Stripe.Price | null> {
  try {
    return await stripe.prices.retrieve(priceId)
  } catch {
    return null
  }
}

/**
 * List all active prices for a product
 */
export async function getStripePricesForProduct(
  productId: string
): Promise<Stripe.Price[]> {
  const prices = await stripe.prices.list({
    product: productId,
    active: true,
  })
  return prices.data
}
