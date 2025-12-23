'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Transaction, TestResponse } from '@/lib/types/database.types'
import toast from 'react-hot-toast'
import {
  ArrowLeft,
  DollarSign,
  TrendingUp,
  Clock,
  CheckCircle,
  Download,
  CreditCard,
  Calendar,
  BarChart3,
  Activity,
} from 'lucide-react'

interface ResponseWithTest extends TestResponse {
  test?: {
    title: string
    test_type: string
  }
}

export default function TesterEarnings() {
  const { user, profile } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [responses, setResponses] = useState<ResponseWithTest[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [stats, setStats] = useState({
    totalEarned: 0,
    paidOut: 0,
    pending: 0,
    thisMonth: 0,
    lastMonth: 0,
    avgPerTest: 0
  })

  useEffect(() => {
    if (!user || profile?.role !== 'tester') {
      router.push('/')
      return
    }
    fetchEarningsData()
  }, [user, profile])

  const fetchEarningsData = async () => {
    if (!user) return

    try {
      // Fetch responses with test info
      const { data: responsesData, error: responsesError } = await supabase
        .from('test_responses')
        .select(`
          *,
          tests:test_id(title, test_type)
        `)
        .eq('tester_id', user.id)
        .order('created_at', { ascending: false })

      if (responsesError) throw responsesError

      setResponses(responsesData || [])

      // Fetch transactions
      const { data: transactionsData, error: transactionsError } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', user.id)
        .eq('transaction_type', 'tester_payout')
        .order('created_at', { ascending: false })

      if (transactionsError) throw transactionsError

      setTransactions(transactionsData || [])

      // Calculate stats
      const totalEarned = responsesData
        ?.filter(r => r.status === 'approved')
        .reduce((sum, r) => sum + r.payout_amount, 0) || 0

      const paidOut = responsesData
        ?.filter(r => r.payout_status === 'paid')
        .reduce((sum, r) => sum + r.payout_amount, 0) || 0

      const pending = responsesData
        ?.filter(r => r.status === 'approved' && r.payout_status !== 'paid')
        .reduce((sum, r) => sum + r.payout_amount, 0) || 0

      const now = new Date()
      const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1)
      const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)
      const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0)

      const thisMonth = responsesData
        ?.filter(r => 
          r.status === 'approved' && 
          new Date(r.submitted_at || r.created_at) >= thisMonthStart
        )
        .reduce((sum, r) => sum + r.payout_amount, 0) || 0

      const lastMonth = responsesData
        ?.filter(r => 
          r.status === 'approved' && 
          new Date(r.submitted_at || r.created_at) >= lastMonthStart &&
          new Date(r.submitted_at || r.created_at) <= lastMonthEnd
        )
        .reduce((sum, r) => sum + r.payout_amount, 0) || 0

      const approvedCount = responsesData?.filter(r => r.status === 'approved').length || 1
      const avgPerTest = totalEarned / approvedCount

      setStats({
        totalEarned,
        paidOut,
        pending,
        thisMonth,
        lastMonth,
        avgPerTest
      })
    } catch (error) {
      console.error('Error fetching earnings:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  const monthChange = stats.lastMonth > 0 
    ? ((stats.thisMonth - stats.lastMonth) / stats.lastMonth) * 100 
    : 0

  return (
    <div className="w-full">
      {/* Header */}
        <div className="mb-8">
          <Link
            href="/tester/dashboard"
            className="inline-flex items-center gap-2 text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 mb-4 font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Earnings & Payouts
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Track your testing income and transaction history
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-lg shadow-md p-6 border border-green-200 dark:border-green-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Total Earned
              </span>
              <DollarSign className="w-5 h-5 text-green-600" />
            </div>
            <p className="text-3xl font-bold text-green-600 dark:text-green-400">
              ${stats.totalEarned.toFixed(2)}
            </p>
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
              From approved tests
            </p>
          </div>

          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Paid Out
              </span>
              <CheckCircle className="w-5 h-5 text-blue-600" />
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">
              ${stats.paidOut.toFixed(2)}
            </p>
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
              Successfully transferred
            </p>
          </div>

          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Pending
              </span>
              <Clock className="w-5 h-5 text-yellow-600" />
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">
              ${stats.pending.toFixed(2)}
            </p>
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
              Awaiting payout
            </p>
          </div>

          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                This Month
              </span>
              <TrendingUp className="w-5 h-5 text-indigo-600" />
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">
              ${stats.thisMonth.toFixed(2)}
            </p>
            <p className={`text-xs mt-1 ${monthChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {monthChange >= 0 ? '+' : ''}{monthChange.toFixed(1)}% from last month
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Earnings History */}
          <div className="lg:col-span-2 space-y-6">
            {/* Earnings Trend Chart */}
            <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-800">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
                Earnings Trend
              </h2>
              {responses.length === 0 ? (
                <div className="text-center py-12">
                  <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 dark:text-gray-400">
                    No earnings data yet. Complete tests to see your earnings trend!
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {responses.slice(0, 10).map((response, index) => {
                    const maxEarning = Math.max(...responses.slice(0, 10).map(r => r.payout_amount))
                    const earningPercent = (response.payout_amount / maxEarning) * 100
                    return (
                      <div key={response.id} className="flex items-center gap-3">
                        <div className="w-24 text-xs text-gray-600 dark:text-gray-400 truncate">
                          {new Date(response.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </div>
                        <div className="flex-1 h-8 bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden relative">
                          <div 
                            className={`h-full transition-all duration-500 ${
                              response.payout_status === 'paid' 
                                ? 'bg-gradient-to-r from-green-600 to-emerald-600' 
                                : 'bg-gradient-to-r from-yellow-600 to-orange-600'
                            }`}
                            style={{ width: `${Math.max(earningPercent, 15)}%` }}
                          ></div>
                          <div className="absolute inset-0 flex items-center justify-between px-3">
                            <span className={`text-xs font-medium truncate ${earningPercent > 40 ? 'text-white' : 'text-gray-900 dark:text-white'}`}>
                              {response.test?.title || 'Test'}
                            </span>
                            <span className={`text-sm font-bold ${earningPercent > 40 ? 'text-white' : 'text-gray-900 dark:text-white'}`}>
                              ${response.payout_amount.toFixed(2)}
                            </span>
                          </div>
                        </div>
                        <div className="w-16 text-xs text-right">
                          <span className={`px-2 py-1 rounded-full ${
                            response.payout_status === 'paid'
                              ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200'
                              : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-200'
                          }`}>
                            {response.payout_status}
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Detailed Earnings History */}
            <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-800">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  All Transactions
                </h2>
                <button
                  onClick={() => toast('Export functionality coming soon!', { icon: '📥' })}
                  className="flex items-center gap-2 px-4 py-2 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>Export</span>
                </button>
              </div>

              {responses.length === 0 ? (
                <div className="text-center py-12">
                  <DollarSign className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 dark:text-gray-400">
                    No earnings yet. Complete tests to start earning!
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {responses.map((response) => (
                    <div
                      key={response.id}
                      className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    >
                      <div className="flex-1">
                        <div className="font-medium text-gray-900 dark:text-white">
                          {response.test?.title || 'Test'}
                        </div>
                        <div className="text-sm text-gray-500 mt-1 flex items-center gap-3">
                          <span>{new Date(response.created_at).toLocaleDateString()}</span>
                          <span>•</span>
                          <span>{response.test?.test_type}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`text-lg font-bold ${
                          response.status === 'approved' 
                            ? 'text-green-600 dark:text-green-400' 
                            : 'text-gray-600 dark:text-gray-400'
                        }`}>
                          ${response.payout_amount.toFixed(2)}
                        </div>
                        <div className="text-xs">
                          <span className={`px-2 py-1 rounded-full ${
                            response.payout_status === 'paid'
                              ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200'
                              : response.payout_status === 'pending'
                              ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-200'
                              : 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-200'
                          }`}>
                            {response.payout_status}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Performance */}
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg shadow-md p-6 border border-purple-200 dark:border-purple-800">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-purple-600" />
                Performance Stats
              </h3>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      Avg per Test
                    </span>
                    <span className="font-bold text-gray-900 dark:text-white">
                      ${stats.avgPerTest.toFixed(2)}
                    </span>
                  </div>
                  <div className="h-2 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-purple-600 to-pink-600" style={{ width: '100%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      Tests Completed
                    </span>
                    <span className="font-bold text-gray-900 dark:text-white">
                      {responses.filter(r => r.status === 'approved').length}
                    </span>
                  </div>
                  <div className="h-2 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-blue-600 to-cyan-600" 
                      style={{ 
                        width: `${responses.length > 0 ? (responses.filter(r => r.status === 'approved').length / responses.length) * 100 : 0}%` 
                      }}
                    ></div>
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      Success Rate
                    </span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                      {responses.length > 0
                        ? Math.round(
                            (responses.filter(r => r.status === 'approved').length / responses.length) *
                              100
                          )
                        : 0}
                      %
                    </span>
                  </div>
                  <div className="h-2 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-emerald-600 to-green-600" 
                      style={{ 
                        width: `${responses.length > 0 ? (responses.filter(r => r.status === 'approved').length / responses.length) * 100 : 0}%` 
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Monthly Comparison */}
            <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-800">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-indigo-600" />
                Monthly Comparison
              </h3>
              <div className="space-y-4">
                <div className="p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
                  <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">This Month</div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">
                    ${stats.thisMonth.toFixed(2)}
                  </div>
                </div>
                <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">Last Month</div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">
                    ${stats.lastMonth.toFixed(2)}
                  </div>
                </div>
                <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Change</span>
                    <span className={`text-lg font-bold flex items-center gap-1 ${
                      monthChange >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                    }`}>
                      {monthChange >= 0 ? '↑' : '↓'} {Math.abs(monthChange).toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Payout Method */}
            <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-lg shadow-md p-6 border border-indigo-200 dark:border-indigo-800">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg">
                  <CreditCard className="w-5 h-5 text-indigo-600" />
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Payout Method
                </h3>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Payments are processed instantly after test approval
              </p>
              <Link
                href="/tester/onboarding"
                className="block w-full text-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
              >
                Update Payout Settings
              </Link>
            </div>

            {/* Recent Activity */}
            <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-800">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Activity className="w-5 h-5 text-blue-600" />
                Recent Activity
              </h3>
              <div className="space-y-3">
                {responses.slice(0, 5).map((response) => (
                  <div key={response.id} className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${
                      response.status === 'approved'
                        ? 'bg-green-100 dark:bg-green-900/30'
                        : response.status === 'submitted'
                        ? 'bg-yellow-100 dark:bg-yellow-900/30'
                        : 'bg-gray-100 dark:bg-gray-800'
                    }`}>
                      {response.status === 'approved' ? (
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      ) : (
                        <Clock className="w-4 h-4 text-yellow-600" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-gray-900 dark:text-white truncate">
                        {response.test?.title || 'Test'}
                      </div>
                      <div className="text-xs text-gray-500">
                        {new Date(response.created_at).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="text-sm font-semibold text-gray-900 dark:text-white">
                      ${response.payout_amount}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
    </div>
  )
}
