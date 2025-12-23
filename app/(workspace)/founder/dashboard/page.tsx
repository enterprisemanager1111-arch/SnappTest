'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase/client'
import { Project } from '@/lib/types/database.types'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { PlusCircle, TestTube, Clock, CheckCircle, XCircle, TrendingUp, DollarSign, BarChart3, Eye, Activity, ArrowUpRight, Calendar, FileText, ChevronRight } from 'lucide-react'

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
        <div className="inline-block animate-spin rounded-full h-10 w-10 border-2 border-gray-300 border-t-gray-900 dark:border-gray-700 dark:border-t-gray-100"></div>
      </div>
    )
  }

  if (!user || profile?.role !== 'founder') {
    return null
  }

  return (
    <div className="w-full">
      {/* Clean Header */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
              Welcome back, {profile.full_name}
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              Create tests and get instant UX feedback from real users
            </p>
          </div>
          <Link
            href="/founder/tests/create"
            className="flex items-center gap-2 px-5 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-lg hover:bg-gray-800 dark:hover:bg-gray-100 transition-all font-medium"
          >
            <PlusCircle className="w-4 h-4" />
            Create New Test
          </Link>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Active Tests */}
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-100 dark:border-gray-800">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
              <TestTube className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </div>
            {stats.active > 0 && (
              <span className="flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400">
                <Activity className="w-3 h-3" />
                Live
              </span>
            )}
          </div>
          <p className="text-2xl font-semibold text-gray-900 dark:text-white">
            {stats.active}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Active Tests</p>
          <div className="mt-3 h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-emerald-500 dark:bg-emerald-400 rounded-full transition-all duration-700" 
              style={{ width: `${tests.length > 0 ? (stats.active / tests.length) * 100 : 0}%` }}
            ></div>
          </div>
        </div>

        {/* Collecting */}
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-100 dark:border-gray-800">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
              <Clock className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </div>
            {stats.collecting > 0 && (
              <span className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400">
                <Activity className="w-3 h-3 animate-pulse" />
                In Progress
              </span>
            )}
          </div>
          <p className="text-2xl font-semibold text-gray-900 dark:text-white">
            {stats.collecting}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Collecting</p>
          <div className="mt-3 h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-amber-500 dark:bg-amber-400 rounded-full transition-all duration-700" 
              style={{ width: `${tests.length > 0 ? (stats.collecting / tests.length) * 100 : 0}%` }}
            ></div>
          </div>
        </div>

        {/* Completed */}
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-100 dark:border-gray-800">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
              <CheckCircle className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </div>
          </div>
          <p className="text-2xl font-semibold text-gray-900 dark:text-white">
            {stats.completed}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Completed</p>
          <div className="mt-3 h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gray-600 dark:bg-gray-400 rounded-full transition-all duration-700" 
              style={{ width: `${tests.length > 0 ? (stats.completed / tests.length) * 100 : 0}%` }}
            ></div>
          </div>
        </div>

        {/* Drafts */}
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-100 dark:border-gray-800">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
              <FileText className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </div>
          </div>
          <p className="text-2xl font-semibold text-gray-900 dark:text-white">
            {stats.draft}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Drafts</p>
          <div className="mt-3 h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gray-400 dark:bg-gray-600 rounded-full transition-all duration-700" 
              style={{ width: `${tests.length > 0 ? (stats.draft / tests.length) * 100 : 0}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Secondary Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        {/* Subscription Info */}
        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
              <TrendingUp className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </div>
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Subscription</span>
          </div>
          <div className="flex items-baseline gap-2 mb-4">
            <p className="text-2xl font-semibold text-gray-900 dark:text-white">
              {profile.subscription_tier?.toUpperCase() || 'FREE'}
            </p>
            <span className="text-sm text-emerald-600 dark:text-emerald-400">Active</span>
          </div>
          <div className="space-y-3 mb-5">
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <span className="text-sm text-gray-600 dark:text-gray-400">Tests Created</span>
              <span className="text-sm font-semibold text-gray-900 dark:text-white">{tests.length}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <span className="text-sm text-gray-600 dark:text-gray-400">Active + Collecting</span>
              <span className="text-sm font-semibold text-gray-900 dark:text-white">{stats.active + stats.collecting}</span>
            </div>
          </div>
          <Link
            href="/founder/subscription"
            className="flex items-center justify-center gap-2 w-full px-4 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 font-medium rounded-lg hover:bg-gray-800 dark:hover:bg-gray-100 transition-all"
          >
            Manage Subscription
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Progress & Analytics */}
        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
              <BarChart3 className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </div>
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Testing Progress</span>
          </div>
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600 dark:text-gray-400">Completion Rate</span>
              <span className="text-2xl font-semibold text-gray-900 dark:text-white">
                {tests.length > 0 ? Math.round((stats.completed / tests.length) * 100) : 0}%
              </span>
            </div>
            <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-emerald-500 dark:bg-emerald-400 rounded-full transition-all duration-700" 
                style={{ width: `${tests.length > 0 ? (stats.completed / tests.length) * 100 : 0}%` }}
              ></div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div className="text-lg font-semibold text-gray-900 dark:text-white">{stats.active}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Active</div>
            </div>
            <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div className="text-lg font-semibold text-gray-900 dark:text-white">{stats.collecting}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Collecting</div>
            </div>
            <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div className="text-lg font-semibold text-gray-900 dark:text-white">{stats.completed}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Done</div>
            </div>
          </div>
        </div>
      </div>

      {/* Test Status Distribution */}
      <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-100 dark:border-gray-800 mb-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">Test Status Distribution</h3>
          <div className="text-right">
            <p className="text-xs text-gray-500 dark:text-gray-400">Total</p>
            <p className="text-xl font-semibold text-gray-900 dark:text-white">{tests.length}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
            <div className="flex items-center justify-center mb-2">
              <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
                <TestTube className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              </div>
            </div>
            <div className="text-2xl font-semibold text-gray-900 dark:text-white mb-1">{stats.active}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">Active</div>
            <div className="h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <div 
                className="h-full bg-emerald-500 dark:bg-emerald-400 rounded-full" 
                style={{ width: `${tests.length > 0 ? (stats.active / tests.length) * 100 : 0}%` }}
              ></div>
            </div>
          </div>
          <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
            <div className="flex items-center justify-center mb-2">
              <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-lg">
                <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              </div>
            </div>
            <div className="text-2xl font-semibold text-gray-900 dark:text-white mb-1">{stats.collecting}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">Collecting</div>
            <div className="h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <div 
                className="h-full bg-amber-500 dark:bg-amber-400 rounded-full" 
                style={{ width: `${tests.length > 0 ? (stats.collecting / tests.length) * 100 : 0}%` }}
              ></div>
            </div>
          </div>
          <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
            <div className="flex items-center justify-center mb-2">
              <div className="p-2 bg-gray-200 dark:bg-gray-700 rounded-lg">
                <CheckCircle className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </div>
            </div>
            <div className="text-2xl font-semibold text-gray-900 dark:text-white mb-1">{stats.completed}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">Completed</div>
            <div className="h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gray-500 dark:bg-gray-500 rounded-full" 
                style={{ width: `${tests.length > 0 ? (stats.completed / tests.length) * 100 : 0}%` }}
              ></div>
            </div>
          </div>
          <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
            <div className="flex items-center justify-center mb-2">
              <div className="p-2 bg-gray-200 dark:bg-gray-700 rounded-lg">
                <FileText className="w-5 h-5 text-gray-500 dark:text-gray-500" />
              </div>
            </div>
            <div className="text-2xl font-semibold text-gray-900 dark:text-white mb-1">{stats.draft}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">Drafts</div>
            <div className="h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gray-400 dark:bg-gray-600 rounded-full" 
                style={{ width: `${tests.length > 0 ? (stats.draft / tests.length) * 100 : 0}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Tests */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800">
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
          <h2 className="text-sm font-medium text-gray-600 dark:text-gray-400">
            Your Tests
          </h2>
          {tests.length > 0 && (
            <Link
              href="/founder/tests"
              className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              View All
              <ChevronRight className="w-4 h-4" />
            </Link>
          )}
        </div>
        {tests.length === 0 ? (
          <div className="p-12 text-center">
            <div className="p-4 bg-gray-100 dark:bg-gray-800 rounded-xl inline-block mb-4">
              <TestTube className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Ready to Get Started?
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-sm mx-auto">
              Create your first test and receive instant feedback from real users around the world
            </p>
            <Link
              href="/founder/tests/create"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 font-medium rounded-lg hover:bg-gray-800 dark:hover:bg-gray-100 transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              Create Your First Test
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {tests.slice(0, 5).map((test) => (
              <div
                key={test.id}
                className="px-6 py-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
              >
                <div className="flex flex-col lg:flex-row justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        {test.title}
                      </h3>
                      <span
                        className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                          test.status === 'active' || test.status === 'collecting'
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                            : test.status === 'completed'
                            ? 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
                            : test.status === 'draft'
                            ? 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-500'
                            : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                        }`}
                      >
                        {test.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-2 line-clamp-1">
                      {test.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                      <div className="flex items-center gap-1">
                        <DollarSign className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span className="font-medium text-emerald-600 dark:text-emerald-400">
                          ${test.total_price}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <BarChart3 className="w-3.5 h-3.5" />
                        <span>{test.test_type}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{new Date(test.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/marketplace/${test.id}`}
                      className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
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

      {/* Quick Actions */}
      {tests.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <Link
            href="/founder/tests"
            className="group flex items-center gap-4 p-4 bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 hover:border-gray-200 dark:hover:border-gray-700 transition-all"
          >
            <div className="p-3 bg-gray-100 dark:bg-gray-800 rounded-lg group-hover:bg-gray-200 dark:group-hover:bg-gray-700 transition-colors">
              <TestTube className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </div>
            <span className="font-medium text-gray-900 dark:text-white">
              All Tests
            </span>
            <ChevronRight className="w-4 h-4 text-gray-400 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
          </Link>

          <Link
            href="/founder/analytics"
            className="group flex items-center gap-4 p-4 bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 hover:border-gray-200 dark:hover:border-gray-700 transition-all"
          >
            <div className="p-3 bg-gray-100 dark:bg-gray-800 rounded-lg group-hover:bg-gray-200 dark:group-hover:bg-gray-700 transition-colors">
              <BarChart3 className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </div>
            <span className="font-medium text-gray-900 dark:text-white">
              Analytics
            </span>
            <ChevronRight className="w-4 h-4 text-gray-400 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
          </Link>

          <Link
            href="/founder/tests/create"
            className="group flex items-center gap-4 p-4 bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 hover:border-gray-200 dark:hover:border-gray-700 transition-all"
          >
            <div className="p-3 bg-gray-100 dark:bg-gray-800 rounded-lg group-hover:bg-gray-200 dark:group-hover:bg-gray-700 transition-colors">
              <PlusCircle className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </div>
            <span className="font-medium text-gray-900 dark:text-white">
              Create Test
            </span>
            <ChevronRight className="w-4 h-4 text-gray-400 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
          </Link>
        </div>
      )}
    </div>
  )
}
