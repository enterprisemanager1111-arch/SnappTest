import { NextRequest, NextResponse } from 'next/server'
// import Stripe from 'stripe'
// import { createServerClient } from '@/lib/supabase/server'

// Note: Uncomment when Stripe is installed (pnpm add stripe)
// const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
//   apiVersion: '2024-12-18.acacia',
// })

export async function POST(request: NextRequest) {
  try {
    // TODO: Install Stripe package and uncomment
    return NextResponse.json(
      { error: 'Stripe not configured. Please install: pnpm add stripe @stripe/stripe-js' },
      { status: 501 }
    )

    // const { testId, amount } = await request.json()
    
    // // Get authenticated user
    // const supabase = createServerClient()
    // const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    // if (authError || !user) {
    //   return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    // }

    // // Get test details
    // const { data: test, error: testError } = await supabase
    //   .from('tests')
    //   .select('*')
    //   .eq('id', testId)
    //   .single()

    // if (testError || !test) {
    //   return NextResponse.json({ error: 'Test not found' }, { status: 404 })
    // }

    // // Verify user owns this test
    // if (test.founder_id !== user.id) {
    //   return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    // }

    // // Create Stripe checkout session
    // const session = await stripe.checkout.sessions.create({
    //   payment_method_types: ['card'],
    //   line_items: [
    //     {
    //       price_data: {
    //         currency: 'usd',
    //         product_data: {
    //           name: test.title,
    //           description: `${test.test_type} test with ${test.num_testers_needed} testers`,
    //         },
    //         unit_amount: Math.round(amount * 100), // Convert to cents
    //       },
    //       quantity: 1,
    //     },
    //   ],
    //   mode: 'payment',
    //   success_url: `${process.env.NEXT_PUBLIC_APP_URL}/founder/tests/${testId}?payment=success`,
    //   cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/founder/tests/create?payment=cancelled`,
    //   metadata: {
    //     testId,
    //     founderId: user.id,
    //   },
    // })

    // return NextResponse.json({ sessionId: session.id })
  } catch (error: any) {
    console.error('Error creating checkout session:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
