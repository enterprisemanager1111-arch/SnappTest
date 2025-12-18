'use client'

import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useSearchParams } from 'next/navigation'
import { 
  CreditCard, 
  Check, 
  Zap, 
  Crown, 
  Building2, 
  Loader2,
  ExternalLink,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  Star,
  Users
} from 'lucide-react'
import toast from 'react-hot-toast'

interface PlanLimits {
  activeTests: number
  testersPerTest: number
  aiInsights: boolean
  customBranding: boolean
  teamMembers: number
  exportResults: boolean
  prioritySupport: boolean
}

interface SubscriptionPlan {
  id: string
  name: string
  slug: string
  description: string | null
  price: number
  currency: string
  billing_interval: 'month' | 'year'
  features: string[]
  limits: PlanLimits
  is_active: boolean
  is_featured: boolean
  sort_order: number
  stripe_product_id: string | null
  stripe_price_id: string | null
}

// Icon mapping for plan slugs
const getPlanIcon = (slug: string) => {
  switch (slug) {
    case 'free':
      return Zap
    case 'starter':
      return Sparkles
    case 'pro':
      return Crown
    case 'team':
      return Building2
    default:
      return Star
  }
}

export default function FounderSubscriptionPage() {
  const { user, profile } = useAuth()
  const searchParams = useSearchParams()
  const [plans, setPlans] = useState<SubscriptionPlan[]>([])
  const [plansLoading, setPlansLoading] = useState(true)
  const [loading, setLoading] = useState<string | null>(null)
  const [portalLoading, setPortalLoading] = useState(false)

  // Fetch subscription plans from API
  const fetchPlans = useCallback(async () => {
    try {
      setPlansLoading(true)
      const response = await fetch('/api/subscription-plans')
      
      if (!response.ok) {
        throw new Error('Failed to fetch plans')
      }

      const data = await response.json()
      setPlans(data.plans || [])
    } catch (error) {
      console.error('Error fetching plans:', error)
      toast.error('Failed to load subscription plans')
    } finally {
      setPlansLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchPlans()
  }, [fetchPlans])

  // Handle success/cancel from Stripe checkout
  useEffect(() => {
    const success = searchParams.get('success')
    const cancelled = searchParams.get('cancelled')

    if (success === 'true') {
      toast.success('Subscription successful! Your plan has been upgraded.')
      // Clear URL params
      window.history.replaceState({}, '', '/founder/subscription')
    } else if (cancelled === 'true') {
      toast.error('Subscription cancelled.')
      window.history.replaceState({}, '', '/founder/subscription')
    }
  }, [searchParams])

  const handleSubscribe = async (plan: SubscriptionPlan) => {
    if (!user) {
      toast.error('Please sign in to subscribe')
      return
    }

    // Prevent action if already loading
    if (loading) {
      return
    }

    // Handle free plan - you can't subscribe to free, use portal to downgrade
    if (plan.slug === 'free' || plan.price === 0) {
      if (currentPlan === 'free') {
        // Already on free plan, do nothing
        return
      } else {
        // User wants to downgrade - redirect to billing portal
        toast('To downgrade to Free, cancel your subscription in the billing portal', { 
          icon: 'ℹ️',
          duration: 4000 
        })
        handleManageSubscription()
        return
      }
    }

    // Handle plans without Stripe integration (like team/enterprise)
    if (!plan.stripe_price_id) {
      toast('Contact us for this plan', { icon: '📧' })
      return
    }

    // Prevent subscribing to current plan
    if (plan.slug === currentPlan) {
      return
    }

    setLoading(plan.slug)

    try {
      const response = await fetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'subscription',
          planSlug: plan.slug,
          userId: user.id,
          email: profile?.email,
          name: profile?.full_name,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create checkout session')
      }

      // Redirect to Stripe Checkout
      if (data.url) {
        window.location.href = data.url
      } else {
        throw new Error('No checkout URL returned')
      }
    } catch (error) {
      console.error('Error subscribing:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to start subscription')
    } finally {
      setLoading(null)
    }
  }

  const handleManageSubscription = async () => {
    if (!user) {
      toast.error('Please sign in')
      return
    }

    setPortalLoading(true)

    try {
      const response = await fetch('/api/stripe/create-portal-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user.id,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create portal session')
      }

      // Redirect to Stripe Customer Portal
      if (data.url) {
        window.location.href = data.url
      }
    } catch (error) {
      console.error('Error opening portal:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to open billing portal')
    } finally {
      setPortalLoading(false)
    }
  }

  const currentPlan = profile?.subscription_tier || 'free'
  const subscriptionStatus = profile?.subscription_status

  const getButtonState = (plan: SubscriptionPlan) => {
    if (plan.slug === currentPlan) {
      return { text: 'Current Plan', disabled: true, variant: 'current' as const }
    }
    if (plan.slug === 'free' || plan.price === 0) {
      // For downgrading to free, direct to portal
      return { text: 'Use Portal to Downgrade', disabled: false, variant: 'downgrade' as const }
    }
    if (!plan.stripe_price_id) {
      return { text: 'Contact Sales', disabled: false, variant: 'contact' as const }
    }
    return { text: 'Upgrade', disabled: false, variant: 'upgrade' as const }
  }

  if (plansLoading) {
    return (
      <div className="w-full flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
          <p className="text-gray-600 dark:text-gray-400">Loading plans...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Subscription</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Upgrade your plan to unlock more features and scale your testing
          </p>
        </div>

        {/* Current Plan Status */}
        <div className="bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-900/20 dark:to-blue-900/20 p-6 rounded-xl border border-indigo-200 dark:border-indigo-800 mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <CreditCard className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Current Plan: {currentPlan.charAt(0).toUpperCase() + currentPlan.slice(1)}
                </h3>
                {subscriptionStatus === 'active' && currentPlan !== 'free' && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-medium rounded-full">
                    <CheckCircle2 className="w-3 h-3" />
                    Active
                  </span>
                )}
                {subscriptionStatus === 'cancelled' && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 text-xs font-medium rounded-full">
                    <AlertCircle className="w-3 h-3" />
                    Cancelled
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {subscriptionStatus === 'active' && currentPlan !== 'free'
                  ? 'Your subscription is active and will renew automatically.'
                  : subscriptionStatus === 'cancelled'
                  ? 'Your subscription will end at the current billing period.'
                  : 'Upgrade to unlock premium features and increase your limits.'
                }
              </p>
              {profile?.subscription_expires_at && currentPlan !== 'free' && (
                <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                  {subscriptionStatus === 'cancelled' ? 'Ends' : 'Renews'} on{' '}
                  {new Date(profile.subscription_expires_at).toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </p>
              )}
            </div>
            {currentPlan !== 'free' && (
              <button
                onClick={handleManageSubscription}
                disabled={portalLoading}
                className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
              >
                {portalLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ExternalLink className="w-4 h-4" />
                )}
                Manage Subscription
              </button>
            )}
          </div>
        </div>

        {/* Plans Grid */}
        <div className={`grid gap-6 ${
          plans.length === 1 ? 'md:grid-cols-1 max-w-md mx-auto' :
          plans.length === 2 ? 'md:grid-cols-2 max-w-2xl mx-auto' :
          plans.length === 3 ? 'md:grid-cols-3' :
          'md:grid-cols-2 lg:grid-cols-4'
        }`}>
          {plans.map((plan) => {
            const buttonState = getButtonState(plan)
            const Icon = getPlanIcon(plan.slug)
            const isCurrentPlan = plan.slug === currentPlan

            return (
              <div
                key={plan.id}
                className={`relative bg-white dark:bg-gray-900 rounded-xl shadow-md border ${
                  plan.is_featured
                    ? 'border-indigo-500 dark:border-indigo-400 ring-2 ring-indigo-500/20'
                    : isCurrentPlan
                    ? 'border-green-500 dark:border-green-400'
                    : 'border-gray-200 dark:border-gray-800'
                } p-6 hover:shadow-lg transition-all duration-200`}
              >
                {plan.is_featured && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <span className="bg-indigo-600 text-white text-xs font-semibold px-3 py-1 rounded-full">
                      Most Popular
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-3 mb-4">
                  <div className={`p-2 rounded-lg ${
                    plan.is_featured 
                      ? 'bg-indigo-100 dark:bg-indigo-900/30' 
                      : 'bg-gray-100 dark:bg-gray-800'
                  }`}>
                    <Icon className={`w-5 h-5 ${
                      plan.is_featured 
                        ? 'text-indigo-600 dark:text-indigo-400' 
                        : 'text-gray-600 dark:text-gray-400'
                    }`} />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                    {plan.name}
                  </h3>
                </div>

                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  {plan.description}
                </p>

                <div className="mb-6">
                  <span className="text-4xl font-bold text-gray-900 dark:text-white">
                    ${plan.price}
                  </span>
                  <span className="text-gray-600 dark:text-gray-400">/{plan.billing_interval}</span>
                </div>

                <ul className="space-y-3 mb-6">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <Check className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">{feature}</span>
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => handleSubscribe(plan)}
                  disabled={buttonState.disabled || loading === plan.slug}
                  className={`w-full px-6 py-3 font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 ${
                    buttonState.variant === 'current'
                      ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 cursor-default'
                      : buttonState.variant === 'upgrade'
                      ? 'bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50'
                      : buttonState.variant === 'downgrade'
                      ? 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                      : 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:bg-gray-800 dark:hover:bg-gray-100'
                  }`}
                >
                  {loading === plan.slug ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Processing...
                    </>
                  ) : buttonState.variant === 'current' ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      {buttonState.text}
                    </>
                  ) : (
                    buttonState.text
                  )}
                </button>
              </div>
            )
          })}
        </div>

        {/* Empty State */}
        {plans.length === 0 && (
          <div className="text-center py-12">
            <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              No plans available
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Please check back later for subscription options.
            </p>
          </div>
        )}

        {/* FAQ or Additional Info */}
        <div className="mt-12 bg-gray-50 dark:bg-gray-800/50 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Frequently Asked Questions
          </h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                Can I cancel anytime?
              </h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Yes! You can cancel your subscription at any time. Your plan will remain active until the end of your billing period.
              </p>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                What payment methods do you accept?
              </h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                We accept all major credit cards including Visa, Mastercard, American Express, and more through Stripe.
              </p>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                Can I change plans later?
              </h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Absolutely! You can upgrade or downgrade your plan at any time. Changes take effect immediately.
              </p>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                Do you offer refunds?
              </h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                We offer a 14-day money-back guarantee if you&apos;re not satisfied with your subscription.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
