import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import {
  updateStripeProduct,
  createNewStripePrice,
  archiveStripeProduct,
  createStripeProductAndPrice,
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

// GET - Get a single subscription plan
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    const { data: plan, error } = await supabaseAdmin
      .from('subscription_plans')
      .select('*')
      .eq('id', id)
      .single()

    if (error || !plan) {
      return NextResponse.json({ error: 'Plan not found' }, { status: 404 })
    }

    return NextResponse.json({ plan })
  } catch (error) {
    console.error('Error in GET /api/admin/subscription-plans/[id]:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PUT - Update a subscription plan
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await verifyAdmin(request)
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const body = await request.json()
    const {
      name,
      slug,
      description,
      price,
      currency,
      billingInterval,
      features,
      limits,
      isActive,
      isFeatured,
      sortOrder,
      syncToStripe = true,
    } = body

    // Get existing plan
    const { data: existingPlan, error: fetchError } = await supabaseAdmin
      .from('subscription_plans')
      .select('*')
      .eq('id', id)
      .single()

    if (fetchError || !existingPlan) {
      return NextResponse.json({ error: 'Plan not found' }, { status: 404 })
    }

    let stripeProductId = existingPlan.stripe_product_id
    let stripePriceId = existingPlan.stripe_price_id

    // Sync to Stripe if requested
    if (syncToStripe) {
      try {
        const newPrice = price ?? existingPlan.price
        const priceChanged = newPrice !== existingPlan.price

        // If we have a Stripe product, update it
        if (stripeProductId) {
          await updateStripeProduct(stripeProductId, {
            name: name ?? existingPlan.name,
            description: description ?? existingPlan.description,
            slug: slug ?? existingPlan.slug,
            isActive: isActive ?? existingPlan.is_active,
          })

          // If price changed, create a new price
          if (priceChanged && newPrice > 0) {
            const planData: SubscriptionPlanData = {
              name: name ?? existingPlan.name,
              slug: slug ?? existingPlan.slug,
              description: description ?? existingPlan.description,
              price: newPrice,
              currency: currency ?? existingPlan.currency,
              billingInterval: billingInterval ?? existingPlan.billing_interval,
              features: features ?? existingPlan.features,
              limits: limits ?? existingPlan.limits,
            }
            
            stripePriceId = await createNewStripePrice(
              stripeProductId,
              planData,
              existingPlan.stripe_price_id || undefined
            )
          }
        } else if (newPrice > 0) {
          // No Stripe product exists, create one
          const planData: SubscriptionPlanData = {
            name: name ?? existingPlan.name,
            slug: slug ?? existingPlan.slug,
            description: description ?? existingPlan.description,
            price: newPrice,
            currency: currency ?? existingPlan.currency,
            billingInterval: billingInterval ?? existingPlan.billing_interval,
            features: features ?? existingPlan.features,
            limits: limits ?? existingPlan.limits,
          }

          const result = await createStripeProductAndPrice(planData)
          stripeProductId = result.productId
          stripePriceId = result.priceId
        }
      } catch (stripeError) {
        console.error('Stripe sync error:', stripeError)
        // Continue with database update even if Stripe sync fails
      }
    }

    // Build update object with only provided fields
    const updateData: Record<string, unknown> = {}
    if (name !== undefined) updateData.name = name
    if (slug !== undefined) updateData.slug = slug
    if (description !== undefined) updateData.description = description
    if (price !== undefined) updateData.price = price
    if (currency !== undefined) updateData.currency = currency
    if (billingInterval !== undefined) updateData.billing_interval = billingInterval
    if (features !== undefined) updateData.features = features
    if (limits !== undefined) updateData.limits = limits
    if (isActive !== undefined) updateData.is_active = isActive
    if (isFeatured !== undefined) updateData.is_featured = isFeatured
    if (sortOrder !== undefined) updateData.sort_order = sortOrder
    if (stripeProductId !== existingPlan.stripe_product_id) updateData.stripe_product_id = stripeProductId
    if (stripePriceId !== existingPlan.stripe_price_id) updateData.stripe_price_id = stripePriceId

    // Update in database
    const { data: plan, error } = await supabaseAdmin
      .from('subscription_plans')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Error updating plan:', error)
      return NextResponse.json({ error: 'Failed to update plan' }, { status: 500 })
    }

    return NextResponse.json({ plan })
  } catch (error) {
    console.error('Error in PUT /api/admin/subscription-plans/[id]:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE - Delete (archive) a subscription plan
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await verifyAdmin(request)
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params

    // Get existing plan
    const { data: existingPlan, error: fetchError } = await supabaseAdmin
      .from('subscription_plans')
      .select('*')
      .eq('id', id)
      .single()

    if (fetchError || !existingPlan) {
      return NextResponse.json({ error: 'Plan not found' }, { status: 404 })
    }

    // Check if this is a free plan (can't delete)
    if (existingPlan.slug === 'free') {
      return NextResponse.json(
        { error: 'Cannot delete the free plan' },
        { status: 400 }
      )
    }

    // Archive in Stripe if we have a product
    if (existingPlan.stripe_product_id) {
      try {
        await archiveStripeProduct(existingPlan.stripe_product_id)
      } catch (stripeError) {
        console.error('Stripe archive error:', stripeError)
        // Continue with database deletion even if Stripe fails
      }
    }

    // Soft delete by setting is_active to false, or hard delete
    // Using soft delete to preserve historical data
    const { error } = await supabaseAdmin
      .from('subscription_plans')
      .update({
        is_active: false,
        stripe_product_id: null,
        stripe_price_id: null,
      })
      .eq('id', id)

    if (error) {
      console.error('Error deleting plan:', error)
      return NextResponse.json({ error: 'Failed to delete plan' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error in DELETE /api/admin/subscription-plans/[id]:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
