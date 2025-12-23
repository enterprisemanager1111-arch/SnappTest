'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase/client'
import { TestSubmission, Project } from '@/lib/types/database.types'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { TestTube, DollarSign, Eye, TrendingUp, Clock, Search, Filter, CheckCircle, XCircle, AlertCircle, Activity, Target } from 'lucide-react'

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
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  return (
    <div className="w-full">
      {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Tester Workspace
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Complete tests and earn money for your feedback
          </p>
        </div>

        {/* Stats Dashboard */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-lg shadow-md p-6 border border-indigo-200 dark:border-indigo-800 hover:shadow-lg transition-all">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Total Tests
              </span>
              <TestTube className="w-5 h-5 text-indigo-600" />
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">
              {stats.total}
            </p>
            <div className="mt-2 h-1 bg-indigo-200 dark:bg-indigo-900/40 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-indigo-600 to-purple-600" style={{ width: '100%' }}></div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 rounded-lg shadow-md p-6 border border-yellow-200 dark:border-yellow-800 hover:shadow-lg transition-all">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Pending
              </span>
              <Clock className="w-5 h-5 text-yellow-600" />
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">
              {stats.pending}
            </p>
            <div className="mt-2 text-xs text-gray-600 dark:text-gray-400">
              {stats.total > 0 ? Math.round((stats.pending / stats.total) * 100) : 0}% under review
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-lg shadow-md p-6 border border-green-200 dark:border-green-800 hover:shadow-lg transition-all">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Approved
              </span>
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">
              {stats.approved}
            </p>
            <div className="mt-2 h-1 bg-green-200 dark:bg-green-900/40 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-green-600 to-emerald-600" style={{ width: `${stats.total > 0 ? (stats.approved / stats.total) * 100 : 0}%` }}></div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-teal-50 dark:from-green-900/20 dark:to-teal-900/20 rounded-lg shadow-md p-6 border border-green-200 dark:border-green-800 hover:shadow-lg transition-all">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Total Earned
              </span>
              <DollarSign className="w-5 h-5 text-green-600" />
            </div>
            <p className="text-3xl font-bold text-green-600 dark:text-green-400">
              ${stats.totalEarnings.toFixed(2)}
            </p>
            <div className="mt-2 text-xs text-gray-600 dark:text-gray-400">
              ${(stats.totalEarnings / (stats.approved || 1)).toFixed(2)} avg per test
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-lg shadow-md p-6 border border-blue-200 dark:border-blue-800 hover:shadow-lg transition-all">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Paid Out
              </span>
              <TrendingUp className="w-5 h-5 text-blue-600" />
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">
              ${stats.paidEarnings.toFixed(2)}
            </p>
            <div className="mt-2 h-1 bg-blue-200 dark:bg-blue-900/40 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-blue-600 to-cyan-600" style={{ width: `${stats.totalEarnings > 0 ? (stats.paidEarnings / stats.totalEarnings) * 100 : 0}%` }}></div>
            </div>
          </div>
        </div>

        {/* Achievement & Performance Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Performance Score */}
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 p-6 rounded-xl border border-purple-200 dark:border-purple-800 hover:shadow-lg transition-all">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-purple-100 dark:bg-purple-900/40 rounded-lg">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">Success Rate</h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">Your approval ratio</p>
              </div>
            </div>
            <div className="text-center">
              <div className="text-5xl font-bold text-purple-600 dark:text-purple-400">
                {stats.total > 0 ? Math.round((stats.approved / stats.total) * 100) : 0}%
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                {stats.approved} approved of {stats.total} total
              </p>
            </div>
          </div>

          {/* Completion Streak */}
          <div className="bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 p-6 rounded-xl border border-orange-200 dark:border-orange-800 hover:shadow-lg transition-all">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-orange-100 dark:bg-orange-900/40 rounded-lg">
                <Activity className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">Active Status</h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">Keep testing!</p>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">Tests Available</span>
                <span className="text-xl font-bold text-gray-900 dark:text-white">{availableTests.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">Pending Review</span>
                <span className="text-xl font-bold text-yellow-600 dark:text-yellow-400">{stats.pending}</span>
              </div>
            </div>
          </div>

          {/* Quick Action Card */}
          <div className="bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-900/20 dark:to-blue-900/20 p-6 rounded-xl border border-indigo-200 dark:border-indigo-800 hover:shadow-lg transition-all">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-indigo-100 dark:bg-indigo-900/40 rounded-lg">
                <Target className="w-6 h-6 text-indigo-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">Next Milestone</h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">Keep up the great work!</p>
              </div>
            </div>
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-gray-600 dark:text-gray-400">To 10 tests</span>
                  <span className="text-sm font-semibold text-indigo-600">{Math.min(stats.total, 10)}/10</span>
                </div>
                <div className="h-2 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-indigo-600 to-blue-600 transition-all duration-500" 
                    style={{ width: `${Math.min((stats.total / 10) * 100, 100)}%` }}
                  ></div>
                </div>
              </div>
              {stats.total >= 10 && (
                <div className="text-center p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                  <span className="text-sm font-semibold text-green-600 dark:text-green-400">🎉 Milestone Reached!</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-6 border-b border-gray-200 dark:border-gray-800">
          <nav className="flex space-x-8">
            <button
              onClick={() => setActiveTab('available')}
              className={`pb-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'available'
                  ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              Available Tests ({availableTests.length})
            </button>
            <button
              onClick={() => setActiveTab('my-submissions')}
              className={`pb-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'my-submissions'
                  ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              My Submissions ({submissions.length})
            </button>
          </nav>
        </div>

        {/* Available Tests Tab */}
        {activeTab === 'available' && (
          <div>
            {/* Search and Filter */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search available tests..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent dark:bg-gray-900 dark:text-white"
                />
              </div>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent dark:bg-gray-900 dark:text-white"
              >
                <option value="all">All Types</option>
                <option value="basic_survey">Basic Survey</option>
                <option value="video_insights">Video Insights</option>
                <option value="deep_dive">Deep Dive</option>
              </select>
            </div>

            {filteredAvailableTests.length === 0 ? (
              <div className="text-center py-16 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800">
                <TestTube className="w-20 h-20 text-gray-400 mx-auto mb-4" />
                <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
                  No available tests
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  {searchTerm || filterType !== 'all' 
                    ? 'Try adjusting your search or filter criteria'
                    : 'Check back later for new testing opportunities'
                  }
                </p>
                <Link
                  href="/marketplace"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-semibold"
                >
                  Browse Marketplace
                </Link>
              </div>
            ) : (
              <div className="grid gap-4">
                {filteredAvailableTests.map((test) => (
                  <div
                    key={test.id}
                    className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-800 hover:shadow-lg transition-shadow"
                  >
                    <div className="flex flex-col lg:flex-row justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-start gap-3 mb-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                                {test.title}
                              </h3>
                              <span className="px-3 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                                {test.status}
                              </span>
                            </div>
                            <p className="text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                              {test.description}
                            </p>
                            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                              <div className="flex items-center gap-1">
                                <DollarSign className="w-4 h-4 text-green-600" />
                                <span className="font-semibold text-green-600 dark:text-green-400">
                                  ${test.price_per_tester}
                                </span>
                                <span className="text-gray-500">per tester</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <TestTube className="w-4 h-4" />
                                <span>Type: {test.test_type}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Clock className="w-4 h-4" />
                                <span>
                                  {test.test_type === 'basic_survey' ? '5-7 min' :
                                   test.test_type === 'video_insights' ? '10-15 min' : '10-15 min'}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex lg:flex-col gap-2">
                        <Link
                          href={`/marketplace/${test.id}`}
                          className="flex items-center justify-center gap-2 px-6 py-2 bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg transition-colors font-semibold"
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
              <div className="text-center py-16 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800">
                <AlertCircle className="w-20 h-20 text-gray-400 mx-auto mb-4" />
                <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
                  No submissions yet
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Start testing projects to build your portfolio and earn money
                </p>
                <button
                  onClick={() => setActiveTab('available')}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-semibold"
                >
                  View Available Tests
                </button>
              </div>
            ) : (
              <div className="grid gap-4">
                {submissions.map((submission) => (
                  <div
                    key={submission.id}
                    className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-800"
                  >
                    <div className="flex flex-col lg:flex-row justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-start gap-3 mb-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                {submission.project?.title || 'Project'}
                              </h3>
                              <span
                                className={`px-3 py-1 text-xs font-semibold rounded-full ${
                                  submission.status === 'approved'
                                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                    : submission.status === 'rejected'
                                    ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                                    : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                                }`}
                              >
                                {submission.status}
                              </span>
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                              Submitted {new Date(submission.created_at).toLocaleDateString()}
                            </p>
                            <p className="text-gray-700 dark:text-gray-300 mb-3 line-clamp-2">
                              {submission.test_results}
                            </p>
                            <div className="flex flex-wrap items-center gap-4 text-sm">
                              <div className="flex items-center gap-1">
                                <DollarSign className="w-4 h-4 text-green-600" />
                                <span className="font-semibold text-green-600 dark:text-green-400">
                                  ${submission.payout_amount}
                                </span>
                              </div>
                              <span
                                className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                  submission.payout_status === 'paid'
                                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                    : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                                }`}
                              >
                                {submission.payout_status}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex lg:flex-col gap-2">
                        <Link
                          href={`/marketplace/${submission.test_id}`}
                          className="flex items-center justify-center gap-2 px-4 py-2 text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 rounded-lg transition-colors font-medium"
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
    </div>
  )
}

