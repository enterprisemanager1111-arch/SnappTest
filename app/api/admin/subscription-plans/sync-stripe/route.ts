import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import {
  createStripeProductAndPrice,
  getStripeProducts,
  stripe,
  SubscriptionPlanData,
} from '@/lib/stripe/server'

// Create Supabase client with service role for admin operations
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
)

// Helper to verify admin user
async function verifyAdmin(request: NextRequest): Promise<{ userId: string } | null> {
  const authHeader = request.headers.get('authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    return null
  }

  const token = authHeader.substring(7)
  
  try {
    const { data: { user }, error } = await supabaseAdmin.auth.getUser(token)
    if (error || !user) {
      return null
    }

    // Check if user is admin
    const { data: profile } = await supabaseAdmin
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (profile?.role !== 'admin') {
      return null
    }

    return { userId: user.id }
  } catch {
    return null
  }
}

// POST - Sync all plans to Stripe
export async function POST(request: NextRequest) {
  try {
    const admin = await verifyAdmin(request)
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get all plans from database
    const { data: plans, error } = await supabaseAdmin
      .from('subscription_plans')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })

    if (error) {
      return NextResponse.json({ error: 'Failed to fetch plans' }, { status: 500 })
    }

    const results: Array<{
      planId: string
      name: string
      status: 'created' | 'updated' | 'skipped' | 'error'
      stripeProductId?: string
      stripePriceId?: string
      error?: string
    }> = []

    // Get existing Stripe products
    const existingProducts = await getStripeProducts()
    const productsBySlug = new Map(
      existingProducts
        .filter((p) => p.metadata?.plan_slug)
        .map((p) => [p.metadata.plan_slug, p])
    )

    for (const plan of plans) {
      // Skip free plan (no Stripe product needed)
      if (plan.price === 0) {
        results.push({
          planId: plan.id,
          name: plan.name,
          status: 'skipped',
        })
        continue
      }

      // Check if already has Stripe IDs
      if (plan.stripe_product_id && plan.stripe_price_id) {
        results.push({
          planId: plan.id,
          name: plan.name,
          status: 'skipped',
          stripeProductId: plan.stripe_product_id,
          stripePriceId: plan.stripe_price_id,
        })
        continue
      }

      try {
        // Check if product exists in Stripe by slug
        const existingProduct = productsBySlug.get(plan.slug)
        
        if (existingProduct) {
          // Find active price for this product
          const prices = await stripe.prices.list({
            product: existingProduct.id,
            active: true,
            type: 'recurring',
          })

          const matchingPrice = prices.data.find(
            (p) => p.unit_amount === Math.round(plan.price * 100)
          )

          if (matchingPrice) {
            // Update database with existing Stripe IDs
            await supabaseAdmin
              .from('subscription_plans')
              .update({
                stripe_product_id: existingProduct.id,
                stripe_price_id: matchingPrice.id,
              })
              .eq('id', plan.id)

            results.push({
              planId: plan.id,
              name: plan.name,
              status: 'updated',
              stripeProductId: existingProduct.id,
              stripePriceId: matchingPrice.id,
            })
            continue
          }
        }

        // Create new Stripe product and price
        const planData: SubscriptionPlanData = {
          name: plan.name,
          slug: plan.slug,
          description: plan.description,
          price: plan.price,
          currency: plan.currency,
          billingInterval: plan.billing_interval,
          features: plan.features,
          limits: plan.limits,
        }

        const { productId, priceId } = await createStripeProductAndPrice(planData)

        // Update database with Stripe IDs
        await supabaseAdmin
          .from('subscription_plans')
          .update({
            stripe_product_id: productId,
            stripe_price_id: priceId,
          })
          .eq('id', plan.id)

        results.push({
          planId: plan.id,
          name: plan.name,
          status: 'created',
          stripeProductId: productId,
          stripePriceId: priceId,
        })
      } catch (err) {
        results.push({
          planId: plan.id,
          name: plan.name,
          status: 'error',
          error: err instanceof Error ? err.message : 'Unknown error',
        })
      }
    }

    return NextResponse.json({
      success: true,
      results,
      summary: {
        total: results.length,
        created: results.filter((r) => r.status === 'created').length,
        updated: results.filter((r) => r.status === 'updated').length,
        skipped: results.filter((r) => r.status === 'skipped').length,
        errors: results.filter((r) => r.status === 'error').length,
      },
    })
  } catch (error) {
    console.error('Error in POST /api/admin/subscription-plans/sync-stripe:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
