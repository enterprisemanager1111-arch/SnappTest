import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import {
  createStripeProductAndPrice,
  updateStripeProduct,
  createNewStripePrice,
  archiveStripeProduct,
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

// GET - List all subscription plans
export async function GET(request: NextRequest) {
  try {
    const admin = await verifyAdmin(request)
    
    // For admin, show all plans; for public, show only active
    let query = supabaseAdmin
      .from('subscription_plans')
      .select('*')
      .order('sort_order', { ascending: true })

    if (!admin) {
      query = query.eq('is_active', true)
    }

    const { data: plans, error } = await query

    if (error) {
      console.error('Error fetching plans:', error)
      return NextResponse.json({ error: 'Failed to fetch plans' }, { status: 500 })
    }

    return NextResponse.json({ plans })
  } catch (error) {
    console.error('Error in GET /api/admin/subscription-plans:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST - Create a new subscription plan
export async function POST(request: NextRequest) {
  try {
    const admin = await verifyAdmin(request)
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const {
      name,
      slug,
      description,
      price,
      currency = 'USD',
      billingInterval = 'month',
      features,
      limits,
      isActive = true,
      isFeatured = false,
      sortOrder = 0,
      syncToStripe = true,
    } = body

    // Validate required fields
    if (!name || !slug) {
      return NextResponse.json({ error: 'Name and slug are required' }, { status: 400 })
    }

    let stripeProductId: string | null = null
    let stripePriceId: string | null = null

    // Sync to Stripe if requested and price > 0
    if (syncToStripe && price > 0) {
      try {
        const planData: SubscriptionPlanData = {
          name,
          slug,
          description,
          price,
          currency,
          billingInterval,
          features: features || [],
          limits: limits || {
            activeTests: 1,
            testersPerTest: 5,
            aiInsights: false,
            customBranding: false,
            teamMembers: 1,
            exportResults: false,
            prioritySupport: false,
          },
        }

        const { productId, priceId } = await createStripeProductAndPrice(planData)
        stripeProductId = productId
        stripePriceId = priceId
      } catch (stripeError) {
        console.error('Stripe sync error:', stripeError)
        return NextResponse.json(
          { error: 'Failed to create Stripe product/price' },
          { status: 500 }
        )
      }
    }

    // Insert into database
    const { data: plan, error } = await supabaseAdmin
      .from('subscription_plans')
      .insert({
        name,
        slug,
        description,
        price,
        currency,
        billing_interval: billingInterval,
        features: features || [],
        limits: limits || {},
        is_active: isActive,
        is_featured: isFeatured,
        sort_order: sortOrder,
        stripe_product_id: stripeProductId,
        stripe_price_id: stripePriceId,
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating plan:', error)
      // If we created Stripe resources, try to archive them
      if (stripeProductId) {
        try {
          await archiveStripeProduct(stripeProductId)
        } catch (e) {
          console.error('Failed to rollback Stripe product:', e)
        }
      }
      return NextResponse.json({ error: 'Failed to create plan' }, { status: 500 })
    }

    return NextResponse.json({ plan }, { status: 201 })
  } catch (error) {
    console.error('Error in POST /api/admin/subscription-plans:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
