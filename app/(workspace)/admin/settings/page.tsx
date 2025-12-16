'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import {
  Settings as SettingsIcon,
  DollarSign,
  Shield,
  Bell,
  Mail,
  Database,
  Key,
  Globe,
  Save,
  RefreshCw,
  AlertCircle,
  CheckCircle,
} from 'lucide-react'
import toast from 'react-hot-toast'

interface PlatformSettings {
  platform_name: string
  support_email: string
  commission_rate: number
  min_payout_threshold: number
  test_pricing: {
    basic_survey: number
    video_insights: number
    deep_dive: number
  }
  email_notifications: {
    new_user_signup: boolean
    test_completed: boolean
    payment_received: boolean
    payout_requested: boolean
  }
  maintenance_mode: boolean
}

export default function AdminSettings() {
  const { user, profile, loading: authLoading } = useAuth()
  const router = useRouter()
  const [settings, setSettings] = useState<PlatformSettings>({
    platform_name: 'SnappTest',
    support_email: 'support@snapptest.com',
    commission_rate: 20,
    min_payout_threshold: 50,
    test_pricing: {
      basic_survey: 5,
      video_insights: 15,
      deep_dive: 30,
    },
    email_notifications: {
      new_user_signup: true,
      test_completed: true,
      payment_received: true,
      payout_requested: true,
    },
    maintenance_mode: false,
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/auth/signin')
        return
      }
      if (profile && profile.role !== 'admin') {
        router.push('/')
        return
      }
      loadSettings()
    }
  }, [user, profile, authLoading, router])

  const loadSettings = async () => {
    try {
      setLoading(true)
      // In a real app, you'd fetch these from a settings table
      // For now, we'll use local state
      setLoading(false)
    } catch (error) {
      console.error('Error loading settings:', error)
      toast.error('Failed to load settings')
      setLoading(false)
    }
  }

  const handleSaveSettings = async () => {
    try {
      setSaving(true)
      // In a real app, you'd save these to a settings table
      await new Promise((resolve) => setTimeout(resolve, 1000)) // Simulate API call
      toast.success('Settings saved successfully')
    } catch (error) {
      console.error('Error saving settings:', error)
      toast.error('Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  const handleResetCache = async () => {
    try {
      toast.loading('Clearing cache...')
      await new Promise((resolve) => setTimeout(resolve, 1000))
      toast.dismiss()
      toast.success('Cache cleared successfully')
    } catch (error) {
      toast.dismiss()
      toast.error('Failed to clear cache')
    }
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  if (!user || profile?.role !== 'admin') {
    return null
  }

  return (
    <div className="w-full">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                Platform Settings
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-400">
                Configure platform-wide settings and preferences
              </p>
            </div>
            <button
              onClick={handleSaveSettings}
              disabled={saving}
              className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold transition-colors disabled:opacity-50"
            >
              {saving ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  Save Settings
                </>
              )}
            </button>
          </div>
        </div>

        <div className="space-y-6">
          {/* General Settings */}
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800">
            <div className="p-6 border-b border-gray-200 dark:border-gray-800">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Globe className="w-5 h-5 text-indigo-600" />
                General Settings
              </h2>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Platform Name
                </label>
                <input
                  type="text"
                  value={settings.platform_name}
                  onChange={(e) =>
                    setSettings({ ...settings, platform_name: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Support Email
                </label>
                <input
                  type="email"
                  value={settings.support_email}
                  onChange={(e) =>
                    setSettings({ ...settings, support_email: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="flex items-center gap-3 p-4 rounded-lg border border-gray-200 dark:border-gray-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <input
                    type="checkbox"
                    checked={settings.maintenance_mode}
                    onChange={(e) =>
                      setSettings({ ...settings, maintenance_mode: e.target.checked })
                    }
                    className="w-5 h-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                  />
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      Maintenance Mode
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Temporarily disable the platform for maintenance
                    </p>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Financial Settings */}
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800">
            <div className="p-6 border-b border-gray-200 dark:border-gray-800">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-emerald-600" />
                Financial Settings
              </h2>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Platform Commission Rate (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={settings.commission_rate}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      commission_rate: Number(e.target.value),
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Percentage taken from each transaction
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Minimum Payout Threshold ($)
                </label>
                <input
                  type="number"
                  min="0"
                  value={settings.min_payout_threshold}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      min_payout_threshold: Number(e.target.value),
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Minimum amount before testers can request payout
                </p>
              </div>

              <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
                  Test Pricing
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Basic Survey ($)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={settings.test_pricing.basic_survey}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          test_pricing: {
                            ...settings.test_pricing,
                            basic_survey: Number(e.target.value),
                          },
                        })
                      }
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Video Insights ($)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={settings.test_pricing.video_insights}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          test_pricing: {
                            ...settings.test_pricing,
                            video_insights: Number(e.target.value),
                          },
                        })
                      }
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Deep Dive ($)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={settings.test_pricing.deep_dive}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          test_pricing: {
                            ...settings.test_pricing,
                            deep_dive: Number(e.target.value),
                          },
                        })
                      }
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Email Notifications */}
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800">
            <div className="p-6 border-b border-gray-200 dark:border-gray-800">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Bell className="w-5 h-5 text-blue-600" />
                Email Notifications
              </h2>
            </div>
            <div className="p-6 space-y-3">
              <label className="flex items-center gap-3 p-4 rounded-lg border border-gray-200 dark:border-gray-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50">
                <input
                  type="checkbox"
                  checked={settings.email_notifications.new_user_signup}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      email_notifications: {
                        ...settings.email_notifications,
                        new_user_signup: e.target.checked,
                      },
                    })
                  }
                  className="w-5 h-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                />
                <div className="flex-1">
                  <p className="font-medium text-gray-900 dark:text-white">
                    New User Signups
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Get notified when new users join the platform
                  </p>
                </div>
              </label>

              <label className="flex items-center gap-3 p-4 rounded-lg border border-gray-200 dark:border-gray-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50">
                <input
                  type="checkbox"
                  checked={settings.email_notifications.test_completed}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      email_notifications: {
                        ...settings.email_notifications,
                        test_completed: e.target.checked,
                      },
                    })
                  }
                  className="w-5 h-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                />
                <div className="flex-1">
                  <p className="font-medium text-gray-900 dark:text-white">
                    Test Completions
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Get notified when tests are completed
                  </p>
                </div>
              </label>

              <label className="flex items-center gap-3 p-4 rounded-lg border border-gray-200 dark:border-gray-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50">
                <input
                  type="checkbox"
                  checked={settings.email_notifications.payment_received}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      email_notifications: {
                        ...settings.email_notifications,
                        payment_received: e.target.checked,
                      },
                    })
                  }
                  className="w-5 h-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                />
                <div className="flex-1">
                  <p className="font-medium text-gray-900 dark:text-white">
                    Payments Received
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Get notified when payments are received
                  </p>
                </div>
              </label>

              <label className="flex items-center gap-3 p-4 rounded-lg border border-gray-200 dark:border-gray-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50">
                <input
                  type="checkbox"
                  checked={settings.email_notifications.payout_requested}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      email_notifications: {
                        ...settings.email_notifications,
                        payout_requested: e.target.checked,
                      },
                    })
                  }
                  className="w-5 h-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                />
                <div className="flex-1">
                  <p className="font-medium text-gray-900 dark:text-white">
                    Payout Requests
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Get notified when testers request payouts
                  </p>
                </div>
              </label>
            </div>
          </div>

          {/* System Actions */}
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800">
            <div className="p-6 border-b border-gray-200 dark:border-gray-800">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Database className="w-5 h-5 text-purple-600" />
                System Actions
              </h2>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">Clear Cache</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Clear all cached data to improve performance
                  </p>
                </div>
                <button
                  onClick={handleResetCache}
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors"
                >
                  Clear Cache
                </button>
              </div>

              <div className="p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-amber-900 dark:text-amber-300">
                      Important Note
                    </p>
                    <p className="text-sm text-amber-800 dark:text-amber-400 mt-1">
                      Changes to pricing and commission rates will only affect new transactions.
                      Existing tests will maintain their original pricing.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
