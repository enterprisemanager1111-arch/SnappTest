// Stripe client-side utilities
// Install: pnpm add @stripe/stripe-js

import { loadStripe, Stripe } from '@stripe/stripe-js'

let stripePromise: Promise<Stripe | null>

export const getStripe = () => {
  if (!stripePromise) {
    stripePromise = loadStripe(
      process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || ''
    )
  }
  return stripePromise
}

/**
 * Create a Stripe Checkout session for test purchase
 */
export async function createCheckoutSession(testId: string, amount: number) {
  try {
    const response = await fetch('/api/stripe/create-checkout-session', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        testId,
        amount,
      }),
    })

    if (!response.ok) {
      throw new Error('Failed to create checkout session')
    }

    const { sessionId, url } = await response.json()
    
    // Redirect to Stripe Checkout using the URL directly
    if (url) {
      window.location.href = url
    } else if (sessionId) {
      // Fallback to using sessionId if URL is not provided
      const stripe = await getStripe()
      if (!stripe) throw new Error('Stripe not loaded')

      // This method is now deprecated, but keeping as fallback
      const result = await (stripe as any).redirectToCheckout?.({ sessionId })
      if (result?.error) {
        throw result.error
      }
    } else {
      throw new Error('No checkout URL or session ID returned')
    }
  } catch (error) {
    console.error('Error creating checkout session:', error)
    throw error
  }
}

/**
 * Create a Stripe Connect account for tester payouts
 */
export async function createConnectAccount() {
  try {
    const response = await fetch('/api/stripe/create-connect-account', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      throw new Error('Failed to create Connect account')
    }

    const { accountId, onboardingUrl } = await response.json()
    
    return { accountId, onboardingUrl }
  } catch (error) {
    console.error('Error creating Connect account:', error)
    throw error
  }
}
