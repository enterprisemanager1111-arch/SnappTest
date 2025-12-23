'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Users,
  TestTube,
  DollarSign,
  TrendingUp,
  UserCheck,
  UserCog,
  Clock,
  CheckCircle,
  AlertCircle,
  Activity,
  CreditCard,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react'

interface DashboardStats {
  totalUsers: number
  totalFounders: number
  totalTesters: number
  totalAdmins: number
  totalTests: number
  activeTests: number
  completedTests: number
  totalTransactions: number
  totalRevenue: number
  totalPayouts: number
  pendingPayouts: number
  recentActivity: ActivityItem[]
}

interface ActivityItem {
  id: string
  type: 'user_signup' | 'test_created' | 'test_completed' | 'payout_completed'
  description: string
  timestamp: string
  user_email?: string
}

export default function AdminDashboard() {
  const { user, profile, loading: authLoading } = useAuth()
  const router = useRouter()
  const [stats, setStats] = useState<DashboardStats | null>(null)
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
      fetchDashboardStats()
    }
  }, [user, profile, authLoading, router, timeRange])

  const fetchDashboardStats = async () => {
    try {
      setLoading(true)

      // Fetch user counts
      const { count: totalUsers } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })

      const { count: totalFounders } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'founder')

      const { count: totalTesters } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'tester')

      const { count: totalAdmins } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'admin')

      // Fetch test counts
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

      // Fetch transaction data
      const { count: totalTransactions } = await supabase
        .from('transactions')
        .select('*', { count: 'exact', head: true })

      const { data: revenueData } = await supabase
        .from('transactions')
        .select('amount')
        .in('transaction_type', ['test_payment', 'subscription', 'credit_purchase'])
        .eq('status', 'completed')

      const totalRevenue = revenueData?.reduce((sum, t) => sum + (t.amount || 0), 0) || 0

      const { data: payoutsData } = await supabase
        .from('transactions')
        .select('amount')
        .eq('transaction_type', 'tester_payout')
        .eq('status', 'completed')

      const totalPayouts = payoutsData?.reduce((sum, t) => sum + (t.amount || 0), 0) || 0

      const { count: pendingPayouts } = await supabase
        .from('transactions')
        .select('*', { count: 'exact', head: true })
        .eq('transaction_type', 'tester_payout')
        .in('status', ['pending', 'processing'])

      // Fetch recent activity
      const daysAgo = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90
      const cutoffDate = new Date()
      cutoffDate.setDate(cutoffDate.getDate() - daysAgo)

      const { data: recentUsers } = await supabase
        .from('profiles')
        .select('id, email, full_name, role, created_at')
        .gte('created_at', cutoffDate.toISOString())
        .order('created_at', { ascending: false })
        .limit(5)

      const { data: recentTests } = await supabase
        .from('tests')
        .select('id, title, status, created_at, completed_at')
        .gte('created_at', cutoffDate.toISOString())
        .order('created_at', { ascending: false })
        .limit(5)

      const recentActivity: ActivityItem[] = []

      recentUsers?.forEach((user) => {
        recentActivity.push({
          id: `user-${user.id}`,
          type: 'user_signup',
          description: `${user.full_name} joined as ${user.role}`,
          timestamp: user.created_at,
          user_email: user.email,
        })
      })

      recentTests?.forEach((test) => {
        if (test.status === 'completed' && test.completed_at) {
          recentActivity.push({
            id: `test-completed-${test.id}`,
            type: 'test_completed',
            description: `Test "${test.title}" was completed`,
            timestamp: test.completed_at,
          })
        } else {
          recentActivity.push({
            id: `test-created-${test.id}`,
            type: 'test_created',
            description: `New test "${test.title}" was created`,
            timestamp: test.created_at,
          })
        }
      })

      recentActivity.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())

      setStats({
        totalUsers: totalUsers || 0,
        totalFounders: totalFounders || 0,
        totalTesters: totalTesters || 0,
        totalAdmins: totalAdmins || 0,
        totalTests: totalTests || 0,
        activeTests: activeTests || 0,
        completedTests: completedTests || 0,
        totalTransactions: totalTransactions || 0,
        totalRevenue,
        totalPayouts,
        pendingPayouts: pendingPayouts || 0,
        recentActivity: recentActivity.slice(0, 10),
      })
    } catch (error) {
      console.error('Error fetching dashboard stats:', error)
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

  if (!user || profile?.role !== 'admin') {
    return null
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(dateString))
  }

  const getActivityIcon = (type: ActivityItem['type']) => {
    switch (type) {
      case 'user_signup':
        return <UserCheck className="w-5 h-5 text-green-600" />
      case 'test_created':
        return <TestTube className="w-5 h-5 text-blue-600" />
      case 'test_completed':
        return <CheckCircle className="w-5 h-5 text-indigo-600" />
      case 'payout_completed':
        return <DollarSign className="w-5 h-5 text-emerald-600" />
      default:
        return <Activity className="w-5 h-5 text-gray-600" />
    }
  }

  return (
    <div className="w-full">
      {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                Admin Dashboard
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-400">
                Monitor and manage the entire platform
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

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Users */}
          <Link href="/admin/users">
            <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 hover:shadow-lg transition-shadow cursor-pointer">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg flex items-center justify-center">
                  <Users className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                </div>
                <ArrowUpRight className="w-5 h-5 text-gray-400" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                {stats?.totalUsers}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Users</p>
              <div className="mt-4 flex items-center gap-4 text-xs">
                <span className="text-gray-600 dark:text-gray-400">
                  {stats?.totalFounders} Founders
                </span>
                <span className="text-gray-600 dark:text-gray-400">
                  {stats?.totalTesters} Testers
                </span>
              </div>
            </div>
          </Link>

          {/* Total Tests */}
          <Link href="/admin/tests">
            <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 hover:shadow-lg transition-shadow cursor-pointer">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                  <TestTube className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <ArrowUpRight className="w-5 h-5 text-gray-400" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                {stats?.totalTests}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Tests</p>
              <div className="mt-4 flex items-center gap-4 text-xs">
                <span className="text-green-600 dark:text-green-400">
                  {stats?.activeTests} Active
                </span>
                <span className="text-gray-600 dark:text-gray-400">
                  {stats?.completedTests} Completed
                </span>
              </div>
            </div>
          </Link>

          {/* Revenue */}
          <Link href="/admin/transactions">
            <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 hover:shadow-lg transition-shadow cursor-pointer">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                </div>
                <ArrowUpRight className="w-5 h-5 text-gray-400" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                {formatCurrency(stats?.totalRevenue || 0)}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Revenue</p>
              <div className="mt-4 flex items-center gap-2 text-xs text-green-600 dark:text-green-400">
                <TrendingUp className="w-4 h-4" />
                <span>Platform earnings</span>
              </div>
            </div>
          </Link>

          {/* Payouts */}
          <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                <CreditCard className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
              {formatCurrency(stats?.totalPayouts || 0)}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">Total Payouts</p>
            <div className="mt-4 flex items-center gap-2 text-xs">
              <span className="text-orange-600 dark:text-orange-400">
                {stats?.pendingPayouts} Pending
              </span>
            </div>
          </div>
        </div>

        {/* Platform Health & Metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-900/20 dark:to-blue-900/20 p-6 rounded-xl border border-indigo-200 dark:border-indigo-800 hover:shadow-lg transition-all">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-indigo-100 dark:bg-indigo-900/40 rounded-lg">
                <UserCog className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Admin Users</h3>
            </div>
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-bold text-gray-900 dark:text-white">
                {stats?.totalAdmins}
              </p>
              <span className="text-sm text-gray-600 dark:text-gray-400">active admins</span>
            </div>
            <div className="mt-3 h-2 bg-indigo-200 dark:bg-indigo-900/40 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-indigo-600 to-blue-600" style={{ width: '100%' }}></div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 p-6 rounded-xl border border-blue-200 dark:border-blue-800 hover:shadow-lg transition-all">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/40 rounded-lg">
                <Activity className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Total Transactions</h3>
            </div>
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-bold text-gray-900 dark:text-white">
                {stats?.totalTransactions}
              </p>
              <span className="text-sm text-green-600 dark:text-green-400 font-medium">↑ Processing</span>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-3">
              {formatCurrency((stats?.totalRevenue || 0) + (stats?.totalPayouts || 0))} in total volume
            </p>
          </div>

          <div className="bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20 p-6 rounded-xl border border-emerald-200 dark:border-emerald-800 hover:shadow-lg transition-all">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-emerald-100 dark:bg-emerald-900/40 rounded-lg">
                <Clock className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Active Tests</h3>
            </div>
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-bold text-gray-900 dark:text-white">
                {stats?.activeTests}
              </p>
              <span className="text-sm text-gray-600 dark:text-gray-400">live now</span>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-emerald-600 to-green-600 transition-all duration-500" 
                  style={{ width: `${stats?.totalTests ? (stats.activeTests / stats.totalTests) * 100 : 0}%` }}
                ></div>
              </div>
              <span className="text-xs text-gray-600 dark:text-gray-400">
                {stats?.totalTests ? Math.round((stats.activeTests / stats.totalTests) * 100) : 0}%
              </span>
            </div>
          </div>
        </div>

        {/* User Distribution Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">User Distribution</h3>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-indigo-600 rounded-full"></div>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Founders</span>
                  </div>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">
                    {stats?.totalFounders} ({stats?.totalUsers ? Math.round((stats.totalFounders / stats.totalUsers) * 100) : 0}%)
                  </span>
                </div>
                <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-indigo-600 to-indigo-500 transition-all duration-500" 
                    style={{ width: `${stats?.totalUsers ? (stats.totalFounders / stats.totalUsers) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>
              
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Testers</span>
                  </div>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">
                    {stats?.totalTesters} ({stats?.totalUsers ? Math.round((stats.totalTesters / stats.totalUsers) * 100) : 0}%)
                  </span>
                </div>
                <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-blue-600 to-blue-500 transition-all duration-500" 
                    style={{ width: `${stats?.totalUsers ? (stats.totalTesters / stats.totalUsers) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>
              
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-purple-600 rounded-full"></div>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Admins</span>
                  </div>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">
                    {stats?.totalAdmins} ({stats?.totalUsers ? Math.round((stats.totalAdmins / stats.totalUsers) * 100) : 0}%)
                  </span>
                </div>
                <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-purple-600 to-purple-500 transition-all duration-500" 
                    style={{ width: `${stats?.totalUsers ? (stats.totalAdmins / stats.totalUsers) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Test Status Overview</h3>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Completed</span>
                  </div>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">
                    {stats?.completedTests}
                  </span>
                </div>
                <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-green-600 to-green-500 transition-all duration-500" 
                    style={{ width: `${stats?.totalTests ? (stats.completedTests / stats.totalTests) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>
              
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-blue-600" />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Active</span>
                  </div>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">
                    {stats?.activeTests}
                  </span>
                </div>
                <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-blue-600 to-blue-500 transition-all duration-500" 
                    style={{ width: `${stats?.totalTests ? (stats.activeTests / stats.totalTests) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-200 dark:border-gray-800">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Platform Health Score</span>
                  <span className="text-2xl font-bold text-green-600 dark:text-green-400">
                    {stats?.totalTests ? Math.round(((stats.completedTests + stats.activeTests) / stats.totalTests) * 100) : 0}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800">
          <div className="p-6 border-b border-gray-200 dark:border-gray-800">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Recent Activity
            </h2>
          </div>
          <div className="divide-y divide-gray-200 dark:divide-gray-800">
            {stats?.recentActivity.length === 0 ? (
              <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                No recent activity
              </div>
            ) : (
              stats?.recentActivity.map((activity) => (
                <div
                  key={activity.id}
                  className="p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex-shrink-0">
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {activity.description}
                      </p>
                      {activity.user_email && (
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {activity.user_email}
                        </p>
                      )}
                    </div>
                    <div className="flex-shrink-0">
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {formatDate(activity.timestamp)}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            href="/admin/users"
            className="flex items-center gap-3 p-4 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/30 transition-colors"
          >
            <Users className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <span className="font-semibold text-indigo-900 dark:text-indigo-300">
              Manage Users
            </span>
          </Link>

          <Link
            href="/admin/tests"
            className="flex items-center gap-3 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
          >
            <TestTube className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <span className="font-semibold text-blue-900 dark:text-blue-300">
              View All Tests
            </span>
          </Link>

          <Link
            href="/admin/analytics"
            className="flex items-center gap-3 p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg hover:bg-emerald-100 dark:hover:bg-emerald-900/30 transition-colors"
          >
            <TrendingUp className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span className="font-semibold text-emerald-900 dark:text-emerald-300">
              View Analytics
            </span>
          </Link>
        </div>
    </div>
  )
}
