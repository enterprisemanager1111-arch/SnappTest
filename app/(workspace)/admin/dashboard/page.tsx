'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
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
  Shield,
  Sparkles,
  Globe,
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
  const [isInitialLoad, setIsInitialLoad] = useState(true)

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
      setIsInitialLoad(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading])

  // Separate effect for time range changes (only after initial load)
  useEffect(() => {
    if (!isInitialLoad && !authLoading && user && profile?.role === 'admin') {
      fetchDashboardStats()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeRange])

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
      <div className="w-full relative">
        {/* Decorative background elements */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-br from-indigo-400/10 to-violet-400/10 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 -left-40 w-80 h-80 bg-gradient-to-br from-violet-400/10 to-blue-400/10 rounded-full blur-3xl"></div>
        </div>

        {/* Header Skeleton */}
        <div className="mb-8 relative">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 rounded-xl bg-gradient-to-r from-indigo-500/30 via-violet-500/30 to-purple-500/30 animate-pulse">
                  <div className="w-5 h-5" />
                </div>
                <div className="h-8 w-48 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded-lg animate-pulse" />
              </div>
              <div className="h-4 w-64 ml-12 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
            </div>
            <div className="h-10 w-36 bg-gray-200 dark:bg-gray-700 rounded-xl animate-pulse" />
          </div>
        </div>

        {/* Key Metrics Skeleton */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="relative bg-white dark:bg-gray-900/80 backdrop-blur-sm p-5 rounded-2xl border border-white/50 dark:border-gray-700/50 shadow-lg overflow-hidden">
              <div className="absolute -top-10 -right-10 w-24 h-24 bg-gradient-to-br from-gray-200/50 to-gray-300/50 dark:from-gray-700/50 dark:to-gray-600/50 rounded-full blur-2xl" />
              <div className="relative space-y-3">
                <div className="flex items-center justify-between">
                  <div className="p-2.5 bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded-xl animate-pulse w-10 h-10" />
                </div>
                <div className="h-9 w-20 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse" />
                <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
                <div className="flex items-center gap-2">
                  <div className="h-6 w-20 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse" />
                  <div className="h-6 w-16 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Secondary Metrics Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="relative bg-white dark:bg-gray-900/80 backdrop-blur-sm p-5 rounded-2xl border border-white/50 dark:border-gray-700/50 shadow-lg overflow-hidden">
              <div className="relative space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded-xl animate-pulse w-10 h-10" />
                  <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
                </div>
                <div className="h-10 w-16 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse" />
                <div className="h-2.5 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                  <div className="h-full w-3/4 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded-full animate-pulse" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Distribution & Status Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
          {[1, 2].map((i) => (
            <div key={i} className="relative bg-white dark:bg-gray-900/80 backdrop-blur-sm p-6 rounded-2xl border border-white/50 dark:border-gray-700/50 shadow-lg overflow-hidden">
              <div className="relative space-y-5">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded-lg animate-pulse w-8 h-8" />
                  <div className="h-4 w-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
                </div>
                {[1, 2, 3].map((j) => (
                  <div key={j} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
                      <div className="h-4 w-16 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
                    </div>
                    <div className="h-3 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded-full animate-pulse" style={{ width: `${60 - j * 15}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Recent Activity Skeleton */}
        <div className="relative bg-white dark:bg-gray-900/80 backdrop-blur-sm rounded-2xl border border-white/50 dark:border-gray-700/50 shadow-lg mb-6 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 bg-gradient-to-r from-gray-50/80 to-white/80 dark:from-gray-800/50 dark:to-gray-900/50">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded-lg animate-pulse w-8 h-8" />
              <div className="h-4 w-28 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
            </div>
          </div>
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="px-6 py-4">
                <div className="flex items-center gap-4">
                  <div className="p-2.5 bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded-xl animate-pulse w-10 h-10" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-3/4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
                    <div className="h-3 w-1/3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
                  </div>
                  <div className="h-6 w-24 bg-gray-100 dark:bg-gray-800 rounded-lg animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-4 p-4 bg-white dark:bg-gray-900/80 backdrop-blur-sm rounded-xl border border-white/50 dark:border-gray-700/50 shadow-lg">
              <div className="p-3 bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded-xl animate-pulse w-11 h-11" />
              <div className="h-5 w-28 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
            </div>
          ))}
        </div>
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
        return <UserCheck className="w-4 h-4 text-emerald-500" />
      case 'test_created':
        return <TestTube className="w-4 h-4 text-blue-500" />
      case 'test_completed':
        return <CheckCircle className="w-4 h-4 text-indigo-500" />
      case 'payout_completed':
        return <DollarSign className="w-4 h-4 text-emerald-500" />
      default:
        return <Activity className="w-4 h-4 text-gray-500" />
    }
  }

  const getActivityColor = (type: ActivityItem['type']) => {
    switch (type) {
      case 'user_signup':
        return 'from-emerald-400 to-teal-500'
      case 'test_created':
        return 'from-blue-400 to-indigo-500'
      case 'test_completed':
        return 'from-indigo-400 to-violet-500'
      case 'payout_completed':
        return 'from-emerald-400 to-teal-500'
      default:
        return 'from-gray-400 to-gray-500'
    }
  }

  return (
    <div className="w-full relative">
      {/* Decorative background elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-br from-indigo-400/10 to-violet-400/10 rounded-full blur-3xl animate-float-slow"></div>
        <div className="absolute top-1/2 -left-40 w-80 h-80 bg-gradient-to-br from-violet-400/10 to-blue-400/10 rounded-full blur-3xl animate-float-slow animation-delay-4000"></div>
        <div className="absolute -bottom-20 right-1/4 w-64 h-64 bg-gradient-to-br from-blue-400/10 to-indigo-400/10 rounded-full blur-3xl animate-float-slow animation-delay-2000"></div>
      </div>

      {/* Header */}
      <div className="mb-8 relative animate-fade-in-up">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-purple-500 animate-pulse-ring">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 dark:from-indigo-400 dark:via-violet-400 dark:to-purple-400 bg-clip-text text-transparent">
                Admin Dashboard
              </h1>
            </div>
            <p className="text-gray-500 dark:text-gray-400 ml-12">
              Overview of platform performance and activity
            </p>
          </div>
          <Select value={timeRange} onValueChange={(value) => setTimeRange(value as any)}>
              <SelectTrigger className="w-[160px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
                <SelectItem value="90d">Last 90 days</SelectItem>
              </SelectContent>
            </Select>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Total Users */}
        <Link href="/admin/users" className="group">
          <div className="relative bg-white dark:bg-gray-900/80 backdrop-blur-sm p-5 rounded-2xl border border-white/50 dark:border-gray-700/50 shadow-lg shadow-blue-500/5 hover:shadow-xl hover:shadow-blue-500/10 transition-all duration-300 hover:-translate-y-1 animate-fade-in-up overflow-hidden" style={{ animationDelay: '100ms' }}>
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-transparent to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="absolute -top-10 -right-10 w-24 h-24 bg-gradient-to-br from-blue-400/20 to-indigo-400/20 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500"></div>
            <div className="relative">
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-xl shadow-lg shadow-blue-500/20 group-hover:scale-110 transition-transform duration-300">
                  <Users className="w-5 h-5 text-white" />
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300" />
              </div>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">
                {stats?.totalUsers}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 font-medium">Total Users</p>
              <div className="flex items-center gap-2 mt-3 text-xs">
                <span className="px-2 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg font-medium">{stats?.totalFounders} founders</span>
                <span className="px-2 py-1 bg-violet-50 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 rounded-lg font-medium">{stats?.totalTesters} testers</span>
              </div>
            </div>
          </div>
        </Link>

        {/* Total Tests */}
        <Link href="/admin/tests" className="group">
          <div className="relative bg-white dark:bg-gray-900/80 backdrop-blur-sm p-5 rounded-2xl border border-white/50 dark:border-gray-700/50 shadow-lg shadow-violet-500/5 hover:shadow-xl hover:shadow-violet-500/10 transition-all duration-300 hover:-translate-y-1 animate-fade-in-up overflow-hidden" style={{ animationDelay: '200ms' }}>
            <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 via-transparent to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="absolute -top-10 -right-10 w-24 h-24 bg-gradient-to-br from-violet-400/20 to-purple-400/20 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500"></div>
            <div className="relative">
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 bg-gradient-to-br from-violet-400 to-purple-500 rounded-xl shadow-lg shadow-violet-500/20 group-hover:scale-110 transition-transform duration-300">
                  <TestTube className="w-5 h-5 text-white" />
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300" />
              </div>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">
                {stats?.totalTests}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 font-medium">Total Tests</p>
              <div className="flex items-center gap-2 mt-3 text-xs">
                <span className="flex items-center gap-1 px-2 py-1 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-lg font-medium">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                  {stats?.activeTests} active
                </span>
                <span className="px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-lg font-medium">{stats?.completedTests} done</span>
              </div>
            </div>
          </div>
        </Link>

        {/* Revenue */}
        <Link href="/admin/transactions" className="group">
          <div className="relative bg-white dark:bg-gray-900/80 backdrop-blur-sm p-5 rounded-2xl border border-white/50 dark:border-gray-700/50 shadow-lg shadow-emerald-500/5 hover:shadow-xl hover:shadow-emerald-500/10 transition-all duration-300 hover:-translate-y-1 animate-fade-in-up overflow-hidden" style={{ animationDelay: '300ms' }}>
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-transparent to-teal-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="absolute -top-10 -right-10 w-24 h-24 bg-gradient-to-br from-emerald-400/20 to-teal-400/20 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500"></div>
            <div className="relative">
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-xl shadow-lg shadow-emerald-500/20 group-hover:scale-110 transition-transform duration-300">
                  <DollarSign className="w-5 h-5 text-white" />
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300" />
              </div>
              <p className="text-3xl font-bold bg-gradient-to-r from-emerald-500 to-teal-500 bg-clip-text text-transparent">
                {formatCurrency(stats?.totalRevenue || 0)}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 font-medium">Total Revenue</p>
              <div className="flex items-center gap-1.5 mt-3 text-xs">
                <div className="flex items-center gap-1 px-2 py-1 bg-emerald-50 dark:bg-emerald-900/30 rounded-lg">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="text-emerald-600 dark:text-emerald-400 font-medium">Platform earnings</span>
                </div>
              </div>
            </div>
          </div>
        </Link>

        {/* Payouts */}
        <div className="relative bg-white dark:bg-gray-900/80 backdrop-blur-sm p-5 rounded-2xl border border-white/50 dark:border-gray-700/50 shadow-lg shadow-amber-500/5 hover:shadow-xl hover:shadow-amber-500/10 transition-all duration-300 hover:-translate-y-1 animate-fade-in-up overflow-hidden" style={{ animationDelay: '400ms' }}>
          <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 via-transparent to-orange-500/5"></div>
          <div className="absolute -top-10 -right-10 w-24 h-24 bg-gradient-to-br from-amber-400/20 to-orange-400/20 rounded-full blur-2xl"></div>
          <div className="relative">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2.5 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl shadow-lg shadow-amber-500/20">
                <CreditCard className="w-5 h-5 text-white" />
              </div>
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">
              {formatCurrency(stats?.totalPayouts || 0)}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 font-medium">Total Payouts</p>
            <div className="flex items-center gap-1.5 mt-3 text-xs">
              <div className="flex items-center gap-1 px-2 py-1 bg-amber-50 dark:bg-amber-900/30 rounded-lg">
                <Clock className="w-3.5 h-3.5 text-amber-500" />
                <span className="text-amber-600 dark:text-amber-400 font-medium">{stats?.pendingPayouts} pending</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Secondary Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="relative bg-white dark:bg-gray-900/80 backdrop-blur-sm p-5 rounded-2xl border border-white/50 dark:border-gray-700/50 shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in-up overflow-hidden" style={{ animationDelay: '500ms' }}>
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 via-violet-500/5 to-purple-500/5"></div>
          <div className="relative">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-gradient-to-br from-indigo-400 to-violet-500 rounded-xl shadow-lg shadow-indigo-500/20">
                <UserCog className="w-5 h-5 text-white" />
              </div>
              <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Admin Users</span>
            </div>
            <p className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400 bg-clip-text text-transparent">
              {stats?.totalAdmins}
            </p>
            <div className="mt-4 h-2.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-indigo-400 to-violet-500 rounded-full" style={{ width: '100%' }}></div>
            </div>
          </div>
        </div>

        <div className="relative bg-white dark:bg-gray-900/80 backdrop-blur-sm p-5 rounded-2xl border border-white/50 dark:border-gray-700/50 shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in-up overflow-hidden" style={{ animationDelay: '600ms' }}>
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-indigo-500/5 to-violet-500/5"></div>
          <div className="relative">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-xl shadow-lg shadow-blue-500/20">
                <Activity className="w-5 h-5 text-white" />
              </div>
              <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Transactions</span>
            </div>
            <p className="text-4xl font-bold text-gray-900 dark:text-white">
              {stats?.totalTransactions}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 font-medium">
              <span className="bg-gradient-to-r from-blue-500 to-indigo-500 bg-clip-text text-transparent font-bold">
                {formatCurrency((stats?.totalRevenue || 0) + (stats?.totalPayouts || 0))}
              </span> total volume
            </p>
          </div>
        </div>

        <div className="relative bg-white dark:bg-gray-900/80 backdrop-blur-sm p-5 rounded-2xl border border-white/50 dark:border-gray-700/50 shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in-up overflow-hidden" style={{ animationDelay: '700ms' }}>
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-teal-500/5 to-cyan-500/5"></div>
          <div className="relative">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-xl shadow-lg shadow-emerald-500/20">
                <Target className="w-5 h-5 text-white" />
              </div>
              <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Active Rate</span>
            </div>
            <p className="text-4xl font-bold bg-gradient-to-r from-emerald-500 to-teal-500 bg-clip-text text-transparent">
              {stats?.totalTests ? Math.round((stats.activeTests / stats.totalTests) * 100) : 0}%
            </p>
            <div className="mt-4 h-2.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden shadow-inner">
              <div 
                className="h-full bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 rounded-full transition-all duration-1000 relative" 
                style={{ width: `${stats?.totalTests ? (stats.activeTests / stats.totalTests) * 100 : 0}%` }}
              >
                <div className="absolute inset-0 bg-white/20 animate-shimmer"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Distribution & Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <div className="relative bg-white dark:bg-gray-900/80 backdrop-blur-sm p-6 rounded-2xl border border-white/50 dark:border-gray-700/50 shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in-up overflow-hidden" style={{ animationDelay: '800ms' }}>
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-indigo-500/5 to-violet-500/5"></div>
          <div className="absolute -bottom-20 -right-20 w-40 h-40 bg-gradient-to-br from-blue-400/20 to-indigo-400/20 rounded-full blur-3xl"></div>
          <div className="relative">
            <div className="flex items-center gap-3 mb-5">
              <div className="p-2 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-lg shadow-lg shadow-blue-500/20">
                <Users className="w-4 h-4 text-white" />
              </div>
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">User Distribution</h3>
            </div>
            <div className="space-y-4">
              <div className="group">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Founders</span>
                  <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
                    {stats?.totalFounders} ({stats?.totalUsers ? Math.round((stats.totalFounders / stats.totalUsers) * 100) : 0}%)
                  </span>
                </div>
                <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden shadow-inner">
                  <div 
                    className="h-full bg-gradient-to-r from-indigo-400 to-violet-500 rounded-full transition-all duration-1000 group-hover:shadow-lg" 
                    style={{ width: `${stats?.totalUsers ? (stats.totalFounders / stats.totalUsers) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>
              
              <div className="group">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Testers</span>
                  <span className="text-sm font-bold text-violet-600 dark:text-violet-400">
                    {stats?.totalTesters} ({stats?.totalUsers ? Math.round((stats.totalTesters / stats.totalUsers) * 100) : 0}%)
                  </span>
                </div>
                <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden shadow-inner">
                  <div 
                    className="h-full bg-gradient-to-r from-violet-400 to-purple-500 rounded-full transition-all duration-1000" 
                    style={{ width: `${stats?.totalUsers ? (stats.totalTesters / stats.totalUsers) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>
              
              <div className="group">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Admins</span>
                  <span className="text-sm font-bold text-blue-600 dark:text-blue-400">
                    {stats?.totalAdmins} ({stats?.totalUsers ? Math.round((stats.totalAdmins / stats.totalUsers) * 100) : 0}%)
                  </span>
                </div>
                <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden shadow-inner">
                  <div 
                    className="h-full bg-gradient-to-r from-blue-400 to-indigo-500 rounded-full transition-all duration-1000" 
                    style={{ width: `${stats?.totalUsers ? (stats.totalAdmins / stats.totalUsers) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="relative bg-white dark:bg-gray-900/80 backdrop-blur-sm p-6 rounded-2xl border border-white/50 dark:border-gray-700/50 shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in-up overflow-hidden" style={{ animationDelay: '900ms' }}>
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-teal-500/5 to-cyan-500/5"></div>
          <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-gradient-to-br from-emerald-400/20 to-teal-400/20 rounded-full blur-3xl"></div>
          <div className="relative">
            <div className="flex items-center gap-3 mb-5">
              <div className="p-2 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-lg shadow-lg shadow-emerald-500/20">
                <TestTube className="w-4 h-4 text-white" />
              </div>
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Test Status</h3>
            </div>
            <div className="space-y-4">
              <div className="group">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Active</span>
                  </div>
                  <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                    {stats?.activeTests}
                  </span>
                </div>
                <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden shadow-inner">
                  <div 
                    className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full transition-all duration-1000" 
                    style={{ width: `${stats?.totalTests ? (stats.activeTests / stats.totalTests) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>
              
              <div className="group">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-indigo-500" />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Completed</span>
                  </div>
                  <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
                    {stats?.completedTests}
                  </span>
                </div>
                <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden shadow-inner">
                  <div 
                    className="h-full bg-gradient-to-r from-indigo-400 to-violet-500 rounded-full transition-all duration-1000" 
                    style={{ width: `${stats?.totalTests ? (stats.completedTests / stats.totalTests) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Health Score</span>
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <span className="text-2xl font-bold bg-gradient-to-r from-emerald-500 to-teal-500 bg-clip-text text-transparent">
                      {stats?.totalTests ? Math.round(((stats.completedTests + stats.activeTests) / stats.totalTests) * 100) : 0}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="relative bg-white dark:bg-gray-900/80 backdrop-blur-sm rounded-2xl border border-white/50 dark:border-gray-700/50 shadow-lg mb-6 animate-fade-in-up overflow-hidden" style={{ animationDelay: '1000ms' }}>
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 bg-gradient-to-r from-gray-50/80 to-white/80 dark:from-gray-800/50 dark:to-gray-900/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-violet-400 to-purple-500 rounded-lg shadow-lg shadow-violet-500/20">
              <Activity className="w-4 h-4 text-white" />
            </div>
            <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
              Recent Activity
            </h2>
          </div>
        </div>
        <div className="divide-y divide-gray-100 dark:divide-gray-800">
          {stats?.recentActivity.length === 0 ? (
            <div className="p-12 text-center relative">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/50 via-violet-50/50 to-purple-50/50 dark:from-indigo-900/10 dark:via-violet-900/10 dark:to-purple-900/10"></div>
              <div className="relative">
                <div className="p-4 bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded-2xl inline-block mb-4">
                  <AlertCircle className="w-10 h-10 text-gray-500 dark:text-gray-400" />
                </div>
                <p className="text-gray-500 dark:text-gray-400 font-medium">No recent activity</p>
              </div>
            </div>
          ) : (
            stats?.recentActivity.map((activity, index) => (
              <div
                key={activity.id}
                className="group px-6 py-4 hover:bg-gradient-to-r hover:from-indigo-50/50 hover:to-violet-50/50 dark:hover:from-indigo-900/10 dark:hover:to-violet-900/10 transition-all duration-300"
                style={{ animationDelay: `${1100 + index * 50}ms` }}
              >
                <div className="flex items-center gap-4">
                  <div className={`flex-shrink-0 p-2.5 bg-gradient-to-br ${getActivityColor(activity.type)} rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {activity.description}
                    </p>
                    {activity.user_email && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        {activity.user_email}
                      </p>
                    )}
                  </div>
                  <div className="flex-shrink-0">
                    <p className="text-xs text-gray-400 dark:text-gray-500 font-medium bg-gray-100 dark:bg-gray-800 px-3 py-1.5 rounded-lg">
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
        {[
          { href: '/admin/users', icon: Users, label: 'Manage Users', gradient: 'from-blue-400 to-indigo-500', shadow: 'shadow-blue-500/20' },
          { href: '/admin/tests', icon: TestTube, label: 'View All Tests', gradient: 'from-violet-400 to-purple-500', shadow: 'shadow-violet-500/20' },
          { href: '/admin/analytics', icon: TrendingUp, label: 'View Analytics', gradient: 'from-emerald-400 to-teal-500', shadow: 'shadow-emerald-500/20' },
        ].map((action, index) => (
          <Link
            key={action.href}
            href={action.href}
            className="group flex items-center gap-4 p-4 bg-white dark:bg-gray-900/80 backdrop-blur-sm rounded-xl border border-white/50 dark:border-gray-700/50 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 animate-fade-in-up"
            style={{ animationDelay: `${1200 + index * 100}ms` }}
          >
            <div className={`p-3 bg-gradient-to-br ${action.gradient} rounded-xl shadow-lg ${action.shadow} group-hover:scale-110 transition-transform duration-300`}>
              <action.icon className="w-5 h-5 text-white" />
            </div>
            <span className="font-semibold text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
              {action.label}
            </span>
            <ChevronRight className="w-5 h-5 text-gray-400 ml-auto opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300" />
          </Link>
        ))}
      </div>
    </div>
  )
}
