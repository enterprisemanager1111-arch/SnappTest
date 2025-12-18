/**
 * Stripe Products Setup Script
 * 
 * Run this script to create subscription products and prices in Stripe.
 * 
 * Usage:
 *   npx tsx scripts/setup-stripe-products.ts
 * 
 * After running, copy the price IDs to your .env.local file:
 *   STRIPE_STARTER_PRICE_ID=price_xxx
 *   STRIPE_PRO_PRICE_ID=price_xxx
 *   STRIPE_TEAM_PRICE_ID=price_xxx
 */

import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-12-15.clover',
})

const PLANS = [
  {
    name: 'Starter',
    description: 'Perfect for small teams - 5 active tests, 10 testers per test',
    price: 2900, // $29.00 in cents
    envVar: 'STRIPE_STARTER_PRICE_ID',
  },
  {
    name: 'Pro',
    description: 'For growing businesses - Unlimited tests, AI-powered insights',
    price: 9900, // $99.00 in cents
    envVar: 'STRIPE_PRO_PRICE_ID',
  },
  {
    name: 'Team',
    description: 'For large organizations - Everything in Pro plus team features',
    price: 24900, // $249.00 in cents
    envVar: 'STRIPE_TEAM_PRICE_ID',
  },
]

async function setupStripeProducts() {
  console.log('🚀 Setting up Stripe products and prices...\n')

  const envVars: Record<string, string> = {}

  for (const plan of PLANS) {
    try {
      // Check if product already exists
      const existingProducts = await stripe.products.search({
        query: `name:'SnappTest ${plan.name}'`,
      })

      let product: Stripe.Product

      if (existingProducts.data.length > 0) {
        product = existingProducts.data[0]
        console.log(`✓ Found existing product: ${plan.name} (${product.id})`)
      } else {
        // Create new product
        product = await stripe.products.create({
          name: `SnappTest ${plan.name}`,
          description: plan.description,
          metadata: {
            plan: plan.name.toLowerCase(),
          },
        })
        console.log(`✓ Created product: ${plan.name} (${product.id})`)
      }

      // Check for existing price
      const existingPrices = await stripe.prices.list({
        product: product.id,
        active: true,
        type: 'recurring',
      })

      let price: Stripe.Price

      if (existingPrices.data.length > 0 && existingPrices.data[0].unit_amount === plan.price) {
        price = existingPrices.data[0]
        console.log(`  ✓ Found existing price: $${plan.price / 100}/month (${price.id})`)
      } else {
        // Create new price
        price = await stripe.prices.create({
          product: product.id,
          unit_amount: plan.price,
          currency: 'usd',
          recurring: {
            interval: 'month',
          },
          metadata: {
            plan: plan.name.toLowerCase(),
          },
        })
        console.log(`  ✓ Created price: $${plan.price / 100}/month (${price.id})`)
      }

      envVars[plan.envVar] = price.id
    } catch (error) {
      console.error(`❌ Error setting up ${plan.name}:`, error)
    }
  }

  console.log('\n📋 Add these to your .env.local file:\n')
  console.log('# Stripe Price IDs')
  for (const [key, value] of Object.entries(envVars)) {
    console.log(`${key}=${value}`)
  }

  console.log('\n✅ Stripe products setup complete!')
  console.log('\n📝 Next steps:')
  console.log('1. Copy the price IDs above to your .env.local file')
  console.log('2. Set up your Stripe webhook endpoint in the Stripe Dashboard')
  console.log('   Webhook URL: https://your-domain.com/api/stripe/webhook')
  console.log('   Events to listen for:')
  console.log('   - checkout.session.completed')
  console.log('   - customer.subscription.created')
  console.log('   - customer.subscription.updated')
  console.log('   - customer.subscription.deleted')
  console.log('   - invoice.paid')
  console.log('   - invoice.payment_failed')
  console.log('3. Copy the webhook signing secret to STRIPE_WEBHOOK_SECRET in .env.local')
}

// Check if running directly
const isMainModule = typeof require !== 'undefined' && require.main === module

if (isMainModule || process.argv[1]?.includes('setup-stripe-products')) {
  setupStripeProducts().catch(console.error)
}

export { setupStripeProducts }
