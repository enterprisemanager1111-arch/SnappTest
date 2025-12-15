'use client'

import { useAuth } from '@/contexts/AuthContext'
import { CreditCard, Check } from 'lucide-react'

export default function FounderSubscriptionPage() {
  const { profile } = useAuth()

  const plans = [
    {
      name: 'Free',
      price: '$0',
      period: '/month',
      features: [
        '1 active test',
        '5 testers per test',
        'Basic analytics',
        'Email support'
      ]
    },
    {
      name: 'Starter',
      price: '$29',
      period: '/month',
      features: [
        '5 active tests',
        '10 testers per test',
        'Advanced analytics',
        'Priority support',
        'Export results'
      ]
    },
    {
      name: 'Pro',
      price: '$99',
      period: '/month',
      features: [
        'Unlimited tests',
        'Unlimited testers',
        'AI-powered insights',
        'Priority support',
        'Export results',
        'Custom branding'
      ]
    }
  ]

  return (
    <div className="w-full">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Subscription</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Upgrade your plan to unlock more features
          </p>
        </div>

        {/* Current Plan */}
        <div className="bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-900/20 dark:to-blue-900/20 p-6 rounded-lg border border-indigo-200 dark:border-indigo-800 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            Current Plan: {profile?.subscription_tier?.toUpperCase() || 'FREE'}
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {profile?.subscription_status === 'active' 
              ? 'Your subscription is active'
              : 'Upgrade to unlock premium features'
            }
          </p>
        </div>

        {/* Plans Grid */}
        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className="bg-white dark:bg-gray-900 rounded-lg shadow-md border border-gray-200 dark:border-gray-800 p-6 hover:shadow-lg transition-shadow"
            >
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                {plan.name}
              </h3>
              <div className="mb-4">
                <span className="text-4xl font-bold text-gray-900 dark:text-white">
                  {plan.price}
                </span>
                <span className="text-gray-600 dark:text-gray-400">{plan.period}</span>
              </div>
              <ul className="space-y-3 mb-6">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-600 dark:text-gray-400">{feature}</span>
                  </li>
                ))}
              </ul>
              <button
                className="w-full px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={profile?.subscription_tier === plan.name.toLowerCase()}
              >
                {profile?.subscription_tier === plan.name.toLowerCase() 
                  ? 'Current Plan' 
                  : 'Upgrade'
                }
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
