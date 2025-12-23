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
      {/* Hero Header with Gradient Background */}
        <div className="relative mb-8 overflow-hidden rounded-2xl bg-gradient-to-br from-slate-800 via-indigo-900 to-purple-900 p-8">
          <div className="absolute inset-0 bg-black/20"></div>
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS1vcGFjaXR5PSIwLjA1IiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-30"></div>
          <div className="relative flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-white/20 backdrop-blur-sm rounded-lg">
                  <Award className="w-6 h-6 text-white" />
                </div>
                <h1 className="text-4xl font-bold text-white">
                  Admin Dashboard
                </h1>
              </div>
              <p className="text-lg text-white/90 mb-4">
                Monitor and manage the entire platform with real-time analytics
              </p>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-xl">
                  <Users className="w-5 h-5 text-blue-300" />
                  <span className="text-white font-semibold">{stats?.totalUsers} Users</span>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-xl">
                  <TestTube className="w-5 h-5 text-green-300" />
                  <span className="text-white font-semibold">{stats?.totalTests} Tests</span>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-xl">
                  <TrendingUp className="w-5 h-5 text-emerald-300" />
                  <span className="text-white font-semibold">{formatCurrency(stats?.totalRevenue || 0)}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value as any)}
                className="px-4 py-3 border-2 border-white/20 rounded-xl bg-white/10 backdrop-blur-sm text-white font-semibold focus:outline-none focus:ring-2 focus:ring-white/50 transition-all"
              >
                <option value="7d" className="text-gray-900">Last 7 days</option>
                <option value="30d" className="text-gray-900">Last 30 days</option>
                <option value="90d" className="text-gray-900">Last 90 days</option>
              </select>
            </div>
          </div>
        </div>

        {/* Enhanced Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Users */}
          <Link href="/admin/users">
            <div className="group bg-white dark:bg-gray-900 p-6 rounded-2xl border-2 border-indigo-200 dark:border-indigo-800 hover:border-indigo-500 dark:hover:border-indigo-500 shadow-lg hover:shadow-2xl transition-all hover:-translate-y-1 cursor-pointer">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg group-hover:shadow-indigo-500/50 transition-all">
                  <Users className="w-7 h-7 text-white" />
                </div>
                <ArrowUpRight className="w-5 h-5 text-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <h3 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                {stats?.totalUsers}
              </h3>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-3">Total Users</p>
              <div className="flex items-center gap-3 text-xs">
                <div className="flex items-center gap-1 px-2 py-1 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg">
                  <div className="w-2 h-2 bg-indigo-600 rounded-full"></div>
                  <span className="text-gray-700 dark:text-gray-300 font-semibold">{stats?.totalFounders} Founders</span>
                </div>
                <div className="flex items-center gap-1 px-2 py-1 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
                  <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                  <span className="text-gray-700 dark:text-gray-300 font-semibold">{stats?.totalTesters} Testers</span>
                </div>
              </div>
            </div>
          </Link>

          {/* Total Tests */}
          <Link href="/admin/tests">
            <div className="group bg-white dark:bg-gray-900 p-6 rounded-2xl border-2 border-blue-200 dark:border-blue-800 hover:border-blue-500 dark:hover:border-blue-500 shadow-lg hover:shadow-2xl transition-all hover:-translate-y-1 cursor-pointer">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl shadow-lg group-hover:shadow-blue-500/50 transition-all">
                  <TestTube className="w-7 h-7 text-white" />
                </div>
                <ArrowUpRight className="w-5 h-5 text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <h3 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                {stats?.totalTests}
              </h3>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-3">Total Tests</p>
              <div className="flex items-center gap-3 text-xs">
                <div className="flex items-center gap-1 px-2 py-1 bg-green-50 dark:bg-green-900/30 rounded-lg">
                  <Activity className="w-3 h-3 text-green-600" />
                  <span className="text-green-600 dark:text-green-400 font-semibold">{stats?.activeTests} Active</span>
                </div>
                <div className="flex items-center gap-1 px-2 py-1 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <CheckCircle className="w-3 h-3 text-gray-600" />
                  <span className="text-gray-700 dark:text-gray-300 font-semibold">{stats?.completedTests} Done</span>
                </div>
              </div>
            </div>
          </Link>

          {/* Revenue */}
          <Link href="/admin/transactions">
            <div className="group bg-white dark:bg-gray-900 p-6 rounded-2xl border-2 border-emerald-200 dark:border-emerald-800 hover:border-emerald-500 dark:hover:border-emerald-500 shadow-lg hover:shadow-2xl transition-all hover:-translate-y-1 cursor-pointer">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl shadow-lg group-hover:shadow-emerald-500/50 transition-all">
                  <DollarSign className="w-7 h-7 text-white" />
                </div>
                <TrendingUp className="w-5 h-5 text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <h3 className="text-4xl font-bold text-emerald-600 dark:text-emerald-400 mb-2">
                {formatCurrency(stats?.totalRevenue || 0)}
              </h3>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-3">Total Revenue</p>
              <div className="flex items-center gap-2 px-2 py-1 bg-emerald-50 dark:bg-emerald-900/30 rounded-lg w-fit">
                <TrendingUp className="w-3 h-3 text-emerald-600" />
                <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">Platform earnings</span>
              </div>
            </div>
          </Link>

          {/* Payouts */}
          <div className="group bg-white dark:bg-gray-900 p-6 rounded-2xl border-2 border-purple-200 dark:border-purple-800 hover:border-purple-500 dark:hover:border-purple-500 shadow-lg hover:shadow-2xl transition-all hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl shadow-lg group-hover:shadow-purple-500/50 transition-all">
                <CreditCard className="w-7 h-7 text-white" />
              </div>
              <Clock className="w-5 h-5 text-purple-500 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <h3 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
              {formatCurrency(stats?.totalPayouts || 0)}
            </h3>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-3">Total Payouts</p>
            <div className="flex items-center gap-2 px-2 py-1 bg-orange-50 dark:bg-orange-900/30 rounded-lg w-fit">
              <Clock className="w-3 h-3 text-orange-600" />
              <span className="text-xs text-orange-600 dark:text-orange-400 font-semibold">
                {stats?.pendingPayouts} Pending
              </span>
            </div>
          </div>
        </div>

        {/* Enhanced Platform Health & Metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="relative overflow-hidden bg-gradient-to-br from-indigo-500 via-blue-500 to-cyan-500 p-1 rounded-2xl shadow-xl hover:shadow-2xl transition-all hover:-translate-y-1">
            <div className="bg-white dark:bg-gray-900 p-6 rounded-[14px] h-full">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-xl shadow-lg">
                  <UserCog className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-bold bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">Admin Users</h3>
              </div>
              <div className="flex items-baseline gap-2 mb-4">
                <p className="text-5xl font-bold text-gray-900 dark:text-white">
                  {stats?.totalAdmins}
                </p>
                <span className="text-sm text-gray-600 dark:text-gray-400">active admins</span>
              </div>
              <div className="h-3 bg-indigo-200 dark:bg-indigo-900/40 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-indigo-600 to-blue-600 transition-all duration-1000" style={{ width: '100%' }}></div>
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden bg-gradient-to-br from-blue-500 via-cyan-500 to-teal-500 p-1 rounded-2xl shadow-xl hover:shadow-2xl transition-all hover:-translate-y-1">
            <div className="bg-white dark:bg-gray-900 p-6 rounded-[14px] h-full">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl shadow-lg">
                  <Activity className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">Total Transactions</h3>
              </div>
              <div className="flex items-baseline gap-2 mb-2">
                <p className="text-5xl font-bold text-gray-900 dark:text-white">
                  {stats?.totalTransactions}
                </p>
                <TrendingUp className="w-6 h-6 text-green-500" />
              </div>
              <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-3">
                {formatCurrency((stats?.totalRevenue || 0) + (stats?.totalPayouts || 0))} in total volume
              </p>
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2 bg-green-50 dark:bg-green-900/20 rounded-lg text-center">
                  <div className="text-lg font-bold text-green-600">↑</div>
                  <div className="text-xs text-gray-600 dark:text-gray-400">Revenue</div>
                </div>
                <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-center">
                  <div className="text-lg font-bold text-blue-600">↓</div>
                  <div className="text-xs text-gray-600 dark:text-gray-400">Payouts</div>
                </div>
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden bg-gradient-to-br from-emerald-500 via-green-500 to-teal-500 p-1 rounded-2xl shadow-xl hover:shadow-2xl transition-all hover:-translate-y-1">
            <div className="bg-white dark:bg-gray-900 p-6 rounded-[14px] h-full">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl shadow-lg">
                  <Target className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-bold bg-gradient-to-r from-emerald-600 to-green-600 bg-clip-text text-transparent">Active Tests</h3>
              </div>
              <div className="flex items-baseline gap-2 mb-4">
                <p className="text-5xl font-bold text-gray-900 dark:text-white">
                  {stats?.activeTests}
                </p>
                <span className="text-sm text-gray-600 dark:text-gray-400">live now</span>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Activity Rate</span>
                  <span className="font-bold text-gray-900 dark:text-white">
                    {stats?.totalTests ? Math.round((stats.activeTests / stats.totalTests) * 100) : 0}%
                  </span>
                </div>
                <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-emerald-600 to-green-600 transition-all duration-1000 shadow-lg" 
                    style={{ width: `${stats?.totalTests ? (stats.activeTests / stats.totalTests) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced User Distribution & Test Status Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-900 p-8 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg">
                <Users className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">User Distribution</h3>
            </div>
            <div className="space-y-4">
              <div className="group hover:bg-gray-50 dark:hover:bg-gray-800 p-4 rounded-xl transition-all">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 bg-gradient-to-r from-indigo-600 to-indigo-500 rounded-full shadow-lg"></div>
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Founders</span>
                  </div>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">
                    {stats?.totalFounders} ({stats?.totalUsers ? Math.round((stats.totalFounders / stats.totalUsers) * 100) : 0}%)
                  </span>
                </div>
                <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-indigo-600 to-indigo-500 transition-all duration-1000 shadow-lg" 
                    style={{ width: `${stats?.totalUsers ? (stats.totalFounders / stats.totalUsers) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>
              
              <div className="group hover:bg-gray-50 dark:hover:bg-gray-800 p-4 rounded-xl transition-all">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 bg-gradient-to-r from-blue-600 to-blue-500 rounded-full shadow-lg"></div>
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Testers</span>
                  </div>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">
                    {stats?.totalTesters} ({stats?.totalUsers ? Math.round((stats.totalTesters / stats.totalUsers) * 100) : 0}%)
                  </span>
                </div>
                <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-blue-600 to-blue-500 transition-all duration-1000 shadow-lg" 
                    style={{ width: `${stats?.totalUsers ? (stats.totalTesters / stats.totalUsers) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>
              
              <div className="group hover:bg-gray-50 dark:hover:bg-gray-800 p-4 rounded-xl transition-all">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 bg-gradient-to-r from-purple-600 to-purple-500 rounded-full shadow-lg"></div>
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Admins</span>
                  </div>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">
                    {stats?.totalAdmins} ({stats?.totalUsers ? Math.round((stats.totalAdmins / stats.totalUsers) * 100) : 0}%)
                  </span>
                </div>
                <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-purple-600 to-purple-500 transition-all duration-1000 shadow-lg" 
                    style={{ width: `${stats?.totalUsers ? (stats.totalAdmins / stats.totalUsers) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 p-8 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">Test Status Overview</h3>
            </div>
            <div className="space-y-4">
              <div className="group hover:bg-gray-50 dark:hover:bg-gray-800 p-4 rounded-xl transition-all">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Completed</span>
                  </div>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">
                    {stats?.completedTests}
                  </span>
                </div>
                <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-green-600 to-green-500 transition-all duration-1000 shadow-lg" 
                    style={{ width: `${stats?.totalTests ? (stats.completedTests / stats.totalTests) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>
              
              <div className="group hover:bg-gray-50 dark:hover:bg-gray-800 p-4 rounded-xl transition-all">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <Activity className="w-5 h-5 text-blue-600" />
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Active</span>
                  </div>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">
                    {stats?.activeTests}
                  </span>
                </div>
                <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-blue-600 to-blue-500 transition-all duration-1000 shadow-lg" 
                    style={{ width: `${stats?.totalTests ? (stats.activeTests / stats.totalTests) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-200 dark:border-gray-800 mt-4">
                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl">
                  <div className="flex items-center gap-2">
                    <Award className="w-5 h-5 text-green-600" />
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Platform Health Score</span>
                  </div>
                  <span className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                    {stats?.totalTests ? Math.round(((stats.completedTests + stats.activeTests) / stats.totalTests) * 100) : 0}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Recent Activity */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-xl mb-8">
          <div className="p-6 border-b border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Recent Activity
              </h2>
            </div>
          </div>
          <div className="divide-y divide-gray-200 dark:divide-gray-800">
            {stats?.recentActivity.length === 0 ? (
              <div className="p-12 text-center">
                <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 dark:text-gray-400 text-lg">No recent activity</p>
              </div>
            ) : (
              stats?.recentActivity.map((activity) => (
                <div
                  key={activity.id}
                  className="group p-5 hover:bg-gradient-to-r hover:from-gray-50 hover:to-transparent dark:hover:from-gray-800 dark:hover:to-transparent transition-all"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex-shrink-0 p-3 bg-gray-100 dark:bg-gray-800 rounded-xl group-hover:shadow-lg transition-all">
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white mb-1">
                        {activity.description}
                      </p>
                      {activity.user_email && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                          {activity.user_email}
                        </p>
                      )}
                    </div>
                    <div className="flex-shrink-0 text-right">
                      <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                        {formatDate(activity.timestamp)}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Enhanced Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            href="/admin/users"
            className="group relative overflow-hidden bg-gradient-to-br from-indigo-500 to-purple-600 p-1 rounded-2xl shadow-lg hover:shadow-2xl transition-all hover:-translate-y-1"
          >
            <div className="bg-white dark:bg-gray-900 p-6 rounded-[14px] h-full">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <span className="font-bold text-gray-900 dark:text-white text-lg">
                  Manage Users
                </span>
                <ArrowUpRight className="w-5 h-5 text-indigo-500 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </div>
          </Link>

          <Link
            href="/admin/tests"
            className="group relative overflow-hidden bg-gradient-to-br from-blue-500 to-cyan-600 p-1 rounded-2xl shadow-lg hover:shadow-2xl transition-all hover:-translate-y-1"
          >
            <div className="bg-white dark:bg-gray-900 p-6 rounded-[14px] h-full">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl shadow-lg">
                  <TestTube className="w-6 h-6 text-white" />
                </div>
                <span className="font-bold text-gray-900 dark:text-white text-lg">
                  View All Tests
                </span>
                <ArrowUpRight className="w-5 h-5 text-blue-500 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </div>
          </Link>

          <Link
            href="/admin/analytics"
            className="group relative overflow-hidden bg-gradient-to-br from-emerald-500 to-green-600 p-1 rounded-2xl shadow-lg hover:shadow-2xl transition-all hover:-translate-y-1"
          >
            <div className="bg-white dark:bg-gray-900 p-6 rounded-[14px] h-full">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl shadow-lg">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <span className="font-bold text-gray-900 dark:text-white text-lg">
                  View Analytics
                </span>
                <ArrowUpRight className="w-5 h-5 text-emerald-500 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </div>
          </Link>
        </div>
    </div>
  )
}
