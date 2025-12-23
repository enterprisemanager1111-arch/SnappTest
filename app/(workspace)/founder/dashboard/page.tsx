'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase/client'
import { Project } from '@/lib/types/database.types'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { PlusCircle, TestTube, Clock, CheckCircle, XCircle, TrendingUp, Users, DollarSign, BarChart3, Eye, Zap, Award, Activity, ArrowUpRight, Calendar, FileText } from 'lucide-react'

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
      {/* Hero Header with Gradient Background */}
        <div className="relative mb-8 overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 p-8">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS1vcGFjaXR5PSIwLjA1IiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-30"></div>
          <div className="relative flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-white/20 backdrop-blur-sm rounded-lg">
                  <Zap className="w-6 h-6 text-white" />
                </div>
                <h1 className="text-4xl font-bold text-white">
                  Welcome back, {profile.full_name}
                </h1>
              </div>
              <p className="text-lg text-white/90 max-w-2xl">
                Create tests and get instant UX feedback from real users
              </p>
              <div className="flex items-center gap-4 mt-4">
                <div className="flex items-center gap-2 text-white/90">
                  <Award className="w-5 h-5" />
                  <span className="text-sm font-medium">{profile.subscription_tier?.toUpperCase() || 'FREE'} Plan</span>
                </div>
                <div className="flex items-center gap-2 text-white/90">
                  <Activity className="w-5 h-5" />
                  <span className="text-sm font-medium">{tests.length} Total Tests</span>
                </div>
              </div>
            </div>
            <Link
              href="/founder/tests/create"
              className="flex items-center gap-2 px-6 py-3 bg-white text-indigo-600 rounded-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 font-semibold shadow-xl"
            >
              <PlusCircle className="w-5 h-5" />
              Create New Test
            </Link>
          </div>
        </div>

        {/* Stats Grid with Modern Design */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="group bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-lg hover:shadow-2xl border border-gray-200 dark:border-gray-800 hover:border-green-500 dark:hover:border-green-500 transition-all duration-300 hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl shadow-lg group-hover:shadow-green-500/50 transition-all duration-300">
                <TestTube className="w-7 h-7 text-white" />
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">Active Tests</p>
                <div className="flex items-baseline gap-1 mt-1">
                  <p className="text-4xl font-bold text-gray-900 dark:text-white">
                    {stats.active}
                  </p>
                  <ArrowUpRight className="w-4 h-4 text-green-500" />
                </div>
              </div>
            </div>
            <div className="h-2 bg-green-100 dark:bg-green-900/30 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-green-500 to-emerald-600 transition-all duration-1000 ease-out"
                style={{ width: `${tests.length > 0 ? (stats.active / tests.length) * 100 : 0}%` }}
              ></div>
            </div>
          </div>

          <div className="group bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-lg hover:shadow-2xl border border-gray-200 dark:border-gray-800 hover:border-yellow-500 dark:hover:border-yellow-500 transition-all duration-300 hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-xl shadow-lg group-hover:shadow-yellow-500/50 transition-all duration-300">
                <Clock className="w-7 h-7 text-white" />
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">Collecting</p>
                <div className="flex items-baseline gap-1 mt-1">
                  <p className="text-4xl font-bold text-gray-900 dark:text-white">
                    {stats.collecting}
                  </p>
                  <Activity className="w-4 h-4 text-yellow-500 animate-pulse" />
                </div>
              </div>
            </div>
            <div className="h-2 bg-yellow-100 dark:bg-yellow-900/30 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-yellow-500 to-orange-600 transition-all duration-1000 ease-out"
                style={{ width: `${tests.length > 0 ? (stats.collecting / tests.length) * 100 : 0}%` }}
              ></div>
            </div>
          </div>

          <div className="group bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-lg hover:shadow-2xl border border-gray-200 dark:border-gray-800 hover:border-blue-500 dark:hover:border-blue-500 transition-all duration-300 hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg group-hover:shadow-blue-500/50 transition-all duration-300">
                <CheckCircle className="w-7 h-7 text-white" />
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">Completed</p>
                <div className="flex items-baseline gap-1 mt-1">
                  <p className="text-4xl font-bold text-gray-900 dark:text-white">
                    {stats.completed}
                  </p>
                  <CheckCircle className="w-4 h-4 text-blue-500" />
                </div>
              </div>
            </div>
            <div className="h-2 bg-blue-100 dark:bg-blue-900/30 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 transition-all duration-1000 ease-out"
                style={{ width: `${tests.length > 0 ? (stats.completed / tests.length) * 100 : 0}%` }}
              ></div>
            </div>
          </div>

          <div className="group bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-lg hover:shadow-2xl border border-gray-200 dark:border-gray-800 hover:border-gray-500 dark:hover:border-gray-500 transition-all duration-300 hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-gradient-to-br from-gray-500 to-gray-700 rounded-xl shadow-lg group-hover:shadow-gray-500/50 transition-all duration-300">
                <FileText className="w-7 h-7 text-white" />
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">Drafts</p>
                <div className="flex items-baseline gap-1 mt-1">
                  <p className="text-4xl font-bold text-gray-900 dark:text-white">
                    {stats.draft}
                  </p>
                  <XCircle className="w-4 h-4 text-gray-500" />
                </div>
              </div>
            </div>
            <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-gray-500 to-gray-700 transition-all duration-1000 ease-out"
                style={{ width: `${tests.length > 0 ? (stats.draft / tests.length) * 100 : 0}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Insights Cards with Enhanced Design */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Subscription Info */}
          <div className="relative overflow-hidden bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-1 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
            <div className="bg-white dark:bg-gray-900 p-6 rounded-[14px] h-full">
              <div className="flex items-start gap-4 mb-6">
                <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg">
                  <TrendingUp className="w-7 h-7 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-2">
                    Current Plan: {profile.subscription_tier?.toUpperCase() || 'FREE'}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Upgrade to unlock unlimited tests and priority responses
                  </p>
                </div>
              </div>
              <div className="space-y-3 mb-6">
                <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Tests Created</span>
                  <span className="text-lg font-bold text-gray-900 dark:text-white">{tests.length}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Plan Status</span>
                  <span className="text-sm font-semibold text-green-600 dark:text-green-400">Active</span>
                </div>
              </div>
              <Link
                href="/founder/subscription"
                className="block w-full text-center px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-xl hover:shadow-xl hover:scale-105 transition-all duration-300"
              >
                Manage Subscription
              </Link>
            </div>
          </div>

          {/* Progress & Analytics */}
          <div className="relative overflow-hidden bg-gradient-to-br from-emerald-500 via-green-500 to-teal-500 p-1 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
            <div className="bg-white dark:bg-gray-900 p-6 rounded-[14px] h-full">
              <div className="flex items-start gap-4 mb-6">
                <div className="p-3 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl shadow-lg">
                  <BarChart3 className="w-7 h-7 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-green-600 bg-clip-text text-transparent mb-2">
                    Testing Progress
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {stats.active + stats.collecting} tests currently in progress
                  </p>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Completion Rate</span>
                    <span className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-green-600 bg-clip-text text-transparent">
                      {tests.length > 0 ? Math.round((stats.completed / tests.length) * 100) : 0}%
                    </span>
                  </div>
                  <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-emerald-600 via-green-600 to-teal-600 transition-all duration-1000 ease-out shadow-lg" 
                      style={{ width: `${tests.length > 0 ? (stats.completed / tests.length) * 100 : 0}%` }}
                    ></div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3 pt-4">
                  <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                    <div className="text-xl font-bold text-gray-900 dark:text-white">{stats.active}</div>
                    <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">Active</div>
                  </div>
                  <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                    <div className="text-xl font-bold text-gray-900 dark:text-white">{stats.collecting}</div>
                    <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">Collecting</div>
                  </div>
                  <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                    <div className="text-xl font-bold text-gray-900 dark:text-white">{stats.completed}</div>
                    <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">Done</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Test Activity Visualization */}
        <div className="bg-white dark:bg-gray-900 p-8 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-xl mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Test Status Distribution</h3>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600 dark:text-gray-400">Total</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">{tests.length}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl opacity-0 group-hover:opacity-10 transition-opacity"></div>
              <div className="relative text-center p-6 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-2xl border-2 border-green-200 dark:border-green-800 hover:border-green-500 dark:hover:border-green-500 transition-all">
                <div className="inline-flex p-3 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl mb-3 shadow-lg">
                  <TestTube className="w-6 h-6 text-white" />
                </div>
                <div className="text-4xl font-bold text-green-600 dark:text-green-400 mb-2">{stats.active}</div>
                <div className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-3">Active</div>
                <div className="h-2 bg-green-200 dark:bg-green-900/40 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-green-500 to-emerald-600 transition-all duration-1000 ease-out" 
                    style={{ width: `${tests.length > 0 ? (stats.active / tests.length) * 100 : 0}%` }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                  {tests.length > 0 ? Math.round((stats.active / tests.length) * 100) : 0}%
                </p>
              </div>
            </div>
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-2xl opacity-0 group-hover:opacity-10 transition-opacity"></div>
              <div className="relative text-center p-6 bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 rounded-2xl border-2 border-yellow-200 dark:border-yellow-800 hover:border-yellow-500 dark:hover:border-yellow-500 transition-all">
                <div className="inline-flex p-3 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-xl mb-3 shadow-lg">
                  <Clock className="w-6 h-6 text-white" />
                </div>
                <div className="text-4xl font-bold text-yellow-600 dark:text-yellow-400 mb-2">{stats.collecting}</div>
                <div className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-3">Collecting</div>
                <div className="h-2 bg-yellow-200 dark:bg-yellow-900/40 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-yellow-500 to-orange-600 transition-all duration-1000 ease-out" 
                    style={{ width: `${tests.length > 0 ? (stats.collecting / tests.length) * 100 : 0}%` }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                  {tests.length > 0 ? Math.round((stats.collecting / tests.length) * 100) : 0}%
                </p>
              </div>
            </div>
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl opacity-0 group-hover:opacity-10 transition-opacity"></div>
              <div className="relative text-center p-6 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl border-2 border-blue-200 dark:border-blue-800 hover:border-blue-500 dark:hover:border-blue-500 transition-all">
                <div className="inline-flex p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl mb-3 shadow-lg">
                  <CheckCircle className="w-6 h-6 text-white" />
                </div>
                <div className="text-4xl font-bold text-blue-600 dark:text-blue-400 mb-2">{stats.completed}</div>
                <div className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-3">Completed</div>
                <div className="h-2 bg-blue-200 dark:bg-blue-900/40 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 transition-all duration-1000 ease-out" 
                    style={{ width: `${tests.length > 0 ? (stats.completed / tests.length) * 100 : 0}%` }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                  {tests.length > 0 ? Math.round((stats.completed / tests.length) * 100) : 0}%
                </p>
              </div>
            </div>
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-br from-gray-500 to-gray-700 rounded-2xl opacity-0 group-hover:opacity-10 transition-opacity"></div>
              <div className="relative text-center p-6 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 rounded-2xl border-2 border-gray-200 dark:border-gray-700 hover:border-gray-500 dark:hover:border-gray-500 transition-all">
                <div className="inline-flex p-3 bg-gradient-to-br from-gray-500 to-gray-700 rounded-xl mb-3 shadow-lg">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <div className="text-4xl font-bold text-gray-600 dark:text-gray-400 mb-2">{stats.draft}</div>
                <div className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-3">Drafts</div>
                <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-gray-500 to-gray-700 transition-all duration-1000 ease-out" 
                    style={{ width: `${tests.length > 0 ? (stats.draft / tests.length) * 100 : 0}%` }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                  {tests.length > 0 ? Math.round((stats.draft / tests.length) * 100) : 0}%
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Tests */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg">
                <TestTube className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Your Tests
              </h2>
            </div>
            {tests.length > 0 && (
              <Link
                href="/founder/tests"
                className="flex items-center gap-2 px-4 py-2 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg transition-colors font-medium"
              >
                View All
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            )}
          </div>
          {tests.length === 0 ? (
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-800 p-16 text-center">
              <div className="max-w-md mx-auto">
                <div className="inline-flex p-6 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl mb-6 shadow-2xl">
                  <TestTube className="w-16 h-16 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
                  Ready to Get Started?
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-8 text-lg">
                  Create your first test and receive instant feedback from real users around the world
                </p>
                <Link
                  href="/founder/tests/create"
                  className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-xl hover:shadow-2xl hover:scale-105 transition-all duration-300"
                >
                  <PlusCircle className="w-6 h-6" />
                  Create Your First Test
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid gap-4">
              {tests.map((test) => (
                <div
                  key={test.id}
                  className="group bg-white dark:bg-gray-900 rounded-2xl shadow-lg hover:shadow-2xl p-6 border border-gray-200 dark:border-gray-800 hover:border-indigo-500 dark:hover:border-indigo-500 transition-all duration-300 hover:-translate-y-1"
                >
                  <div className="flex flex-col lg:flex-row justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-start gap-3 mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3">
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                              {test.title}
                            </h3>
                            <span
                              className={`px-3 py-1 text-xs font-bold rounded-full ${
                                test.status === 'active' || test.status === 'collecting'
                                  ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg'
                                  : test.status === 'completed'
                                  ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg'
                                  : test.status === 'draft'
                                  ? 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                                  : 'bg-gradient-to-r from-red-500 to-pink-600 text-white shadow-lg'
                              }`}
                            >
                              {test.status}
                            </span>
                          </div>
                          <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                            {test.description}
                          </p>
                          <div className="flex flex-wrap items-center gap-4 text-sm">
                            <div className="flex items-center gap-2 px-3 py-2 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                              <DollarSign className="w-4 h-4 text-green-600" />
                              <span className="font-bold text-green-600 dark:text-green-400">
                                ${test.total_price}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                              <BarChart3 className="w-4 h-4 text-blue-600" />
                              <span className="text-gray-700 dark:text-gray-300 font-medium">{test.test_type}</span>
                            </div>
                            <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                              <Calendar className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                              <span className="text-gray-600 dark:text-gray-400">
                                {new Date(test.created_at).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex lg:flex-col gap-2">
                      <Link
                        href={`/marketplace/${test.id}`}
                        className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:shadow-xl hover:scale-105 rounded-xl transition-all duration-300 font-semibold"
                      >
                        <Eye className="w-5 h-5" />
                        <span>View Details</span>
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

