'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase/client'
import { authPost, authGet } from '@/lib/api/fetch'
import { useRouter, useSearchParams } from 'next/navigation'
import { AgeRange, DeviceType, PayoutMethod } from '@/lib/types/database.types'
import toast from 'react-hot-toast'
import { 
  User, 
  Smartphone, 
  MapPin, 
  DollarSign, 
  CheckCircle, 
  ArrowRight,
  Loader2,
  ExternalLink,
  CreditCard,
  AlertCircle
} from 'lucide-react'

const SEGMENTS = [
  'parent',
  'student',
  'gen-z',
  'millennial',
  'designer',
  'developer',
  'tech-savvy',
  'non-technical',
  'business-professional',
  'gamer',
  'creative',
  'healthcare-worker',
  'educator'
]

const COUNTRIES = [
  'United States',
  'United Kingdom',
  'Canada',
  'Australia',
  'Germany',
  'France',
  'Spain',
  'Italy',
  'Netherlands',
  'India',
  'Japan',
  'Brazil',
  'Mexico',
  'Other'
]

export default function TesterOnboarding() {
  const { user, profile } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState(1)
  const [stripeConnectLoading, setStripeConnectLoading] = useState(false)
  const [stripeConnected, setStripeConnected] = useState(false)
  const [stripeConnectStatus, setStripeConnectStatus] = useState<string | null>(null)

  // Form data
  const [ageRange, setAgeRange] = useState<AgeRange>('25-34')
  const [gender, setGender] = useState('')
  const [locationCountry, setLocationCountry] = useState('United States')
  const [locationCity, setLocationCity] = useState('')
  const [primaryDevice, setPrimaryDevice] = useState<DeviceType>('desktop')
  const [deviceModels, setDeviceModels] = useState<string>('')
  const [segments, setSegments] = useState<string[]>([])
  const [payoutMethod, setPayoutMethod] = useState<PayoutMethod>('stripe')
  const [payoutEmail, setPayoutEmail] = useState('')

  useEffect(() => {
    if (!user || profile?.role !== 'tester') {
      router.push('/')
      return
    }
    
    // Check for Stripe Connect success
    const success = searchParams.get('success')
    const refresh = searchParams.get('refresh')
    
    if (success === 'true') {
      toast.success('Stripe account connected successfully!')
      checkStripeConnectStatus()
    }
    
    if (refresh === 'true') {
      toast('Please complete your Stripe account setup', { icon: '⚠️' })
    }
    
    // Check if already onboarded
    checkOnboardingStatus()
    checkStripeConnectStatus()
  }, [user, profile, searchParams])

  const checkOnboardingStatus = async () => {
    if (!user) return

    const { data, error } = await supabase
      .from('tester_profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (error) {
      console.error('Error checking onboarding:', error)
      return
    }

    // If profile is complete (has required fields), redirect to dashboard
    if (data && data.age_range && data.location_country && data.payout_method) {
      // Only redirect if not coming back from Stripe
      const success = searchParams.get('success')
      if (!success) {
        router.push('/tester/dashboard')
      }
    }
  }

  const checkStripeConnectStatus = async () => {
    if (!user) return

    try {
      const response = await authGet(`/api/stripe/connect/onboard?userId=${user.id}`)
      if (response.ok) {
        const data = await response.json()
        setStripeConnected(data.connected)
        setStripeConnectStatus(data.status)
      }
    } catch (error) {
      console.error('Error checking Stripe Connect status:', error)
    }
  }

  const handleStripeConnect = async () => {
    if (!user) return

    setStripeConnectLoading(true)
    try {
      const response = await authPost('/api/stripe/connect/onboard', {
        userId: user.id,
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to create Connect account')
      }

      const { url } = await response.json()
      if (url) {
        window.location.href = url
      }
    } catch (error) {
      console.error('Error connecting Stripe:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to connect Stripe')
    } finally {
      setStripeConnectLoading(false)
    }
  }

  const toggleSegment = (segment: string) => {
    if (segments.includes(segment)) {
      setSegments(segments.filter(s => s !== segment))
    } else {
      setSegments([...segments, segment])
    }
  }

  const handleNext = () => {
    if (step < 3) setStep(step + 1)
  }

  const handleBack = () => {
    if (step > 1) setStep(step - 1)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    setLoading(true)
    try {
      // Update or insert tester profile
      const { error } = await supabase
        .from('tester_profiles')
        .upsert({
          id: user.id,
          age_range: ageRange,
          gender: gender || null,
          location_country: locationCountry,
          location_city: locationCity || null,
          primary_device: primaryDevice,
          device_models: deviceModels ? deviceModels.split(',').map(d => d.trim()) : [],
          segments: segments,
          payout_method: payoutMethod,
          payout_email: payoutEmail || user.email,
          is_available: true
        })

      if (error) throw error

      toast.success('Profile completed! You can now start taking tests.')
      router.push('/tester/dashboard')
    } catch (error: any) {
      console.error('Error completing onboarding:', error)
      toast.error(error.message || 'Failed to complete profile')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full">
      {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Step {step} of 3
            </span>
            <span className="text-sm text-gray-500">
              {Math.round((step / 3) * 100)}% Complete
            </span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div
              className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>
        </div>

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Complete Your Tester Profile
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Help us match you with relevant testing opportunities
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Step 1: Personal Info */}
          {step === 1 && (
            <div className="bg-white dark:bg-gray-900 rounded-lg shadow-xl p-8 border border-gray-200 dark:border-gray-800">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg">
                  <User className="w-6 h-6 text-indigo-600" />
                </div>
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
                  Personal Information
                </h2>
              </div>

              <div className="space-y-5">
                {/* Age Range */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Age Range *
                  </label>
                  <select
                    value={ageRange}
                    onChange={(e) => setAgeRange(e.target.value as AgeRange)}
                    className="modern-select w-full px-4 text-sm text-foreground"
                    required
                  >
                    <option value="18-24">18-24</option>
                    <option value="25-34">25-34</option>
                    <option value="35-44">35-44</option>
                    <option value="45-54">45-54</option>
                    <option value="55+">55+</option>
                  </select>
                </div>

                {/* Gender */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Gender (Optional)
                  </label>
                  <input
                    type="text"
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    placeholder="e.g., Male, Female, Non-binary, Prefer not to say"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
                  />
                </div>

                {/* Location */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Country *
                    </label>
                    <select
                      value={locationCountry}
                      onChange={(e) => setLocationCountry(e.target.value)}
                      className="modern-select w-full px-4 text-sm text-foreground"
                      required
                    >
                      {COUNTRIES.map(country => (
                        <option key={country} value={country}>{country}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      City (Optional)
                    </label>
                    <input
                      type="text"
                      value={locationCity}
                      onChange={(e) => setLocationCity(e.target.value)}
                      placeholder="e.g., New York"
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Device & Segments */}
          {step === 2 && (
            <div className="bg-white dark:bg-gray-900 rounded-lg shadow-xl p-8 border border-gray-200 dark:border-gray-800">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                  <Smartphone className="w-6 h-6 text-purple-600" />
                </div>
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
                  Devices & Expertise
                </h2>
              </div>

              <div className="space-y-6">
                {/* Primary Device */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Primary Device *
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {(['ios', 'android', 'desktop', 'tablet'] as DeviceType[]).map((device) => (
                      <button
                        key={device}
                        type="button"
                        onClick={() => setPrimaryDevice(device)}
                        className={`p-4 rounded-lg border-2 text-center transition-all capitalize ${
                          primaryDevice === device
                            ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 font-semibold'
                            : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                        }`}
                      >
                        {device}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Device Models */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Device Models (Optional)
                  </label>
                  <input
                    type="text"
                    value={deviceModels}
                    onChange={(e) => setDeviceModels(e.target.value)}
                    placeholder="e.g., iPhone 15, MacBook Pro, Samsung Galaxy S24"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
                  />
                  <p className="text-sm text-gray-500 mt-1">Separate multiple devices with commas</p>
                </div>

                {/* Segments */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Select Your Profile Tags (Select all that apply)
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {SEGMENTS.map((segment) => (
                      <button
                        key={segment}
                        type="button"
                        onClick={() => toggleSegment(segment)}
                        className={`px-4 py-2 rounded-lg border transition-all text-sm capitalize ${
                          segments.includes(segment)
                            ? 'border-indigo-600 bg-indigo-600 text-white'
                            : 'border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-indigo-400 dark:hover:border-indigo-600'
                        }`}
                      >
                        {segments.includes(segment) && <CheckCircle className="w-4 h-4 inline mr-1" />}
                        {segment.replace('-', ' ')}
                      </button>
                    ))}
                  </div>
                  <p className="text-sm text-gray-500 mt-2">
                    {segments.length} selected
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Payout */}
          {step === 3 && (
            <div className="bg-white dark:bg-gray-900 rounded-lg shadow-xl p-8 border border-gray-200 dark:border-gray-800">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
                  <DollarSign className="w-6 h-6 text-green-600" />
                </div>
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
                  Payment Information
                </h2>
              </div>

              <div className="space-y-5">
                {/* Payout Method */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Preferred Payout Method *
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {(['stripe', 'paypal', 'cashapp', 'venmo'] as PayoutMethod[]).map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPayoutMethod(method)}
                        className={`p-4 rounded-lg border-2 text-center transition-all capitalize ${
                          payoutMethod === method
                            ? 'border-green-600 bg-green-50 dark:bg-green-900/20 text-green-600 font-semibold'
                            : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 text-gray-700 dark:text-gray-300'
                        }`}
                      >
                        {method === 'stripe' && stripeConnected && (
                          <CheckCircle className="w-4 h-4 inline mr-1" />
                        )}
                        {method}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Stripe Connect Section */}
                {payoutMethod === 'stripe' && (
                  <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-lg p-5 border border-indigo-200 dark:border-indigo-800">
                    <div className="flex items-center gap-3 mb-4">
                      <CreditCard className="w-6 h-6 text-indigo-600" />
                      <div>
                        <h4 className="font-semibold text-gray-900 dark:text-white">
                          Stripe Connect
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Connect your Stripe account for instant payouts
                        </p>
                      </div>
                    </div>

                    {stripeConnected ? (
                      <div className="flex items-center gap-2 p-3 bg-green-100 dark:bg-green-900/30 rounded-lg border border-green-200 dark:border-green-800">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        <span className="text-green-800 dark:text-green-200 font-medium">
                          Stripe account connected and ready for payouts!
                        </span>
                      </div>
                    ) : stripeConnectStatus === 'pending' ? (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 p-3 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg border border-yellow-200 dark:border-yellow-800">
                          <AlertCircle className="w-5 h-5 text-yellow-600" />
                          <span className="text-yellow-800 dark:text-yellow-200">
                            Stripe account setup incomplete. Please complete onboarding.
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={handleStripeConnect}
                          disabled={stripeConnectLoading}
                          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                          {stripeConnectLoading ? (
                            <>
                              <Loader2 className="w-5 h-5 animate-spin" />
                              Connecting...
                            </>
                          ) : (
                            <>
                              Continue Stripe Setup
                              <ExternalLink className="w-4 h-4" />
                            </>
                          )}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={handleStripeConnect}
                        disabled={stripeConnectLoading}
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        {stripeConnectLoading ? (
                          <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            Connecting...
                          </>
                        ) : (
                          <>
                            <CreditCard className="w-5 h-5" />
                            Connect Stripe Account
                            <ExternalLink className="w-4 h-4" />
                          </>
                        )}
                      </button>
                    )}

                    <p className="text-xs text-gray-500 mt-3">
                      You&apos;ll be redirected to Stripe to securely connect your bank account.
                      This enables instant payouts when your test submissions are approved.
                    </p>
                  </div>
                )}

                {/* Payout Email (for non-Stripe methods) */}
                {payoutMethod !== 'stripe' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Payout Email ({payoutMethod.charAt(0).toUpperCase() + payoutMethod.slice(1)} account)
                    </label>
                    <input
                      type="email"
                      value={payoutEmail}
                      onChange={(e) => setPayoutEmail(e.target.value)}
                      placeholder={user?.email || 'your@email.com'}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      Enter the email associated with your {payoutMethod} account
                    </p>
                  </div>
                )}

                {/* Info Box */}
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                  <h4 className="font-semibold text-blue-900 dark:text-blue-200 mb-2">
                    How Payouts Work
                  </h4>
                  <ul className="text-sm text-blue-800 dark:text-blue-300 space-y-1">
                    <li>• Complete tests and submit quality feedback</li>
                    <li>• Founders approve your submissions</li>
                    <li>• {payoutMethod === 'stripe' ? 'Payments are processed instantly via Stripe' : 'Payments are processed within 24-48 hours'}</li>
                    <li>• Earn $3-$60 per test depending on complexity</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between mt-8">
            {step > 1 && (
              <button
                type="button"
                onClick={handleBack}
                className="px-6 py-3 bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-semibold rounded-lg hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors"
              >
                Back
              </button>
            )}
            
            {step < 3 ? (
              <button
                type="button"
                onClick={handleNext}
                className="ml-auto px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
              >
                Next
                <ArrowRight className="w-5 h-5" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={loading}
                className="ml-auto px-6 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Completing...
                  </>
                ) : (
                  <>
                    Complete Profile
                    <CheckCircle className="w-5 h-5" />
                  </>
                )}
              </button>
            )}
          </div>
        </form>
    </div>
  )
}
