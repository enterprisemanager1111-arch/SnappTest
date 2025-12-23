'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase/client'
import { Project } from '@/lib/types/database.types'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { PlusCircle, TestTube, Clock, CheckCircle, XCircle, TrendingUp, Users, DollarSign, BarChart3, Eye } from 'lucide-react'

export default function FounderDashboard() {
  const { user, profile, loading: authLoading } = useAuth()
  const router = useRouter()
  const [tests, setTests] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    active: 0,
    collecting: 0,
    completed: 0,
    draft: 0,
  })

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/auth/signin')
        return
      }
      if (profile && profile.role !== 'founder') {
        router.push('/')
        return
      }
      fetchTests()
    }
  }, [user, profile, authLoading, router])

  const fetchTests = async () => {
    if (!user) return

    try {
      const { data, error } = await supabase
        .from('tests')
        .select('*')
        .eq('founder_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      
      const testsData = data || []
      setTests(testsData)

      // Calculate stats
      setStats({
        active: testsData.filter(t => t.status === 'active').length,
        collecting: testsData.filter(t => t.status === 'collecting').length,
        completed: testsData.filter(t => t.status === 'completed').length,
        draft: testsData.filter(t => t.status === 'draft').length,
      })
    } catch (error) {
      console.error('Error fetching tests:', error)
    } finally {
      setLoading(false)
    }
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  if (!user || profile?.role !== 'founder') {
    return null
  }

  return (
    <div className="w-full">
      {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                Welcome back, {profile.full_name}
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-400">
                Create tests and get instant UX feedback from real users
              </p>
            </div>
            <Link
              href="/founder/tests/create"
              className="flex items-center gap-2 px-6 py-3 bg-gradient-primary text-white rounded-lg hover:bg-gradient-primary-hover shadow-md hover:shadow-lg transition-all font-semibold"
            >
              <PlusCircle className="w-5 h-5" />
              Create New Test
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-900 p-6 rounded-lg shadow-md border border-gray-200 dark:border-gray-800">
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Active Tests</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {stats.active}
                </p>
              </div>
              <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
                <TestTube className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 p-6 rounded-lg shadow-md border border-gray-200 dark:border-gray-800">
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Collecting</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {stats.collecting}
                </p>
              </div>
              <div className="p-3 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg">
                <Clock className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 p-6 rounded-lg shadow-md border border-gray-200 dark:border-gray-800">
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Completed</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {stats.completed}
                </p>
              </div>
              <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <CheckCircle className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 p-6 rounded-lg shadow-md border border-gray-200 dark:border-gray-800">
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Drafts</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {stats.draft}
                </p>
              </div>
              <div className="p-3 bg-gray-100 dark:bg-gray-800 rounded-lg">
                <XCircle className="w-6 h-6 text-gray-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Insights Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Subscription Info */}
          <div className="bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-900/20 dark:to-blue-900/20 p-6 rounded-lg border border-indigo-200 dark:border-indigo-800 hover:shadow-lg transition-all">
            <div className="flex items-start gap-4 mb-4">
              <div className="p-3 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg">
                <TrendingUp className="w-6 h-6 text-indigo-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Current Plan: {profile.subscription_tier?.toUpperCase() || 'FREE'}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  Upgrade to get unlimited tests and priority responses
                </p>
              </div>
            </div>
            <Link
              href="/founder/subscription"
              className="block w-full text-center px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Upgrade Plan
            </Link>
          </div>

          {/* Quick Stats & Progress */}
          <div className="bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20 p-6 rounded-lg border border-emerald-200 dark:border-emerald-800 hover:shadow-lg transition-all">
            <div className="flex items-start gap-4 mb-4">
              <div className="p-3 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
                <BarChart3 className="w-6 h-6 text-emerald-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Testing Progress
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  {stats.active + stats.collecting} tests in progress
                </p>
              </div>
            </div>
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Completion Rate</span>
                  <span className="text-sm font-semibold text-gray-900 dark:text-white">
                    {tests.length > 0 ? Math.round((stats.completed / tests.length) * 100) : 0}%
                  </span>
                </div>
                <div className="h-2 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-emerald-600 to-green-600 transition-all duration-500" 
                    style={{ width: `${tests.length > 0 ? (stats.completed / tests.length) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Test Activity Visualization */}
        <div className="bg-white dark:bg-gray-900 p-6 rounded-lg border border-gray-200 dark:border-gray-800 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Test Status Distribution</h3>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
              <div className="text-3xl font-bold text-green-600 dark:text-green-400">{stats.active}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">Active</div>
              <div className="mt-2 h-1 bg-green-200 dark:bg-green-900/40 rounded-full overflow-hidden">
                <div className="h-full bg-green-600" style={{ width: `${tests.length > 0 ? (stats.active / tests.length) * 100 : 0}%` }}></div>
              </div>
            </div>
            <div className="text-center p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
              <div className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">{stats.collecting}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">Collecting</div>
              <div className="mt-2 h-1 bg-yellow-200 dark:bg-yellow-900/40 rounded-full overflow-hidden">
                <div className="h-full bg-yellow-600" style={{ width: `${tests.length > 0 ? (stats.collecting / tests.length) * 100 : 0}%` }}></div>
              </div>
            </div>
            <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
              <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">{stats.completed}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">Completed</div>
              <div className="mt-2 h-1 bg-blue-200 dark:bg-blue-900/40 rounded-full overflow-hidden">
                <div className="h-full bg-blue-600" style={{ width: `${tests.length > 0 ? (stats.completed / tests.length) * 100 : 0}%` }}></div>
              </div>
            </div>
            <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
              <div className="text-3xl font-bold text-gray-600 dark:text-gray-400">{stats.draft}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">Drafts</div>
              <div className="mt-2 h-1 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div className="h-full bg-gray-600" style={{ width: `${tests.length > 0 ? (stats.draft / tests.length) * 100 : 0}%` }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Tests */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Your Tests
          </h2>
          {tests.length === 0 ? (
            <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md border border-gray-200 dark:border-gray-800 p-12 text-center">
              <div className="max-w-md mx-auto">
                <div className="p-4 bg-indigo-100 dark:bg-indigo-900/30 rounded-full inline-block mb-4">
                  <TestTube className="w-12 h-12 text-indigo-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  You haven't created any tests yet
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Get started by creating your first test and receive instant feedback from real users
                </p>
                <Link
                  href="/founder/tests/create"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  <PlusCircle className="w-5 h-5" />
                  Create Your First Test
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid gap-4">
              {tests.map((test) => (
                <div
                  key={test.id}
                  className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-800 hover:shadow-lg transition-shadow"
                >
                  <div className="flex flex-col lg:flex-row justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-start gap-3 mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                              {test.title}
                            </h3>
                            <span
                              className={`px-3 py-1 text-xs font-semibold rounded-full ${
                                test.status === 'active' || test.status === 'collecting'
                                  ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                  : test.status === 'completed'
                                  ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                                  : test.status === 'draft'
                                  ? 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
                                  : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                              }`}
                            >
                              {test.status}
                            </span>
                          </div>
                          <p className="text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                            {test.description}
                          </p>
                          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                            <div className="flex items-center gap-1">
                              <DollarSign className="w-4 h-4 text-green-600" />
                              <span className="font-semibold text-green-600 dark:text-green-400">
                                ${test.total_price}
                              </span>
                            </div>
                            <div className="flex items-center gap-1">
                              <BarChart3 className="w-4 h-4" />
                              <span>Type: {test.test_type}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              <span>
                                Created: {new Date(test.created_at).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex lg:flex-col gap-2">
                      <Link
                        href={`/marketplace/${test.id}`}
                        className="flex items-center justify-center gap-2 px-4 py-2 text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 rounded-lg transition-colors font-medium"
                      >
                        <Eye className="w-4 h-4" />
                        <span>View</span>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
    </div>
  )
}

