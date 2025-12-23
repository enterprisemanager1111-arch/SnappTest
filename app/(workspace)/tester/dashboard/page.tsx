'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase/client'
import { TestSubmission, Project } from '@/lib/types/database.types'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { TestTube, DollarSign, Eye, TrendingUp, Clock, Search, CheckCircle, XCircle, AlertCircle, Activity, Target, ChevronRight } from 'lucide-react'

interface SubmissionWithProject extends TestSubmission {
  project?: Project
}

export default function TesterDashboard() {
  const { user, profile, loading: authLoading } = useAuth()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'available' | 'my-submissions'>('available')
  const [submissions, setSubmissions] = useState<SubmissionWithProject[]>([])
  const [availableTests, setAvailableTests] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState<string>('all')
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    totalEarnings: 0,
    paidEarnings: 0,
  })

  useEffect(() => {
    if (!authLoading) {
      if (!user || profile?.role !== 'tester') {
        router.push('/marketplace')
        return
      }
      checkOnboardingAndFetchData()
    }
  }, [user, profile, authLoading, router])

  const checkOnboardingAndFetchData = async () => {
    if (!user) return

    // Check if tester has completed onboarding
    const { data: testerProfile, error } = await supabase
      .from('tester_profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (error || !testerProfile) {
      console.error('Error fetching tester profile:', error)
      router.push('/tester/onboarding')
      return
    }

    // Check if required fields are filled
    if (!testerProfile.age_range || !testerProfile.location_country || !testerProfile.payout_method) {
      router.push('/tester/onboarding')
      return
    }

    // If onboarding is complete, fetch data
    fetchData()
  }

  const fetchData = async () => {
    if (!user) return

    try {
      // Fetch submissions
      const { data: submissionsData, error: submissionsError } = await supabase
        .from('test_responses')
        .select('*, tests(*)')
        .eq('tester_id', user.id)
        .order('created_at', { ascending: false })

      if (submissionsError) throw submissionsError

      const submissionsWithProjects: SubmissionWithProject[] = (submissionsData || []).map(
        (item: any) => ({
          ...item,
          project: item.tests,
        })
      )

      setSubmissions(submissionsWithProjects)

      // Calculate stats
      const total = submissionsWithProjects.length
      const pending = submissionsWithProjects.filter((s) => s.status === 'submitted').length
      const approved = submissionsWithProjects.filter((s) => s.status === 'approved').length
      const totalEarnings = submissionsWithProjects
        .filter((s) => s.status === 'approved')
        .reduce((sum, s) => sum + s.payout_amount, 0)
      const paidEarnings = submissionsWithProjects
        .filter((s) => s.payout_status === 'paid')
        .reduce((sum, s) => sum + s.payout_amount, 0)

      setStats({ total, pending, approved, totalEarnings, paidEarnings })

      // Fetch available tests (not submitted by this tester)
      const submittedTestIds = submissionsWithProjects.map(s => s.test_id)
      
      const { data: testsData, error: testsError } = await supabase
        .from('tests')
        .select('*')
        .in('status', ['active', 'collecting'])
        .order('created_at', { ascending: false })

      if (testsError) throw testsError

      // Filter out tests already submitted by this tester
      const available = (testsData || []).filter((test: Project) => 
        !submittedTestIds.includes(test.id)
      )
      
      setAvailableTests(available)
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  // Filter available tests
  const filteredAvailableTests = availableTests.filter((test) => {
    const matchesSearch = test.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (test.description?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false)
    const matchesType = filterType === 'all' || test.test_type === filterType
    return matchesSearch && matchesType
  })

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="inline-block animate-spin rounded-full h-10 w-10 border-2 border-gray-300 border-t-gray-900 dark:border-gray-700 dark:border-t-gray-100"></div>
      </div>
    )
  }

  return (
    <div className="w-full">
      {/* Clean Header */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
              Tester Workspace
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              Complete tests and earn money for your valuable feedback
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 dark:bg-gray-800 rounded-lg">
              <span className="text-sm text-gray-600 dark:text-gray-400">Success Rate:</span>
              <span className="text-sm font-medium text-gray-900 dark:text-white">
                {stats.total > 0 ? Math.round((stats.approved / stats.total) * 100) : 0}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        {/* Total Tests */}
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-100 dark:border-gray-800">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
              <TestTube className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </div>
          </div>
          <p className="text-2xl font-semibold text-gray-900 dark:text-white">
            {stats.total}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Total Tests</p>
          <div className="mt-3 h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
            <div className="h-full bg-gray-600 dark:bg-gray-400 rounded-full" style={{ width: '100%' }}></div>
          </div>
        </div>

        {/* Pending */}
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-100 dark:border-gray-800">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
              <Clock className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </div>
            {stats.pending > 0 && (
              <span className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400">
                <Activity className="w-3 h-3 animate-pulse" />
              </span>
            )}
          </div>
          <p className="text-2xl font-semibold text-gray-900 dark:text-white">
            {stats.pending}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Pending Review</p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
            {stats.total > 0 ? Math.round((stats.pending / stats.total) * 100) : 0}% under review
          </p>
        </div>

        {/* Approved */}
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-100 dark:border-gray-800">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
              <CheckCircle className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </div>
            {stats.approved > 0 && (
              <TrendingUp className="w-4 h-4 text-emerald-500" />
            )}
          </div>
          <p className="text-2xl font-semibold text-gray-900 dark:text-white">
            {stats.approved}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Approved</p>
          <div className="mt-3 h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-emerald-500 dark:bg-emerald-400 rounded-full transition-all duration-700" 
              style={{ width: `${stats.total > 0 ? (stats.approved / stats.total) * 100 : 0}%` }}
            ></div>
          </div>
        </div>

        {/* Total Earned */}
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-100 dark:border-gray-800">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
              <DollarSign className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </div>
          </div>
          <p className="text-2xl font-semibold text-emerald-600 dark:text-emerald-400">
            ${stats.totalEarnings.toFixed(2)}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Total Earned</p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
            ${(stats.totalEarnings / (stats.approved || 1)).toFixed(2)} avg per test
          </p>
        </div>

        {/* Paid Out */}
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-100 dark:border-gray-800">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
              <TrendingUp className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </div>
          </div>
          <p className="text-2xl font-semibold text-gray-900 dark:text-white">
            ${stats.paidEarnings.toFixed(2)}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Paid Out</p>
          <div className="mt-3 h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gray-600 dark:bg-gray-400 rounded-full transition-all duration-700" 
              style={{ width: `${stats.totalEarnings > 0 ? (stats.paidEarnings / stats.totalEarnings) * 100 : 0}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Performance & Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {/* Success Rate */}
        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
              <Target className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </div>
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Success Rate</span>
          </div>
          <div className="text-center mb-4">
            <div className="relative inline-flex items-center justify-center">
              <svg className="w-28 h-28 transform -rotate-90">
                <circle
                  cx="56"
                  cy="56"
                  r="48"
                  stroke="currentColor"
                  strokeWidth="6"
                  fill="none"
                  className="text-gray-100 dark:text-gray-800"
                />
                <circle
                  cx="56"
                  cy="56"
                  r="48"
                  stroke="currentColor"
                  strokeWidth="6"
                  fill="none"
                  strokeDasharray={`${2 * Math.PI * 48}`}
                  strokeDashoffset={`${2 * Math.PI * 48 * (1 - (stats.total > 0 ? (stats.approved / stats.total) : 0))}`}
                  className="text-emerald-500 dark:text-emerald-400 transition-all duration-1000"
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute">
                <div className="text-2xl font-semibold text-gray-900 dark:text-white">
                  {stats.total > 0 ? Math.round((stats.approved / stats.total) * 100) : 0}%
                </div>
              </div>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              {stats.approved} approved of {stats.total} total
            </p>
          </div>
        </div>

        {/* Activity Status */}
        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
              <Activity className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </div>
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Active Status</span>
          </div>
          <div className="space-y-3">
            <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600 dark:text-gray-400">Tests Available</span>
                <div className="flex items-center gap-1">
                  <TestTube className="w-4 h-4 text-gray-500" />
                  <span className="text-lg font-semibold text-gray-900 dark:text-white">{availableTests.length}</span>
                </div>
              </div>
              <div className="h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div className="h-full bg-gray-500 dark:bg-gray-400 rounded-full" style={{ width: '75%' }}></div>
              </div>
            </div>
            <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600 dark:text-gray-400">Pending Review</span>
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4 text-amber-500" />
                  <span className="text-lg font-semibold text-gray-900 dark:text-white">{stats.pending}</span>
                </div>
              </div>
              <div className="h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-amber-500 dark:bg-amber-400 rounded-full" 
                  style={{ width: `${stats.total > 0 ? (stats.pending / stats.total) * 100 : 0}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Milestone */}
        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
              <TrendingUp className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </div>
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Next Milestone</span>
          </div>
          <div className="space-y-3">
            <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600 dark:text-gray-400">Progress to 10 tests</span>
                <span className="text-sm font-semibold text-gray-900 dark:text-white">
                  {Math.min(stats.total, 10)}/10
                </span>
              </div>
              <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gray-600 dark:bg-gray-400 rounded-full transition-all duration-700" 
                  style={{ width: `${Math.min((stats.total / 10) * 100, 100)}%` }}
                ></div>
              </div>
            </div>
            {stats.total >= 10 ? (
              <div className="text-center p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg border border-emerald-200 dark:border-emerald-800">
                <span className="text-sm font-medium text-emerald-700 dark:text-emerald-400">🎉 Milestone Reached!</span>
              </div>
            ) : (
              <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {10 - stats.total} more to go!
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6 bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-1.5">
        <nav className="flex space-x-1">
          <button
            onClick={() => setActiveTab('available')}
            className={`flex-1 px-4 py-2.5 rounded-lg font-medium text-sm transition-all ${
              activeTab === 'available'
                ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900'
                : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <TestTube className="w-4 h-4" />
              <span>Available Tests</span>
              <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${
                activeTab === 'available'
                  ? 'bg-white/20 dark:bg-gray-900/20'
                  : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
              }`}>
                {availableTests.length}
              </span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('my-submissions')}
            className={`flex-1 px-4 py-2.5 rounded-lg font-medium text-sm transition-all ${
              activeTab === 'my-submissions'
                ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900'
                : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <CheckCircle className="w-4 h-4" />
              <span>My Submissions</span>
              <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${
                activeTab === 'my-submissions'
                  ? 'bg-white/20 dark:bg-gray-900/20'
                  : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
              }`}>
                {submissions.length}
              </span>
            </div>
          </button>
        </nav>
      </div>

      {/* Available Tests Tab */}
      {activeTab === 'available' && (
        <div>
          {/* Search and Filter */}
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search available tests..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-gray-100 focus:border-transparent dark:bg-gray-900 dark:text-white transition-all"
              />
            </div>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-4 py-2.5 text-sm border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-gray-100 focus:border-transparent dark:bg-gray-900 dark:text-white transition-all"
            >
              <option value="all">All Types</option>
              <option value="basic_survey">Basic Survey</option>
              <option value="video_insights">Video Insights</option>
              <option value="deep_dive">Deep Dive</option>
            </select>
          </div>

          {filteredAvailableTests.length === 0 ? (
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-12 text-center">
              <div className="p-4 bg-gray-100 dark:bg-gray-800 rounded-xl inline-block mb-4">
                <TestTube className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                No available tests
              </h3>
              <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-sm mx-auto">
                {searchTerm || filterType !== 'all' 
                  ? 'Try adjusting your search or filter criteria'
                  : 'Check back later for new testing opportunities'
                }
              </p>
              <Link
                href="/marketplace"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 font-medium rounded-lg hover:bg-gray-800 dark:hover:bg-gray-100 transition-all"
              >
                Browse Marketplace
              </Link>
            </div>
          ) : (
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 divide-y divide-gray-100 dark:divide-gray-800">
              {filteredAvailableTests.map((test) => (
                <div
                  key={test.id}
                  className="p-5 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                >
                  <div className="flex flex-col lg:flex-row justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                          {test.title}
                        </h3>
                        <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                          {test.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-3 line-clamp-1">
                        {test.description}
                      </p>
                      <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                        <div className="flex items-center gap-1">
                          <DollarSign className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span className="font-medium text-emerald-600 dark:text-emerald-400">
                            ${test.price_per_tester}
                          </span>
                          <span>per tester</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <TestTube className="w-3.5 h-3.5" />
                          <span>{test.test_type}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          <span>
                            {test.test_type === 'basic_survey' ? '5-7 min' :
                             test.test_type === 'video_insights' ? '10-15 min' : '10-15 min'}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center">
                      <Link
                        href={`/marketplace/${test.id}`}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-lg hover:bg-gray-800 dark:hover:bg-gray-100 transition-all"
                      >
                        <TestTube className="w-4 h-4" />
                        <span>Start Test</span>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* My Submissions Tab */}
      {activeTab === 'my-submissions' && (
        <div>
          {submissions.length === 0 ? (
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-12 text-center">
              <div className="p-4 bg-gray-100 dark:bg-gray-800 rounded-xl inline-block mb-4">
                <AlertCircle className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                No submissions yet
              </h3>
              <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-sm mx-auto">
                Start testing projects to build your portfolio and earn money
              </p>
              <button
                onClick={() => setActiveTab('available')}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 font-medium rounded-lg hover:bg-gray-800 dark:hover:bg-gray-100 transition-all"
              >
                View Available Tests
              </button>
            </div>
          ) : (
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 divide-y divide-gray-100 dark:divide-gray-800">
              {submissions.map((submission) => (
                <div
                  key={submission.id}
                  className="p-5 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                >
                  <div className="flex flex-col lg:flex-row justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                          {submission.project?.title || 'Project'}
                        </h3>
                        <span
                          className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                            submission.status === 'approved'
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                              : submission.status === 'rejected'
                              ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                              : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                          }`}
                        >
                          {submission.status}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                        Submitted {new Date(submission.created_at).toLocaleDateString()}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-1">
                        {submission.test_results}
                      </p>
                      <div className="flex flex-wrap items-center gap-4 text-xs">
                        <div className="flex items-center gap-1">
                          <DollarSign className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span className="font-medium text-emerald-600 dark:text-emerald-400">
                            ${submission.payout_amount}
                          </span>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded text-xs font-medium ${
                            submission.payout_status === 'paid'
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                              : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                          }`}
                        >
                          {submission.payout_status}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center">
                      <Link
                        href={`/marketplace/${submission.test_id}`}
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
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        <Link
          href="/tester/earnings"
          className="group flex items-center gap-4 p-4 bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 hover:border-gray-200 dark:hover:border-gray-700 transition-all"
        >
          <div className="p-3 bg-gray-100 dark:bg-gray-800 rounded-lg group-hover:bg-gray-200 dark:group-hover:bg-gray-700 transition-colors">
            <DollarSign className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </div>
          <span className="font-medium text-gray-900 dark:text-white">
            View Earnings
          </span>
          <ChevronRight className="w-4 h-4 text-gray-400 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
        </Link>

        <Link
          href="/tester/profile"
          className="group flex items-center gap-4 p-4 bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 hover:border-gray-200 dark:hover:border-gray-700 transition-all"
        >
          <div className="p-3 bg-gray-100 dark:bg-gray-800 rounded-lg group-hover:bg-gray-200 dark:group-hover:bg-gray-700 transition-colors">
            <Target className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </div>
          <span className="font-medium text-gray-900 dark:text-white">
            Edit Profile
          </span>
          <ChevronRight className="w-4 h-4 text-gray-400 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
        </Link>

        <Link
          href="/marketplace"
          className="group flex items-center gap-4 p-4 bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 hover:border-gray-200 dark:hover:border-gray-700 transition-all"
        >
          <div className="p-3 bg-gray-100 dark:bg-gray-800 rounded-lg group-hover:bg-gray-200 dark:group-hover:bg-gray-700 transition-colors">
            <TestTube className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </div>
          <span className="font-medium text-gray-900 dark:text-white">
            Browse Marketplace
          </span>
          <ChevronRight className="w-4 h-4 text-gray-400 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
        </Link>
      </div>
    </div>
  )
}
