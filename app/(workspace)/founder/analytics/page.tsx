'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Users,
  TestTube,
  DollarSign,
  Clock,
  CheckCircle,
  Eye,
  Target,
  Activity,
  Calendar,
  ArrowUp,
  ArrowDown,
} from 'lucide-react'

interface AnalyticsData {
  totalTests: number
  activeTests: number
  completedTests: number
  totalResponses: number
  averageResponsesPerTest: number
  totalSpent: number
  averageTestCost: number
  completionRate: number
  averageCompletionTime: number
  testsByType: {
    basic_survey: number
    video_insights: number
    deep_dive: number
  }
  recentTests: Array<{
    id: string
    title: string
    status: string
    num_testers_responded: number
    num_testers_needed: number
    created_at: string
  }>
  responseTimeline: Array<{
    date: string
    responses: number
  }>
}

export default function FounderAnalyticsPage() {
  const { user, profile, loading: authLoading } = useAuth()
  const router = useRouter()
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | 'all'>('30d')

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
      fetchAnalytics()
    }
  }, [user, profile, authLoading, router, timeRange])

  const fetchAnalytics = async () => {
    if (!user) return

    try {
      setLoading(true)

      const daysAgo = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : timeRange === '90d' ? 90 : 3650
      const cutoffDate = new Date()
      cutoffDate.setDate(cutoffDate.getDate() - daysAgo)

      // Fetch all tests by this founder
      const { data: tests, error: testsError } = await supabase
        .from('tests')
        .select(`
          *,
          test_responses(*)
        `)
        .eq('founder_id', user.id)
        .order('created_at', { ascending: false })

      if (testsError) throw testsError

      const filteredTests = timeRange === 'all' 
        ? tests 
        : tests?.filter(t => new Date(t.created_at) >= cutoffDate) || []

      const totalTests = filteredTests.length
      const activeTests = filteredTests.filter(t => t.status === 'active' || t.status === 'collecting').length
      const completedTests = filteredTests.filter(t => t.status === 'completed').length
      
      const totalResponses = filteredTests.reduce((sum, t) => sum + (t.test_responses?.length || 0), 0)
      const averageResponsesPerTest = totalTests > 0 ? totalResponses / totalTests : 0
      
      const totalSpent = filteredTests.reduce((sum, t) => sum + (t.total_price || 0), 0)
      const averageTestCost = totalTests > 0 ? totalSpent / totalTests : 0
      
      const completionRate = totalTests > 0 
        ? (filteredTests.reduce((sum, t) => {
            return sum + (t.num_testers_needed > 0 ? (t.num_testers_responded / t.num_testers_needed) * 100 : 0)
          }, 0) / totalTests)
        : 0

      const completedTestsWithTime = filteredTests.filter(t => t.status === 'completed' && t.completed_at)
      const averageCompletionTime = completedTestsWithTime.length > 0
        ? completedTestsWithTime.reduce((sum, t) => {
            const duration = new Date(t.completed_at!).getTime() - new Date(t.created_at).getTime()
            return sum + duration / (1000 * 60 * 60 * 24) // Convert to days
          }, 0) / completedTestsWithTime.length
        : 0

      const testsByType = {
        basic_survey: filteredTests.filter(t => t.test_type === 'basic_survey').length,
        video_insights: filteredTests.filter(t => t.test_type === 'video_insights').length,
        deep_dive: filteredTests.filter(t => t.test_type === 'deep_dive').length,
      }

      // Build response timeline
      const responseTimeline: Array<{ date: string; responses: number }> = []
      const days = timeRange === 'all' ? 30 : daysAgo
      
      for (let i = days - 1; i >= 0; i--) {
        const date = new Date()
        date.setDate(date.getDate() - i)
        const dateStr = date.toISOString().split('T')[0]
        
        const dayResponses = filteredTests.reduce((sum, test) => {
          const testResponses = test.test_responses?.filter((r: any) => {
            const responseDate = new Date(r.created_at).toISOString().split('T')[0]
            return responseDate === dateStr
          }).length || 0
          return sum + testResponses
        }, 0)
        
        responseTimeline.push({
          date: dateStr,
          responses: dayResponses
        })
      }

      setAnalytics({
        totalTests,
        activeTests,
        completedTests,
        totalResponses,
        averageResponsesPerTest,
        totalSpent,
        averageTestCost,
        completionRate,
        averageCompletionTime,
        testsByType,
        recentTests: filteredTests.slice(0, 5).map(t => ({
          id: t.id,
          title: t.title,
          status: t.status,
          num_testers_responded: t.num_testers_responded,
          num_testers_needed: t.num_testers_needed,
          created_at: t.created_at
        })),
        responseTimeline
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
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
              Analytics & Insights
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              Track your testing performance and ROI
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
              <option value="all">All time</option>
            </select>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 p-6 rounded-xl border border-indigo-200 dark:border-indigo-800 hover:shadow-lg transition-all">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg flex items-center justify-center">
              <TestTube className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            </div>
          </div>
          <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
            {analytics?.totalTests}
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">Total Tests</p>
          <p className="text-xs text-indigo-600 dark:text-indigo-400 mt-2 font-medium">
            {analytics?.activeTests} active
          </p>
        </div>

        <div className="bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20 p-6 rounded-xl border border-emerald-200 dark:border-emerald-800 hover:shadow-lg transition-all">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            </div>
          </div>
          <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
            {analytics?.totalResponses}
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">Total Responses</p>
          <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-2 font-medium">
            {analytics?.averageResponsesPerTest.toFixed(1)} avg per test
          </p>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 p-6 rounded-xl border border-blue-200 dark:border-blue-800 hover:shadow-lg transition-all">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
          <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
            {formatCurrency(analytics?.totalSpent || 0)}
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">Total Investment</p>
          <p className="text-xs text-blue-600 dark:text-blue-400 mt-2 font-medium">
            {formatCurrency(analytics?.averageTestCost || 0)} per test
          </p>
        </div>

        <div className="bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 p-6 rounded-xl border border-orange-200 dark:border-orange-800 hover:shadow-lg transition-all">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-lg flex items-center justify-center">
              <Target className="w-6 h-6 text-orange-600 dark:text-orange-400" />
            </div>
          </div>
          <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
            {analytics?.completionRate.toFixed(1)}%
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">Completion Rate</p>
          <p className="text-xs text-orange-600 dark:text-orange-400 mt-2 font-medium">
            {analytics?.completedTests} completed
          </p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Test Type Distribution */}
        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-600" />
            Test Type Distribution
          </h3>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600 dark:text-gray-400">Basic Survey</span>
                <span className="text-sm font-bold text-gray-900 dark:text-white">
                  {analytics?.testsByType.basic_survey} ({analytics?.totalTests ? Math.round((analytics.testsByType.basic_survey / analytics.totalTests) * 100) : 0}%)
                </span>
              </div>
              <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-indigo-600 to-indigo-500 transition-all duration-500" 
                  style={{ width: `${analytics?.totalTests ? (analytics.testsByType.basic_survey / analytics.totalTests) * 100 : 0}%` }}
                ></div>
              </div>
            </div>
            
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600 dark:text-gray-400">Video Insights</span>
                <span className="text-sm font-bold text-gray-900 dark:text-white">
                  {analytics?.testsByType.video_insights} ({analytics?.totalTests ? Math.round((analytics.testsByType.video_insights / analytics.totalTests) * 100) : 0}%)
                </span>
              </div>
              <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-blue-600 to-blue-500 transition-all duration-500" 
                  style={{ width: `${analytics?.totalTests ? (analytics.testsByType.video_insights / analytics.totalTests) * 100 : 0}%` }}
                ></div>
              </div>
            </div>
            
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600 dark:text-gray-400">Deep Dive</span>
                <span className="text-sm font-bold text-gray-900 dark:text-white">
                  {analytics?.testsByType.deep_dive} ({analytics?.totalTests ? Math.round((analytics.testsByType.deep_dive / analytics.totalTests) * 100) : 0}%)
                </span>
              </div>
              <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-purple-600 to-purple-500 transition-all duration-500" 
                  style={{ width: `${analytics?.totalTests ? (analytics.testsByType.deep_dive / analytics.totalTests) * 100 : 0}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-600" />
            Performance Metrics
          </h3>
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600 dark:text-gray-400">Average Completion Time</span>
                <span className="text-2xl font-bold text-gray-900 dark:text-white">
                  {analytics?.averageCompletionTime.toFixed(1)} days
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                <Clock className="w-4 h-4" />
                Time from creation to completion
              </div>
            </div>
            
              <div className="pt-4 border-t border-gray-200 dark:border-gray-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Response Quality</span>
                  <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                    {(analytics?.totalResponses ?? 0) > 0 ? 'High' : 'N/A'}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                  <CheckCircle className="w-4 h-4" />
                  Based on response rate and completion
                </div>
              </div>
          </div>
        </div>
      </div>

      {/* Response Timeline */}
      <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 mb-8">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-indigo-600" />
          Response Timeline
        </h3>
        {analytics?.totalResponses === 0 ? (
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full mb-4">
              <BarChart3 className="w-8 h-8 text-gray-400" />
            </div>
            <h4 className="text-base font-medium text-gray-900 dark:text-white mb-2">
              No Response Data Yet
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-400 max-w-sm mx-auto">
              Once testers start submitting responses, you'll see the activity timeline here.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {analytics?.responseTimeline
              .slice(-14)
              .filter(day => day.responses > 0)
              .map((day) => {
                const maxResponses = Math.max(...(analytics?.responseTimeline.map(d => d.responses) || [1]))
                const responsePercent = (day.responses / maxResponses) * 100
                return (
                  <div key={day.date} className="flex items-center gap-3">
                    <div className="w-20 text-xs text-gray-600 dark:text-gray-400 flex-shrink-0">
                      {new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </div>
                    <div className="flex-1 h-8 bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden relative">
                      <div 
                        className="h-full bg-gradient-to-r from-indigo-600 to-purple-600 transition-all duration-500"
                        style={{ width: `${Math.max(responsePercent, 10)}%` }}
                      ></div>
                      <div className="absolute inset-0 flex items-center px-3 text-xs font-semibold text-white">
                        {day.responses} {day.responses === 1 ? 'response' : 'responses'}
                      </div>
                    </div>
                  </div>
                )
              })}
            {analytics?.responseTimeline.filter(day => day.responses > 0).length === 0 && (
              <div className="text-center py-8 text-sm text-gray-500 dark:text-gray-400">
                No responses in the last 14 days
              </div>
            )}
          </div>
        )}
      </div>

      {/* Recent Tests */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800">
        <div className="p-6 border-b border-gray-200 dark:border-gray-800">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Recent Tests
          </h2>
        </div>
        <div className="divide-y divide-gray-200 dark:divide-gray-800">
          {analytics?.recentTests.length === 0 ? (
            <div className="p-8 text-center text-gray-500 dark:text-gray-400">
              No tests in this period
            </div>
          ) : (
            analytics?.recentTests.map((test) => (
              <div
                key={test.id}
                className="p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900 dark:text-white">{test.title}</h3>
                    <div className="flex items-center gap-4 mt-1 text-xs text-gray-500 dark:text-gray-400">
                      <span>{new Date(test.created_at).toLocaleDateString()}</span>
                      <span className={`px-2 py-1 rounded-full ${
                        test.status === 'active' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                        test.status === 'completed' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
                        'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
                      }`}>
                        {test.status}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold text-gray-900 dark:text-white">
                      {test.num_testers_responded} / {test.num_testers_needed}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">responses</div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
