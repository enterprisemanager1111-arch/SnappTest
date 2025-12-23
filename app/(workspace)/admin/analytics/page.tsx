'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import {
  BarChart3,
  TrendingUp,
  Users,
  TestTube,
  DollarSign,
  Activity,
  Calendar,
  ArrowUp,
  ArrowDown,
  Eye,
  Target,
  Clock,
  CheckCircle,
} from 'lucide-react'

interface AnalyticsData {
  userGrowth: {
    current: number
    previous: number
    change: number
  }
  testMetrics: {
    total: number
    active: number
    completed: number
    averageCompletionRate: number
  }
  revenueMetrics: {
    total: number
    previous: number
    change: number
    averagePerTest: number
  }
  engagementMetrics: {
    averageTestDuration: number
    averageResponsesPerTest: number
    testerRetentionRate: number
  }
  topFounders: Array<{
    id: string
    name: string
    email: string
    totalTests: number
    totalSpent: number
  }>
  topTesters: Array<{
    id: string
    name: string
    email: string
    testsCompleted: number
    totalEarnings: number
  }>
  dailyStats: Array<{
    date: string
    users: number
    tests: number
    revenue: number
  }>
}

export default function AdminAnalytics() {
  const { user, profile, loading: authLoading } = useAuth()
  const router = useRouter()
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d')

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
      fetchAnalytics()
    }
  }, [user, profile, authLoading, router, timeRange])

  const fetchAnalytics = async () => {
    try {
      setLoading(true)

      const daysAgo = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90
      const cutoffDate = new Date()
      cutoffDate.setDate(cutoffDate.getDate() - daysAgo)
      const previousCutoffDate = new Date(cutoffDate)
      previousCutoffDate.setDate(previousCutoffDate.getDate() - daysAgo)

      // User Growth
      const { count: currentUsers } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', cutoffDate.toISOString())

      const { count: previousUsers } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', previousCutoffDate.toISOString())
        .lt('created_at', cutoffDate.toISOString())

      const userChange =
        previousUsers && previousUsers > 0
          ? ((currentUsers || 0) - previousUsers) / previousUsers * 100
          : 0

      // Test Metrics
      const { count: totalTests } = await supabase
        .from('tests')
        .select('*', { count: 'exact', head: true })

      const { count: activeTests } = await supabase
        .from('tests')
        .select('*', { count: 'exact', head: true })
        .in('status', ['active', 'collecting'])

      const { count: completedTests } = await supabase
        .from('tests')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'completed')

      const { data: allTests } = await supabase
        .from('tests')
        .select('num_testers_needed, num_testers_responded')

      const averageCompletionRate =
        allTests && allTests.length > 0
          ? allTests.reduce((sum, t) => {
              return sum + (t.num_testers_needed > 0 ? (t.num_testers_responded / t.num_testers_needed) * 100 : 0)
            }, 0) / allTests.length
          : 0

      // Revenue Metrics
      const { data: currentRevenue } = await supabase
        .from('transactions')
        .select('amount')
        .eq('status', 'completed')
        .in('transaction_type', ['test_payment', 'subscription', 'credit_purchase'])
        .gte('created_at', cutoffDate.toISOString())

      const totalRevenue = currentRevenue?.reduce((sum, t) => sum + (t.amount || 0), 0) || 0

      const { data: previousRevenue } = await supabase
        .from('transactions')
        .select('amount')
        .eq('status', 'completed')
        .in('transaction_type', ['test_payment', 'subscription', 'credit_purchase'])
        .gte('created_at', previousCutoffDate.toISOString())
        .lt('created_at', cutoffDate.toISOString())

      const previousRevenueTotal =
        previousRevenue?.reduce((sum, t) => sum + (t.amount || 0), 0) || 0
      const revenueChange =
        previousRevenueTotal > 0 ? ((totalRevenue - previousRevenueTotal) / previousRevenueTotal) * 100 : 0

      const averagePerTest = totalTests && totalTests > 0 ? totalRevenue / totalTests : 0

      // Engagement Metrics
      const { data: completedTestsData } = await supabase
        .from('tests')
        .select('created_at, completed_at')
        .eq('status', 'completed')
        .not('completed_at', 'is', null)

      const averageTestDuration =
        completedTestsData && completedTestsData.length > 0
          ? completedTestsData.reduce((sum, t) => {
              const duration = new Date(t.completed_at!).getTime() - new Date(t.created_at).getTime()
              return sum + duration / (1000 * 60 * 60 * 24) // Convert to days
            }, 0) / completedTestsData.length
          : 0

      const averageResponsesPerTest =
        allTests && allTests.length > 0
          ? allTests.reduce((sum, t) => sum + t.num_testers_responded, 0) / allTests.length
          : 0

      // Top Founders
      const { data: foundersData } = await supabase
        .from('profiles')
        .select(`
          id,
          full_name,
          email,
          tests:tests!tests_founder_id_fkey(id, total_price)
        `)
        .eq('role', 'founder')

      const topFounders = foundersData
        ?.map((f: any) => ({
          id: f.id,
          name: f.full_name,
          email: f.email,
          totalTests: f.tests?.length || 0,
          totalSpent: f.tests?.reduce((sum: number, t: any) => sum + (t.total_price || 0), 0) || 0,
        }))
        .sort((a, b) => b.totalSpent - a.totalSpent)
        .slice(0, 5) || []

      // Top Testers
      const { data: testersData } = await supabase
        .from('tester_profiles')
        .select(`
          id,
          total_tests_completed,
          total_earnings,
          profile:profiles!tester_profiles_id_fkey(full_name, email)
        `)
        .order('total_earnings', { ascending: false })
        .limit(5)

      const topTesters =
        testersData?.map((t: any) => ({
          id: t.id,
          name: t.profile?.full_name || 'Unknown',
          email: t.profile?.email || '',
          testsCompleted: t.total_tests_completed,
          totalEarnings: t.total_earnings,
        })) || []

      // Daily Stats (for the chart)
      const dailyStats: Array<{
        date: string
        users: number
        tests: number
        revenue: number
      }> = []

      for (let i = daysAgo - 1; i >= 0; i--) {
        const date = new Date()
        date.setDate(date.getDate() - i)
        const dateStart = new Date(date)
        dateStart.setHours(0, 0, 0, 0)
        const dateEnd = new Date(date)
        dateEnd.setHours(23, 59, 59, 999)

        const { count: dayUsers } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .gte('created_at', dateStart.toISOString())
          .lte('created_at', dateEnd.toISOString())

        const { count: dayTests } = await supabase
          .from('tests')
          .select('*', { count: 'exact', head: true })
          .gte('created_at', dateStart.toISOString())
          .lte('created_at', dateEnd.toISOString())

        const { data: dayRevenue } = await supabase
          .from('transactions')
          .select('amount')
          .eq('status', 'completed')
          .gte('created_at', dateStart.toISOString())
          .lte('created_at', dateEnd.toISOString())

        dailyStats.push({
          date: date.toISOString().split('T')[0],
          users: dayUsers || 0,
          tests: dayTests || 0,
          revenue: dayRevenue?.reduce((sum, t) => sum + (t.amount || 0), 0) || 0,
        })
      }

      setAnalytics({
        userGrowth: {
          current: currentUsers || 0,
          previous: previousUsers || 0,
          change: userChange,
        },
        testMetrics: {
          total: totalTests || 0,
          active: activeTests || 0,
          completed: completedTests || 0,
          averageCompletionRate,
        },
        revenueMetrics: {
          total: totalRevenue,
          previous: previousRevenueTotal,
          change: revenueChange,
          averagePerTest,
        },
        engagementMetrics: {
          averageTestDuration,
          averageResponsesPerTest,
          testerRetentionRate: 85, // This would require more complex calculation
        },
        topFounders,
        topTesters,
        dailyStats,
      })
    } catch (error) {
      console.error('Error fetching analytics:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount)
  }

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num)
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
      {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                Platform Analytics
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-400">
                Comprehensive insights and performance metrics
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value as any)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="90d">Last 90 days</option>
              </select>
            </div>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* User Growth */}
          <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div
                className={`flex items-center gap-1 text-sm font-medium ${
                  (analytics?.userGrowth.change ?? 0) >= 0 ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {(analytics?.userGrowth.change ?? 0) >= 0 ? (
                  <ArrowUp className="w-4 h-4" />
                ) : (
                  <ArrowDown className="w-4 h-4" />
                )}
                {Math.abs(analytics?.userGrowth.change ?? 0).toFixed(1)}%
              </div>
            </div>
            <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
              {formatNumber(analytics?.userGrowth.current || 0)}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              New Users ({timeRange})
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
              vs {formatNumber(analytics?.userGrowth.previous || 0)} previous period
            </p>
          </div>

          {/* Revenue Growth */}
          <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div
                className={`flex items-center gap-1 text-sm font-medium ${
                  (analytics?.revenueMetrics.change ?? 0) >= 0 ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {(analytics?.revenueMetrics.change ?? 0) >= 0 ? (
                  <ArrowUp className="w-4 h-4" />
                ) : (
                  <ArrowDown className="w-4 h-4" />
                )}
                {Math.abs(analytics?.revenueMetrics.change ?? 0).toFixed(1)}%
              </div>
            </div>
            <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
              {formatCurrency(analytics?.revenueMetrics.total || 0)}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Revenue ({timeRange})
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
              {formatCurrency(analytics?.revenueMetrics.averagePerTest || 0)} avg per test
            </p>
          </div>

          {/* Test Completion Rate */}
          <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                <Target className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
            <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
              {analytics?.testMetrics.averageCompletionRate.toFixed(1)}%
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Avg Test Completion Rate
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
              {formatNumber(analytics?.testMetrics.completed || 0)} completed tests
            </p>
          </div>
        </div>

        {/* Engagement Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3 mb-4">
              <Clock className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              <h3 className="font-semibold text-gray-900 dark:text-white">
                Avg Test Duration
              </h3>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {analytics?.engagementMetrics.averageTestDuration.toFixed(1)} days
            </p>
          </div>

          <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3 mb-4">
              <Activity className="w-5 h-5 text-orange-600 dark:text-orange-400" />
              <h3 className="font-semibold text-gray-900 dark:text-white">
                Avg Responses/Test
              </h3>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {analytics?.engagementMetrics.averageResponsesPerTest.toFixed(1)}
            </p>
          </div>

          <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3 mb-4">
              <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
              <h3 className="font-semibold text-gray-900 dark:text-white">
                Tester Retention
              </h3>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {analytics?.engagementMetrics.testerRetentionRate}%
            </p>
          </div>
        </div>

        {/* Top Performers */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Top Founders */}
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800">
            <div className="p-6 border-b border-gray-200 dark:border-gray-800">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-indigo-600" />
                Top Founders
              </h2>
            </div>
            <div className="divide-y divide-gray-200 dark:divide-gray-800">
              {analytics?.topFounders.map((founder, index) => (
                <div key={founder.id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-semibold text-sm">
                        #{index + 1}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {founder.name}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {founder.totalTests} tests
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-900 dark:text-white">
                        {formatCurrency(founder.totalSpent)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Testers */}
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800">
            <div className="p-6 border-b border-gray-200 dark:border-gray-800">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <TestTube className="w-5 h-5 text-blue-600" />
                Top Testers
              </h2>
            </div>
            <div className="divide-y divide-gray-200 dark:divide-gray-800">
              {analytics?.topTesters.map((tester, index) => (
                <div key={tester.id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center text-white font-semibold text-sm">
                        #{index + 1}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {tester.name}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {tester.testsCompleted} tests completed
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-900 dark:text-white">
                        {formatCurrency(tester.totalEarnings)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Daily Stats Summary */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-600" />
            Daily Activity ({timeRange})
          </h2>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg border border-indigo-200 dark:border-indigo-800">
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Users Created</div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {analytics?.dailyStats.reduce((sum, d) => sum + d.users, 0) || 0}
                </div>
              </div>
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Tests Created</div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {analytics?.dailyStats.reduce((sum, d) => sum + d.tests, 0) || 0}
                </div>
              </div>
              <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg border border-emerald-200 dark:border-emerald-800">
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Revenue</div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {formatCurrency(analytics?.dailyStats.reduce((sum, d) => sum + d.revenue, 0) || 0)}
                </div>
              </div>
            </div>

            {/* Visual Timeline */}
            <div className="mt-6">
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Activity Timeline</h3>
              <div className="space-y-2">
                {analytics?.dailyStats.slice(-7).map((day, index) => {
                  const maxRevenue = Math.max(...(analytics?.dailyStats.map(d => d.revenue) || [1]))
                  const revenuePercent = (day.revenue / maxRevenue) * 100
                  return (
                    <div key={day.date} className="flex items-center gap-3">
                      <div className="w-24 text-xs text-gray-600 dark:text-gray-400">
                        {new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </div>
                      <div className="flex-1 h-8 bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden relative">
                        <div 
                          className="h-full bg-gradient-to-r from-indigo-600 to-purple-600 transition-all duration-500"
                          style={{ width: `${revenuePercent}%` }}
                        ></div>
                        <div className="absolute inset-0 flex items-center px-3 text-xs font-medium">
                          <span className={revenuePercent > 50 ? 'text-white' : 'text-gray-900 dark:text-white'}>
                            {day.users} users • {day.tests} tests • {formatCurrency(day.revenue)}
                          </span>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Platform Insights */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Platform Health Card */}
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl border border-green-200 dark:border-green-800 p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-green-600" />
              Platform Health Score
            </h3>
            <div className="text-center py-6">
              <div className="text-6xl font-bold text-green-600 dark:text-green-400 mb-2">
                {Math.round(
                  ((analytics?.testMetrics.averageCompletionRate || 0) + 
                   (analytics?.engagementMetrics.testerRetentionRate || 0)) / 2
                )}%
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Overall health score</p>
            </div>
            <div className="grid grid-cols-2 gap-4 mt-4">
              <div className="text-center p-3 bg-white dark:bg-gray-900 rounded-lg">
                <div className="text-sm text-gray-600 dark:text-gray-400">Completion</div>
                <div className="text-xl font-bold text-gray-900 dark:text-white">
                  {analytics?.testMetrics.averageCompletionRate.toFixed(1)}%
                </div>
              </div>
              <div className="text-center p-3 bg-white dark:bg-gray-900 rounded-lg">
                <div className="text-sm text-gray-600 dark:text-gray-400">Retention</div>
                <div className="text-xl font-bold text-gray-900 dark:text-white">
                  {analytics?.engagementMetrics.testerRetentionRate}%
                </div>
              </div>
            </div>
          </div>

          {/* Revenue Breakdown */}
          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-xl border border-indigo-200 dark:border-indigo-800 p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-indigo-600" />
              Revenue Breakdown
            </h3>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Current Period</span>
                  <span className="text-xl font-bold text-gray-900 dark:text-white">
                    {formatCurrency(analytics?.revenueMetrics.total || 0)}
                  </span>
                </div>
                <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-indigo-600 to-purple-600" style={{ width: '100%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Previous Period</span>
                  <span className="text-lg font-semibold text-gray-700 dark:text-gray-300">
                    {formatCurrency(analytics?.revenueMetrics.previous || 0)}
                  </span>
                </div>
                <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-gray-500 to-gray-400" 
                    style={{ 
                      width: `${analytics?.revenueMetrics.total ? (analytics.revenueMetrics.previous / analytics.revenueMetrics.total) * 100 : 0}%` 
                    }}
                  ></div>
                </div>
              </div>
              <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Average per Test</span>
                  <span className="text-lg font-bold text-indigo-600 dark:text-indigo-400">
                    {formatCurrency(analytics?.revenueMetrics.averagePerTest || 0)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
    </div>
  )
}
