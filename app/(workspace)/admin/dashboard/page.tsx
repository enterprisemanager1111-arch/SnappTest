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
  BarChart3,
  Zap,
  Award,
  Target,
  TrendingDown,
  ChevronRight,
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
        <div className="inline-block animate-spin rounded-full h-10 w-10 border-2 border-gray-300 border-t-gray-900 dark:border-gray-700 dark:border-t-gray-100"></div>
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
        return <UserCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
      case 'test_created':
        return <TestTube className="w-4 h-4 text-blue-600 dark:text-blue-400" />
      case 'test_completed':
        return <CheckCircle className="w-4 h-4 text-gray-600 dark:text-gray-400" />
      case 'payout_completed':
        return <DollarSign className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
      default:
        return <Activity className="w-4 h-4 text-gray-500" />
    }
  }

  return (
    <div className="w-full">
      {/* Clean Header */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
              Dashboard
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              Overview of platform performance and activity
            </p>
          </div>
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as any)}
            className="px-4 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-gray-100 focus:border-transparent transition-all"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Total Users */}
        <Link href="/admin/users" className="group">
          <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-100 dark:border-gray-800 hover:border-gray-200 dark:hover:border-gray-700 transition-all">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
                <Users className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <p className="text-2xl font-semibold text-gray-900 dark:text-white">
              {stats?.totalUsers}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Total Users</p>
            <div className="flex items-center gap-2 mt-3 text-xs text-gray-500 dark:text-gray-400">
              <span>{stats?.totalFounders} founders</span>
              <span className="text-gray-300 dark:text-gray-600">•</span>
              <span>{stats?.totalTesters} testers</span>
            </div>
          </div>
        </Link>

        {/* Total Tests */}
        <Link href="/admin/tests" className="group">
          <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-100 dark:border-gray-800 hover:border-gray-200 dark:hover:border-gray-700 transition-all">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
                <TestTube className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <p className="text-2xl font-semibold text-gray-900 dark:text-white">
              {stats?.totalTests}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Total Tests</p>
            <div className="flex items-center gap-2 mt-3 text-xs">
              <span className="text-emerald-600 dark:text-emerald-400">{stats?.activeTests} active</span>
              <span className="text-gray-300 dark:text-gray-600">•</span>
              <span className="text-gray-500 dark:text-gray-400">{stats?.completedTests} completed</span>
            </div>
          </div>
        </Link>

        {/* Revenue */}
        <Link href="/admin/transactions" className="group">
          <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-100 dark:border-gray-800 hover:border-gray-200 dark:hover:border-gray-700 transition-all">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
                <DollarSign className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <p className="text-2xl font-semibold text-emerald-600 dark:text-emerald-400">
              {formatCurrency(stats?.totalRevenue || 0)}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Total Revenue</p>
            <div className="flex items-center gap-1 mt-3 text-xs text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="w-3 h-3" />
              <span>Platform earnings</span>
            </div>
          </div>
        </Link>

        {/* Payouts */}
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-100 dark:border-gray-800">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
              <CreditCard className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </div>
          </div>
          <p className="text-2xl font-semibold text-gray-900 dark:text-white">
            {formatCurrency(stats?.totalPayouts || 0)}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Total Payouts</p>
          <div className="flex items-center gap-1 mt-3 text-xs text-amber-600 dark:text-amber-400">
            <Clock className="w-3 h-3" />
            <span>{stats?.pendingPayouts} pending</span>
          </div>
        </div>
      </div>

      {/* Secondary Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
              <UserCog className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </div>
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Admin Users</span>
          </div>
          <p className="text-3xl font-semibold text-gray-900 dark:text-white">
            {stats?.totalAdmins}
          </p>
          <div className="mt-4 h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
            <div className="h-full bg-gray-400 dark:bg-gray-600 rounded-full" style={{ width: '100%' }}></div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
              <Activity className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </div>
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Transactions</span>
          </div>
          <p className="text-3xl font-semibold text-gray-900 dark:text-white">
            {stats?.totalTransactions}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
            {formatCurrency((stats?.totalRevenue || 0) + (stats?.totalPayouts || 0))} total volume
          </p>
        </div>

        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
              <Target className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </div>
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Active Rate</span>
          </div>
          <p className="text-3xl font-semibold text-gray-900 dark:text-white">
            {stats?.totalTests ? Math.round((stats.activeTests / stats.totalTests) * 100) : 0}%
          </p>
          <div className="mt-4 h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-emerald-500 dark:bg-emerald-400 rounded-full transition-all duration-700" 
              style={{ width: `${stats?.totalTests ? (stats.activeTests / stats.totalTests) * 100 : 0}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Distribution & Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-100 dark:border-gray-800">
          <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-5">User Distribution</h3>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-700 dark:text-gray-300">Founders</span>
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {stats?.totalFounders} ({stats?.totalUsers ? Math.round((stats.totalFounders / stats.totalUsers) * 100) : 0}%)
                </span>
              </div>
              <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gray-700 dark:bg-gray-300 rounded-full transition-all duration-700" 
                  style={{ width: `${stats?.totalUsers ? (stats.totalFounders / stats.totalUsers) * 100 : 0}%` }}
                ></div>
              </div>
            </div>
            
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-700 dark:text-gray-300">Testers</span>
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {stats?.totalTesters} ({stats?.totalUsers ? Math.round((stats.totalTesters / stats.totalUsers) * 100) : 0}%)
                </span>
              </div>
              <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gray-500 dark:bg-gray-500 rounded-full transition-all duration-700" 
                  style={{ width: `${stats?.totalUsers ? (stats.totalTesters / stats.totalUsers) * 100 : 0}%` }}
                ></div>
              </div>
            </div>
            
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-700 dark:text-gray-300">Admins</span>
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {stats?.totalAdmins} ({stats?.totalUsers ? Math.round((stats.totalAdmins / stats.totalUsers) * 100) : 0}%)
                </span>
              </div>
              <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gray-400 dark:bg-gray-600 rounded-full transition-all duration-700" 
                  style={{ width: `${stats?.totalUsers ? (stats.totalAdmins / stats.totalUsers) * 100 : 0}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-100 dark:border-gray-800">
          <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-5">Test Status</h3>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-gray-500" />
                  <span className="text-sm text-gray-700 dark:text-gray-300">Completed</span>
                </div>
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {stats?.completedTests}
                </span>
              </div>
              <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gray-600 dark:bg-gray-400 rounded-full transition-all duration-700" 
                  style={{ width: `${stats?.totalTests ? (stats.completedTests / stats.totalTests) * 100 : 0}%` }}
                ></div>
              </div>
            </div>
            
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-500" />
                  <span className="text-sm text-gray-700 dark:text-gray-300">Active</span>
                </div>
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {stats?.activeTests}
                </span>
              </div>
              <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-emerald-500 dark:bg-emerald-400 rounded-full transition-all duration-700" 
                  style={{ width: `${stats?.totalTests ? (stats.activeTests / stats.totalTests) * 100 : 0}%` }}
                ></div>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">Health Score</span>
                <span className="text-lg font-semibold text-gray-900 dark:text-white">
                  {stats?.totalTests ? Math.round(((stats.completedTests + stats.activeTests) / stats.totalTests) * 100) : 0}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 mb-6">
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800">
          <h2 className="text-sm font-medium text-gray-600 dark:text-gray-400">
            Recent Activity
          </h2>
        </div>
        <div className="divide-y divide-gray-100 dark:divide-gray-800">
          {stats?.recentActivity.length === 0 ? (
            <div className="p-12 text-center">
              <AlertCircle className="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
              <p className="text-gray-500 dark:text-gray-400">No recent activity</p>
            </div>
          ) : (
            stats?.recentActivity.map((activity) => (
              <div
                key={activity.id}
                className="px-6 py-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="flex-shrink-0 p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900 dark:text-white">
                      {activity.description}
                    </p>
                    {activity.user_email && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        {activity.user_email}
                      </p>
                    )}
                  </div>
                  <div className="flex-shrink-0">
                    <p className="text-xs text-gray-400 dark:text-gray-500">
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
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          href="/admin/users"
          className="group flex items-center gap-4 p-4 bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 hover:border-gray-200 dark:hover:border-gray-700 transition-all"
        >
          <div className="p-3 bg-gray-100 dark:bg-gray-800 rounded-lg group-hover:bg-gray-200 dark:group-hover:bg-gray-700 transition-colors">
            <Users className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </div>
          <span className="font-medium text-gray-900 dark:text-white">
            Manage Users
          </span>
          <ChevronRight className="w-4 h-4 text-gray-400 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
        </Link>

        <Link
          href="/admin/tests"
          className="group flex items-center gap-4 p-4 bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 hover:border-gray-200 dark:hover:border-gray-700 transition-all"
        >
          <div className="p-3 bg-gray-100 dark:bg-gray-800 rounded-lg group-hover:bg-gray-200 dark:group-hover:bg-gray-700 transition-colors">
            <TestTube className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </div>
          <span className="font-medium text-gray-900 dark:text-white">
            View All Tests
          </span>
          <ChevronRight className="w-4 h-4 text-gray-400 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
        </Link>

        <Link
          href="/admin/analytics"
          className="group flex items-center gap-4 p-4 bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 hover:border-gray-200 dark:hover:border-gray-700 transition-all"
        >
          <div className="p-3 bg-gray-100 dark:bg-gray-800 rounded-lg group-hover:bg-gray-200 dark:group-hover:bg-gray-700 transition-colors">
            <TrendingUp className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </div>
          <span className="font-medium text-gray-900 dark:text-white">
            View Analytics
          </span>
          <ChevronRight className="w-4 h-4 text-gray-400 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
        </Link>
      </div>
    </div>
  )
}
