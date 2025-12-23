'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase/client'
import { TestSubmission, Project } from '@/lib/types/database.types'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { TestTube, DollarSign, Eye, TrendingUp, Clock, Search, Filter, CheckCircle, XCircle, AlertCircle, Activity, Target, Award, Zap, ArrowUpRight, Calendar, Star, TrendingDown } from 'lucide-react'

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
      {/* Hero Header with Gradient Background */}
        <div className="relative mb-8 overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600 via-green-600 to-teal-600 p-8">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS1vcGFjaXR5PSIwLjA1IiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-30"></div>
          <div className="relative">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-white/20 backdrop-blur-sm rounded-lg">
                <Award className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-4xl font-bold text-white">
                Tester Workspace
              </h1>
            </div>
            <p className="text-lg text-white/90 mb-4">
              Complete tests and earn money for your valuable feedback
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-xl">
                <Star className="w-5 h-5 text-yellow-300" />
                <span className="text-white font-semibold">
                  {stats.total > 0 ? Math.round((stats.approved / stats.total) * 100) : 0}% Success Rate
                </span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-xl">
                <DollarSign className="w-5 h-5 text-green-300" />
                <span className="text-white font-semibold">
                  ${stats.totalEarnings.toFixed(2)} Earned
                </span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-xl">
                <Activity className="w-5 h-5 text-blue-300" />
                <span className="text-white font-semibold">
                  {availableTests.length} Available Tests
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Stats Dashboard */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <div className="group bg-white dark:bg-gray-900 rounded-2xl shadow-lg hover:shadow-2xl p-6 border-2 border-indigo-200 dark:border-indigo-800 hover:border-indigo-500 dark:hover:border-indigo-500 transition-all hover:-translate-y-1">
            <div className="flex items-center justify-between mb-3">
              <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg group-hover:shadow-indigo-500/50 transition-all">
                <TestTube className="w-6 h-6 text-white" />
              </div>
              <ArrowUpRight className="w-5 h-5 text-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
              Total Tests
            </p>
            <p className="text-4xl font-bold text-gray-900 dark:text-white mb-3">
              {stats.total}
            </p>
            <div className="h-2 bg-indigo-200 dark:bg-indigo-900/40 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-indigo-600 to-purple-600 transition-all duration-1000" style={{ width: '100%' }}></div>
            </div>
          </div>

          <div className="group bg-white dark:bg-gray-900 rounded-2xl shadow-lg hover:shadow-2xl p-6 border-2 border-yellow-200 dark:border-yellow-800 hover:border-yellow-500 dark:hover:border-yellow-500 transition-all hover:-translate-y-1">
            <div className="flex items-center justify-between mb-3">
              <div className="p-3 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-xl shadow-lg group-hover:shadow-yellow-500/50 transition-all">
                <Clock className="w-6 h-6 text-white" />
              </div>
              <Activity className="w-5 h-5 text-yellow-500 animate-pulse" />
            </div>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
              Pending
            </p>
            <p className="text-4xl font-bold text-gray-900 dark:text-white mb-1">
              {stats.pending}
            </p>
            <div className="text-xs font-semibold text-yellow-600 dark:text-yellow-400">
              {stats.total > 0 ? Math.round((stats.pending / stats.total) * 100) : 0}% under review
            </div>
          </div>

          <div className="group bg-white dark:bg-gray-900 rounded-2xl shadow-lg hover:shadow-2xl p-6 border-2 border-green-200 dark:border-green-800 hover:border-green-500 dark:hover:border-green-500 transition-all hover:-translate-y-1">
            <div className="flex items-center justify-between mb-3">
              <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl shadow-lg group-hover:shadow-green-500/50 transition-all">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
              Approved
            </p>
            <p className="text-4xl font-bold text-gray-900 dark:text-white mb-3">
              {stats.approved}
            </p>
            <div className="h-2 bg-green-200 dark:bg-green-900/40 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-green-600 to-emerald-600 transition-all duration-1000" 
                style={{ width: `${stats.total > 0 ? (stats.approved / stats.total) * 100 : 0}%` }}
              ></div>
            </div>
          </div>

          <div className="group bg-white dark:bg-gray-900 rounded-2xl shadow-lg hover:shadow-2xl p-6 border-2 border-green-200 dark:border-green-800 hover:border-green-500 dark:hover:border-green-500 transition-all hover:-translate-y-1">
            <div className="flex items-center justify-between mb-3">
              <div className="p-3 bg-gradient-to-br from-green-600 to-teal-600 rounded-xl shadow-lg group-hover:shadow-green-500/50 transition-all">
                <DollarSign className="w-6 h-6 text-white" />
              </div>
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
              Total Earned
            </p>
            <p className="text-4xl font-bold text-green-600 dark:text-green-400 mb-1">
              ${stats.totalEarnings.toFixed(2)}
            </p>
            <div className="text-xs font-semibold text-gray-600 dark:text-gray-400">
              ${(stats.totalEarnings / (stats.approved || 1)).toFixed(2)} avg per test
            </div>
          </div>

          <div className="group bg-white dark:bg-gray-900 rounded-2xl shadow-lg hover:shadow-2xl p-6 border-2 border-blue-200 dark:border-blue-800 hover:border-blue-500 dark:hover:border-blue-500 transition-all hover:-translate-y-1">
            <div className="flex items-center justify-between mb-3">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl shadow-lg group-hover:shadow-blue-500/50 transition-all">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <CheckCircle className="w-5 h-5 text-blue-500" />
            </div>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
              Paid Out
            </p>
            <p className="text-4xl font-bold text-gray-900 dark:text-white mb-3">
              ${stats.paidEarnings.toFixed(2)}
            </p>
            <div className="h-2 bg-blue-200 dark:bg-blue-900/40 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-blue-600 to-cyan-600 transition-all duration-1000" 
                style={{ width: `${stats.totalEarnings > 0 ? (stats.paidEarnings / stats.totalEarnings) * 100 : 0}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Enhanced Achievement & Performance Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Performance Score with Circular Progress */}
          <div className="relative overflow-hidden bg-gradient-to-br from-purple-500 via-pink-500 to-rose-500 p-1 rounded-2xl shadow-xl hover:shadow-2xl transition-all hover:-translate-y-1">
            <div className="bg-white dark:bg-gray-900 p-6 rounded-[14px] h-full">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl shadow-lg">
                  <Star className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">Success Rate</h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Your approval ratio</p>
                </div>
              </div>
              <div className="text-center mb-4">
                <div className="relative inline-flex items-center justify-center">
                  <svg className="w-32 h-32 transform -rotate-90">
                    <circle
                      cx="64"
                      cy="64"
                      r="56"
                      stroke="currentColor"
                      strokeWidth="8"
                      fill="none"
                      className="text-gray-200 dark:text-gray-800"
                    />
                    <circle
                      cx="64"
                      cy="64"
                      r="56"
                      stroke="url(#gradient1)"
                      strokeWidth="8"
                      fill="none"
                      strokeDasharray={`${2 * Math.PI * 56}`}
                      strokeDashoffset={`${2 * Math.PI * 56 * (1 - (stats.total > 0 ? (stats.approved / stats.total) : 0))}`}
                      className="transition-all duration-1000"
                      strokeLinecap="round"
                    />
                    <defs>
                      <linearGradient id="gradient1" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#a855f7" />
                        <stop offset="100%" stopColor="#ec4899" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute">
                    <div className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                      {stats.total > 0 ? Math.round((stats.approved / stats.total) * 100) : 0}%
                    </div>
                  </div>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                  {stats.approved} approved of {stats.total} total
                </p>
              </div>
            </div>
          </div>

          {/* Activity Status with Enhanced Design */}
          <div className="relative overflow-hidden bg-gradient-to-br from-orange-500 via-red-500 to-pink-500 p-1 rounded-2xl shadow-xl hover:shadow-2xl transition-all hover:-translate-y-1">
            <div className="bg-white dark:bg-gray-900 p-6 rounded-[14px] h-full">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl shadow-lg">
                  <Activity className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">Active Status</h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Keep testing!</p>
                </div>
              </div>
              <div className="space-y-4">
                <div className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Tests Available</span>
                    <div className="flex items-center gap-1">
                      <TestTube className="w-4 h-4 text-blue-600" />
                      <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">{availableTests.length}</span>
                    </div>
                  </div>
                  <div className="h-2 bg-blue-200 dark:bg-blue-900/40 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 animate-pulse" style={{ width: '75%' }}></div>
                  </div>
                </div>
                <div className="p-4 bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 rounded-xl border border-yellow-200 dark:border-yellow-800">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Pending Review</span>
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4 text-yellow-600" />
                      <span className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{stats.pending}</span>
                    </div>
                  </div>
                  <div className="h-2 bg-yellow-200 dark:bg-yellow-900/40 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-yellow-600 to-orange-600 animate-pulse" style={{ width: `${stats.total > 0 ? (stats.pending / stats.total) * 100 : 0}%` }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Milestone Tracker with Modern Design */}
          <div className="relative overflow-hidden bg-gradient-to-br from-indigo-500 via-blue-500 to-cyan-500 p-1 rounded-2xl shadow-xl hover:shadow-2xl transition-all hover:-translate-y-1">
            <div className="bg-white dark:bg-gray-900 p-6 rounded-[14px] h-full">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-xl shadow-lg">
                  <Target className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-bold bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">Next Milestone</h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Keep up the great work!</p>
                </div>
              </div>
              <div className="space-y-4">
                <div className="p-4 bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-900/20 dark:to-blue-900/20 rounded-xl border border-indigo-200 dark:border-indigo-800">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-400">To 10 tests</span>
                    <span className="text-lg font-bold bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">
                      {Math.min(stats.total, 10)}/10
                    </span>
                  </div>
                  <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden shadow-inner">
                    <div 
                      className="h-full bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-600 transition-all duration-1000 shadow-lg" 
                      style={{ width: `${Math.min((stats.total / 10) * 100, 100)}%` }}
                    ></div>
                  </div>
                </div>
                {stats.total >= 10 ? (
                  <div className="text-center p-4 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl shadow-lg">
                    <div className="flex items-center justify-center gap-2">
                      <Award className="w-5 h-5 text-white" />
                      <span className="text-sm font-bold text-white">🎉 Milestone Reached!</span>
                    </div>
                  </div>
                ) : (
                  <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {10 - stats.total} more to go!
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Modern Tabs */}
        <div className="mb-8 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-2 shadow-lg">
          <nav className="flex space-x-2">
            <button
              onClick={() => setActiveTab('available')}
              className={`flex-1 pb-4 px-6 py-3 rounded-xl font-semibold text-sm transition-all duration-300 ${
                activeTab === 'available'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg scale-105'
                  : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                <TestTube className="w-5 h-5" />
                <span>Available Tests</span>
                <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                  activeTab === 'available'
                    ? 'bg-white/20'
                    : 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400'
                }`}>
                  {availableTests.length}
                </span>
              </div>
            </button>
            <button
              onClick={() => setActiveTab('my-submissions')}
              className={`flex-1 pb-4 px-6 py-3 rounded-xl font-semibold text-sm transition-all duration-300 ${
                activeTab === 'my-submissions'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg scale-105'
                  : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                <CheckCircle className="w-5 h-5" />
                <span>My Submissions</span>
                <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                  activeTab === 'my-submissions'
                    ? 'bg-white/20'
                    : 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400'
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

