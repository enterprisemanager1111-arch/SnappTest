'use client'

import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import {
  CreditCard,
  Plus,
  Edit2,
  Trash2,
  Check,
  X,
  RefreshCw,
  ExternalLink,
  Star,
  AlertCircle,
  CheckCircle,
  DollarSign,
  Users,
  Zap,
  Crown,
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
  created_at: string
  updated_at: string
}

interface PlanFormData {
  name: string
  slug: string
  description: string
  price: number
  currency: string
  billingInterval: 'month' | 'year'
  features: string[]
  limits: PlanLimits
  isActive: boolean
  isFeatured: boolean
  sortOrder: number
  syncToStripe: boolean
}

const defaultLimits: PlanLimits = {
  activeTests: 1,
  testersPerTest: 5,
  aiInsights: false,
  customBranding: false,
  teamMembers: 1,
  exportResults: false,
  prioritySupport: false,
}

const defaultFormData: PlanFormData = {
  name: '',
  slug: '',
  description: '',
  price: 0,
  currency: 'USD',
  billingInterval: 'month',
  features: [],
  limits: defaultLimits,
  isActive: true,
  isFeatured: false,
  sortOrder: 0,
  syncToStripe: true,
}

export default function SubscriptionPlansPage() {
  const { user, profile, loading: authLoading } = useAuth()
  const router = useRouter()
  const [plans, setPlans] = useState<SubscriptionPlan[]>([])
  const [loading, setLoading] = useState(true)
  const [syncing, setSyncing] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [editingPlan, setEditingPlan] = useState<SubscriptionPlan | null>(null)
  const [formData, setFormData] = useState<PlanFormData>(defaultFormData)
  const [saving, setSaving] = useState(false)
  const [newFeature, setNewFeature] = useState('')
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)

  const fetchPlans = useCallback(async () => {
    try {
      setLoading(true)
      const session = await supabase.auth.getSession()
      const token = session.data.session?.access_token

      const response = await fetch('/api/admin/subscription-plans', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        throw new Error('Failed to fetch plans')
      }

      const data = await response.json()
      setPlans(data.plans || [])
    } catch (error) {
      console.error('Error fetching plans:', error)
      toast.error('Failed to load subscription plans')
    } finally {
      setLoading(false)
    }
  }, [])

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
      fetchPlans()
    }
  }, [user, profile, authLoading, router, fetchPlans])

  const handleSyncToStripe = async () => {
    try {
      setSyncing(true)
      const session = await supabase.auth.getSession()
      const token = session.data.session?.access_token

      const response = await fetch('/api/admin/subscription-plans/sync-stripe', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        throw new Error('Failed to sync with Stripe')
      }

      const data = await response.json()
      toast.success(
        `Synced! Created: ${data.summary.created}, Updated: ${data.summary.updated}, Skipped: ${data.summary.skipped}`
      )
      fetchPlans()
    } catch (error) {
      console.error('Error syncing with Stripe:', error)
      toast.error('Failed to sync with Stripe')
    } finally {
      setSyncing(false)
    }
  }

  const openCreateModal = () => {
    setEditingPlan(null)
    setFormData({
      ...defaultFormData,
      sortOrder: plans.length,
    })
    setShowModal(true)
  }

  const openEditModal = (plan: SubscriptionPlan) => {
    setEditingPlan(plan)
    setFormData({
      name: plan.name,
      slug: plan.slug,
      description: plan.description || '',
      price: plan.price,
      currency: plan.currency,
      billingInterval: plan.billing_interval,
      features: plan.features,
      limits: plan.limits,
      isActive: plan.is_active,
      isFeatured: plan.is_featured,
      sortOrder: plan.sort_order,
      syncToStripe: true,
    })
    setShowModal(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      setSaving(true)
      const session = await supabase.auth.getSession()
      const token = session.data.session?.access_token

      const url = editingPlan
        ? `/api/admin/subscription-plans/${editingPlan.id}`
        : '/api/admin/subscription-plans'

      const response = await fetch(url, {
        method: editingPlan ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to save plan')
      }

      toast.success(editingPlan ? 'Plan updated successfully' : 'Plan created successfully')
      setShowModal(false)
      fetchPlans()
    } catch (error) {
      console.error('Error saving plan:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to save plan')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (planId: string) => {
    try {
      const session = await supabase.auth.getSession()
      const token = session.data.session?.access_token

      const response = await fetch(`/api/admin/subscription-plans/${planId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to delete plan')
      }

      toast.success('Plan deleted successfully')
      setDeleteConfirm(null)
      fetchPlans()
    } catch (error) {
      console.error('Error deleting plan:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to delete plan')
    }
  }

  const addFeature = () => {
    if (newFeature.trim()) {
      setFormData({
        ...formData,
        features: [...formData.features, newFeature.trim()],
      })
      setNewFeature('')
    }
  }

  const removeFeature = (index: number) => {
    setFormData({
      ...formData,
      features: formData.features.filter((_, i) => i !== index),
    })
  }

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '')
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount)
  }

  const getPlanIcon = (slug: string) => {
    switch (slug) {
      case 'free':
        return <Users className="w-5 h-5" />
      case 'starter':
        return <Zap className="w-5 h-5" />
      case 'pro':
        return <Star className="w-5 h-5" />
      case 'team':
        return <Crown className="w-5 h-5" />
      default:
        return <CreditCard className="w-5 h-5" />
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
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                Subscription Plans
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-400">
                Manage subscription plans and sync with Stripe
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleSyncToStripe}
                disabled={syncing}
                className="flex items-center gap-2 px-4 py-2.5 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-5 h-5 ${syncing ? 'animate-spin' : ''}`} />
                Sync to Stripe
              </button>
              <button
                onClick={openCreateModal}
                className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold transition-colors"
              >
                <Plus className="w-5 h-5" />
                Add Plan
              </button>
            </div>
          </div>
        </div>

        {/* Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`relative bg-white dark:bg-gray-900 rounded-xl border ${
                plan.is_featured
                  ? 'border-indigo-500 ring-2 ring-indigo-500/20'
                  : 'border-gray-200 dark:border-gray-800'
              } ${!plan.is_active ? 'opacity-60' : ''}`}
            >
              {plan.is_featured && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <span className="bg-indigo-600 text-white text-xs font-semibold px-3 py-1 rounded-full">
                    Popular
                  </span>
                </div>
              )}

              {!plan.is_active && (
                <div className="absolute top-3 right-3">
                  <span className="bg-gray-500 text-white text-xs font-semibold px-2 py-1 rounded">
                    Inactive
                  </span>
                </div>
              )}

              <div className="p-6">
                {/* Plan Header */}
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    plan.slug === 'free' ? 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400' :
                    plan.slug === 'starter' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' :
                    plan.slug === 'pro' ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400' :
                    'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400'
                  }`}>
                    {getPlanIcon(plan.slug)}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-white">{plan.name}</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{plan.slug}</p>
                  </div>
                </div>

                {/* Price */}
                <div className="mb-4">
                  <span className="text-3xl font-bold text-gray-900 dark:text-white">
                    {formatCurrency(plan.price)}
                  </span>
                  {plan.price > 0 && (
                    <span className="text-gray-500 dark:text-gray-400">
                      /{plan.billing_interval}
                    </span>
                  )}
                </div>

                {/* Description */}
                {plan.description && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                    {plan.description}
                  </p>
                )}

                {/* Stripe Status */}
                <div className="flex items-center gap-2 mb-4 text-sm">
                  {plan.stripe_product_id ? (
                    <div className="flex items-center gap-1 text-green-600 dark:text-green-400">
                      <CheckCircle className="w-4 h-4" />
                      <span>Synced</span>
                    </div>
                  ) : plan.price > 0 ? (
                    <div className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
                      <AlertCircle className="w-4 h-4" />
                      <span>Not synced</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 text-gray-500 dark:text-gray-400">
                      <DollarSign className="w-4 h-4" />
                      <span>Free tier</span>
                    </div>
                  )}
                </div>

                {/* Features Preview */}
                <div className="space-y-2 mb-6">
                  {plan.features.slice(0, 3).map((feature, index) => (
                    <div key={index} className="flex items-center gap-2 text-sm">
                      <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                      <span className="text-gray-600 dark:text-gray-400">{feature}</span>
                    </div>
                  ))}
                  {plan.features.length > 3 && (
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      +{plan.features.length - 3} more features
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 pt-4 border-t border-gray-200 dark:border-gray-800">
                  <button
                    onClick={() => openEditModal(plan)}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                    Edit
                  </button>
                  
                  {plan.stripe_product_id && (
                    <a
                      href={`https://dashboard.stripe.com/products/${plan.stripe_product_id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}

                  {plan.slug !== 'free' && (
                    <>
                      {deleteConfirm === plan.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleDelete(plan.id)}
                            className="p-2 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteConfirm(null)}
                            className="p-2 text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setDeleteConfirm(plan.id)}
                          className="p-2 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {plans.length === 0 && !loading && (
          <div className="text-center py-12">
            <CreditCard className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              No subscription plans
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Get started by creating your first subscription plan
            </p>
            <button
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold transition-colors"
            >
              <Plus className="w-5 h-5" />
              Create Plan
            </button>
          </div>
        )}

        {/* Create/Edit Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4">
              <div
                className="fixed inset-0 bg-black/50"
                onClick={() => setShowModal(false)}
              />
              <div className="relative bg-white dark:bg-gray-900 rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <form onSubmit={handleSubmit}>
                  <div className="p-6 border-b border-gray-200 dark:border-gray-800">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                      {editingPlan ? 'Edit Plan' : 'Create New Plan'}
                    </h2>
                  </div>

                  <div className="p-6 space-y-6">
                    {/* Basic Info */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Plan Name *
                        </label>
                        <input
                          type="text"
                          value={formData.name}
                          onChange={(e) => {
                            setFormData({
                              ...formData,
                              name: e.target.value,
                              slug: editingPlan ? formData.slug : generateSlug(e.target.value),
                            })
                          }}
                          required
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          placeholder="e.g., Pro"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Slug *
                        </label>
                        <input
                          type="text"
                          value={formData.slug}
                          onChange={(e) =>
                            setFormData({ ...formData, slug: e.target.value })
                          }
                          required
                          disabled={!!editingPlan}
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
                          placeholder="e.g., pro"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Description
                      </label>
                      <textarea
                        value={formData.description}
                        onChange={(e) =>
                          setFormData({ ...formData, description: e.target.value })
                        }
                        rows={2}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder="Brief description of the plan"
                      />
                    </div>

                    {/* Pricing */}
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Price ($)
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={formData.price}
                          onChange={(e) =>
                            setFormData({ ...formData, price: Number(e.target.value) })
                          }
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Currency
                        </label>
                        <select
                          value={formData.currency}
                          onChange={(e) =>
                            setFormData({ ...formData, currency: e.target.value })
                          }
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                          <option value="USD">USD</option>
                          <option value="EUR">EUR</option>
                          <option value="GBP">GBP</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Billing Interval
                        </label>
                        <select
                          value={formData.billingInterval}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              billingInterval: e.target.value as 'month' | 'year',
                            })
                          }
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                          <option value="month">Monthly</option>
                          <option value="year">Yearly</option>
                        </select>
                      </div>
                    </div>

                    {/* Limits */}
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">
                        Plan Limits
                      </h3>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Active Tests (-1 = unlimited)
                          </label>
                          <input
                            type="number"
                            min="-1"
                            value={formData.limits.activeTests}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                limits: {
                                  ...formData.limits,
                                  activeTests: Number(e.target.value),
                                },
                              })
                            }
                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Testers per Test (-1 = unlimited)
                          </label>
                          <input
                            type="number"
                            min="-1"
                            value={formData.limits.testersPerTest}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                limits: {
                                  ...formData.limits,
                                  testersPerTest: Number(e.target.value),
                                },
                              })
                            }
                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Team Members (-1 = unlimited)
                          </label>
                          <input
                            type="number"
                            min="-1"
                            value={formData.limits.teamMembers}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                limits: {
                                  ...formData.limits,
                                  teamMembers: Number(e.target.value),
                                },
                              })
                            }
                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 mt-4">
                        <label className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={formData.limits.aiInsights}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                limits: {
                                  ...formData.limits,
                                  aiInsights: e.target.checked,
                                },
                              })
                            }
                            className="w-5 h-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                          />
                          <span className="text-sm text-gray-700 dark:text-gray-300">
                            AI Insights
                          </span>
                        </label>

                        <label className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={formData.limits.customBranding}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                limits: {
                                  ...formData.limits,
                                  customBranding: e.target.checked,
                                },
                              })
                            }
                            className="w-5 h-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                          />
                          <span className="text-sm text-gray-700 dark:text-gray-300">
                            Custom Branding
                          </span>
                        </label>

                        <label className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={formData.limits.exportResults}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                limits: {
                                  ...formData.limits,
                                  exportResults: e.target.checked,
                                },
                              })
                            }
                            className="w-5 h-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                          />
                          <span className="text-sm text-gray-700 dark:text-gray-300">
                            Export Results
                          </span>
                        </label>

                        <label className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={formData.limits.prioritySupport}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                limits: {
                                  ...formData.limits,
                                  prioritySupport: e.target.checked,
                                },
                              })
                            }
                            className="w-5 h-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                          />
                          <span className="text-sm text-gray-700 dark:text-gray-300">
                            Priority Support
                          </span>
                        </label>
                      </div>
                    </div>

                    {/* Features */}
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">
                        Features (for display)
                      </h3>
                      <div className="space-y-2 mb-4">
                        {formData.features.map((feature, index) => (
                          <div
                            key={index}
                            className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 px-3 py-2 rounded-lg"
                          >
                            <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                            <span className="flex-1 text-sm text-gray-700 dark:text-gray-300">
                              {feature}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeFeature(index)}
                              className="p-1 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/20 rounded"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newFeature}
                          onChange={(e) => setNewFeature(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addFeature())}
                          placeholder="Add a feature..."
                          className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                        <button
                          type="button"
                          onClick={addFeature}
                          className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                        >
                          Add
                        </button>
                      </div>
                    </div>

                    {/* Options */}
                    <div className="grid grid-cols-2 gap-4">
                      <label className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={formData.isActive}
                          onChange={(e) =>
                            setFormData({ ...formData, isActive: e.target.checked })
                          }
                          className="w-5 h-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-300">
                          Active (visible to users)
                        </span>
                      </label>

                      <label className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={formData.isFeatured}
                          onChange={(e) =>
                            setFormData({ ...formData, isFeatured: e.target.checked })
                          }
                          className="w-5 h-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-300">
                          Featured (show as &quot;Popular&quot;)
                        </span>
                      </label>

                      {formData.price > 0 && (
                        <label className="flex items-center gap-3 col-span-2">
                          <input
                            type="checkbox"
                            checked={formData.syncToStripe}
                            onChange={(e) =>
                              setFormData({ ...formData, syncToStripe: e.target.checked })
                            }
                            className="w-5 h-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                          />
                          <span className="text-sm text-gray-700 dark:text-gray-300">
                            Sync to Stripe (create/update product and price)
                          </span>
                        </label>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Sort Order
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={formData.sortOrder}
                        onChange={(e) =>
                          setFormData({ ...formData, sortOrder: Number(e.target.value) })
                        }
                        className="w-24 px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>

                  <div className="p-6 border-t border-gray-200 dark:border-gray-800 flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="flex items-center gap-2 px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold transition-colors disabled:opacity-50"
                    >
                      {saving ? (
                        <>
                          <RefreshCw className="w-5 h-5 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Check className="w-5 h-5" />
                          {editingPlan ? 'Update Plan' : 'Create Plan'}
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
