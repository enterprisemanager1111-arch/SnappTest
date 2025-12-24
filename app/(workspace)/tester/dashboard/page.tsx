'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase/client'
import { TestSubmission, Project } from '@/lib/types/database.types'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { TestTube, DollarSign, Eye, TrendingUp, Clock, Search, CheckCircle, XCircle, AlertCircle, Activity, Target, ChevronRight, Sparkles, Zap, Award, Rocket, Star, ArrowUpRight } from 'lucide-react'
import { TesterDashboardSkeleton } from '@/components/LoadingSkeleton'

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
    return <TesterDashboardSkeleton />
  }

  return (
    <div className="w-full relative">
      {/* Decorative background elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-br from-emerald-400/10 to-teal-400/10 rounded-full blur-3xl animate-float-slow"></div>
        <div className="absolute top-1/2 -left-40 w-80 h-80 bg-gradient-to-br from-violet-400/10 to-purple-400/10 rounded-full blur-3xl animate-float-slow animation-delay-4000"></div>
        <div className="absolute -bottom-20 right-1/4 w-64 h-64 bg-gradient-to-br from-blue-400/10 to-indigo-400/10 rounded-full blur-3xl animate-float-slow animation-delay-2000"></div>
      </div>

      {/* Header */}
      <div className="mb-8 relative animate-fade-in-up">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 animate-pulse-ring">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 dark:from-emerald-400 dark:via-teal-400 dark:to-cyan-400 bg-clip-text text-transparent">
                Tester Workspace
              </h1>
            </div>
            <p className="text-gray-500 dark:text-gray-400 ml-12">
              Complete tests and earn money for your valuable feedback
            </p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl border border-white/50 dark:border-gray-700/50 shadow-lg">
            <Award className="w-5 h-5 text-amber-500" />
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Success Rate:</span>
            <span className="text-lg font-bold bg-gradient-to-r from-emerald-500 to-teal-500 bg-clip-text text-transparent">
              {stats.total > 0 ? Math.round((stats.approved / stats.total) * 100) : 0}%
            </span>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        {/* Total Tests */}
        <div className="group relative bg-white dark:bg-gray-900/80 backdrop-blur-sm p-5 rounded-2xl border border-white/50 dark:border-gray-700/50 shadow-lg shadow-indigo-500/5 hover:shadow-xl hover:shadow-indigo-500/10 transition-all duration-300 hover:-translate-y-1 animate-fade-in-up overflow-hidden" style={{ animationDelay: '100ms' }}>
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 via-transparent to-violet-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div className="relative">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2.5 bg-gradient-to-br from-indigo-400 to-violet-500 rounded-xl shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-transform duration-300">
                <TestTube className="w-5 h-5 text-white" />
              </div>
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">
              {stats.total}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 font-medium">Total Tests</p>
            <div className="mt-3 h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-indigo-400 to-violet-500 rounded-full transition-all duration-1000" style={{ width: '100%' }}></div>
            </div>
          </div>
        </div>

        {/* Pending */}
        <div className="group relative bg-white dark:bg-gray-900/80 backdrop-blur-sm p-5 rounded-2xl border border-white/50 dark:border-gray-700/50 shadow-lg shadow-amber-500/5 hover:shadow-xl hover:shadow-amber-500/10 transition-all duration-300 hover:-translate-y-1 animate-fade-in-up overflow-hidden" style={{ animationDelay: '200ms' }}>
          <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 via-transparent to-orange-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div className="relative">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2.5 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl shadow-lg shadow-amber-500/20 group-hover:scale-110 transition-transform duration-300">
                <Clock className="w-5 h-5 text-white" />
              </div>
              {stats.pending > 0 && (
                <span className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-full text-xs font-medium">
                  <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse"></span>
                  Review
                </span>
              )}
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">
              {stats.pending}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 font-medium">Pending Review</p>
            <p className="text-xs text-amber-600/70 dark:text-amber-400/70 mt-2 font-medium">
              {stats.total > 0 ? Math.round((stats.pending / stats.total) * 100) : 0}% under review
            </p>
          </div>
        </div>

        {/* Approved */}
        <div className="group relative bg-white dark:bg-gray-900/80 backdrop-blur-sm p-5 rounded-2xl border border-white/50 dark:border-gray-700/50 shadow-lg shadow-emerald-500/5 hover:shadow-xl hover:shadow-emerald-500/10 transition-all duration-300 hover:-translate-y-1 animate-fade-in-up overflow-hidden" style={{ animationDelay: '300ms' }}>
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-transparent to-teal-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div className="relative">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2.5 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-xl shadow-lg shadow-emerald-500/20 group-hover:scale-110 transition-transform duration-300">
                <CheckCircle className="w-5 h-5 text-white" />
              </div>
              {stats.approved > 0 && (
                <TrendingUp className="w-5 h-5 text-emerald-500" />
              )}
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">
              {stats.approved}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 font-medium">Approved</p>
            <div className="mt-3 h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden shadow-inner">
              <div 
                className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full transition-all duration-1000 ease-out relative" 
                style={{ width: `${stats.total > 0 ? (stats.approved / stats.total) * 100 : 0}%` }}
              >
                <div className="absolute inset-0 bg-white/20 animate-shimmer"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Total Earned */}
        <div className="group relative bg-white dark:bg-gray-900/80 backdrop-blur-sm p-5 rounded-2xl border border-white/50 dark:border-gray-700/50 shadow-lg shadow-emerald-500/5 hover:shadow-xl hover:shadow-emerald-500/10 transition-all duration-300 hover:-translate-y-1 animate-fade-in-up overflow-hidden" style={{ animationDelay: '400ms' }}>
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-transparent to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div className="absolute -top-10 -right-10 w-24 h-24 bg-gradient-to-br from-emerald-400/20 to-teal-400/20 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500"></div>
          <div className="relative">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2.5 bg-gradient-to-br from-emerald-400 via-teal-400 to-cyan-500 rounded-xl shadow-lg shadow-emerald-500/20 group-hover:scale-110 transition-transform duration-300">
                <DollarSign className="w-5 h-5 text-white" />
              </div>
            </div>
            <p className="text-3xl font-bold bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 bg-clip-text text-transparent">
              ${stats.totalEarnings.toFixed(2)}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 font-medium">Total Earned</p>
            <p className="text-xs text-emerald-600/70 dark:text-emerald-400/70 mt-2 font-medium">
              ${(stats.totalEarnings / (stats.approved || 1)).toFixed(2)} avg per test
            </p>
          </div>
        </div>

        {/* Paid Out */}
        <div className="group relative bg-white dark:bg-gray-900/80 backdrop-blur-sm p-5 rounded-2xl border border-white/50 dark:border-gray-700/50 shadow-lg shadow-violet-500/5 hover:shadow-xl hover:shadow-violet-500/10 transition-all duration-300 hover:-translate-y-1 animate-fade-in-up overflow-hidden" style={{ animationDelay: '500ms' }}>
          <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 via-transparent to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div className="relative">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2.5 bg-gradient-to-br from-violet-400 to-purple-500 rounded-xl shadow-lg shadow-violet-500/20 group-hover:scale-110 transition-transform duration-300">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">
              ${stats.paidEarnings.toFixed(2)}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 font-medium">Paid Out</p>
            <div className="mt-3 h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-violet-400 to-purple-500 rounded-full transition-all duration-1000 ease-out" 
                style={{ width: `${stats.totalEarnings > 0 ? (stats.paidEarnings / stats.totalEarnings) * 100 : 0}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* Performance & Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {/* Success Rate */}
        <div className="relative bg-white dark:bg-gray-900/80 backdrop-blur-sm p-6 rounded-2xl border border-white/50 dark:border-gray-700/50 shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in-up overflow-hidden" style={{ animationDelay: '600ms' }}>
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-teal-500/5 to-cyan-500/5"></div>
          <div className="relative">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-xl shadow-lg shadow-emerald-500/20">
                <Target className="w-5 h-5 text-white" />
              </div>
              <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Success Rate</span>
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
                    className="text-gray-100 dark:text-gray-800"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    stroke="url(#successGradient)"
                    strokeWidth="8"
                    fill="none"
                    strokeDasharray={`${2 * Math.PI * 56}`}
                    strokeDashoffset={`${2 * Math.PI * 56 * (1 - (stats.total > 0 ? (stats.approved / stats.total) : 0))}`}
                    className="transition-all duration-1000"
                    strokeLinecap="round"
                  />
                  <defs>
                    <linearGradient id="successGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#10b981" />
                      <stop offset="50%" stopColor="#14b8a6" />
                      <stop offset="100%" stopColor="#06b6d4" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute flex flex-col items-center">
                  <div className="text-3xl font-bold bg-gradient-to-r from-emerald-500 to-teal-500 bg-clip-text text-transparent">
                    {stats.total > 0 ? Math.round((stats.approved / stats.total) * 100) : 0}%
                  </div>
                  <Sparkles className="w-4 h-4 text-amber-500 mt-1" />
                </div>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-3 font-medium">
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">{stats.approved}</span> approved of <span className="font-bold">{stats.total}</span> total
              </p>
            </div>
          </div>
        </div>

        {/* Activity Status */}
        <div className="relative bg-white dark:bg-gray-900/80 backdrop-blur-sm p-6 rounded-2xl border border-white/50 dark:border-gray-700/50 shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in-up overflow-hidden" style={{ animationDelay: '700ms' }}>
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 via-violet-500/5 to-purple-500/5"></div>
          <div className="absolute -bottom-20 -right-20 w-40 h-40 bg-gradient-to-br from-indigo-400/20 to-violet-400/20 rounded-full blur-3xl"></div>
          <div className="relative">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-gradient-to-br from-indigo-400 to-violet-500 rounded-xl shadow-lg shadow-indigo-500/20">
                <Activity className="w-5 h-5 text-white" />
              </div>
              <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Active Status</span>
            </div>
            <div className="space-y-3">
              <div className="p-4 bg-gradient-to-r from-indigo-50 to-violet-50 dark:from-indigo-900/20 dark:to-violet-900/20 rounded-xl border border-indigo-100 dark:border-indigo-800/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Tests Available</span>
                  <div className="flex items-center gap-2">
                    <TestTube className="w-4 h-4 text-indigo-500" />
                    <span className="text-xl font-bold text-indigo-600 dark:text-indigo-400">{availableTests.length}</span>
                  </div>
                </div>
                <div className="h-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-indigo-400 to-violet-500 rounded-full transition-all duration-500" style={{ width: '75%' }}></div>
                </div>
              </div>
              <div className="p-4 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-xl border border-amber-100 dark:border-amber-800/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Pending Review</span>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-amber-500" />
                    <span className="text-xl font-bold text-amber-600 dark:text-amber-400">{stats.pending}</span>
                  </div>
                </div>
                <div className="h-2 bg-amber-100 dark:bg-amber-900/30 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full transition-all duration-500" 
                    style={{ width: `${stats.total > 0 ? (stats.pending / stats.total) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Milestone */}
        <div className="relative bg-white dark:bg-gray-900/80 backdrop-blur-sm p-6 rounded-2xl border border-white/50 dark:border-gray-700/50 shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in-up overflow-hidden" style={{ animationDelay: '800ms' }}>
          <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 via-purple-500/5 to-pink-500/5"></div>
          <div className="absolute -top-20 -left-20 w-40 h-40 bg-gradient-to-br from-violet-400/20 to-purple-400/20 rounded-full blur-3xl"></div>
          <div className="relative">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-gradient-to-br from-violet-400 to-purple-500 rounded-xl shadow-lg shadow-violet-500/20">
                <Rocket className="w-5 h-5 text-white" />
              </div>
              <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Next Milestone</span>
            </div>
            <div className="space-y-3">
              <div className="p-4 bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-900/20 dark:to-purple-900/20 rounded-xl border border-violet-100 dark:border-violet-800/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Progress to 10 tests</span>
                  <span className="text-lg font-bold text-violet-600 dark:text-violet-400">
                    {Math.min(stats.total, 10)}/10
                  </span>
                </div>
                <div className="h-3 bg-violet-100 dark:bg-violet-900/30 rounded-full overflow-hidden shadow-inner">
                  <div 
                    className="h-full bg-gradient-to-r from-violet-400 via-purple-400 to-pink-400 rounded-full transition-all duration-1000 relative" 
                    style={{ width: `${Math.min((stats.total / 10) * 100, 100)}%` }}
                  >
                    <div className="absolute inset-0 bg-white/20 animate-shimmer"></div>
                  </div>
                </div>
              </div>
              {stats.total >= 10 ? (
                <div className="text-center p-4 bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 rounded-xl border border-emerald-200 dark:border-emerald-800/30">
                  <div className="flex items-center justify-center gap-2">
                    <Star className="w-5 h-5 text-amber-500" />
                    <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">Milestone Reached!</span>
                    <Star className="w-5 h-5 text-amber-500" />
                  </div>
                </div>
              ) : (
                <div className="text-center p-3 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
                  <span className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                    <span className="text-violet-600 dark:text-violet-400 font-bold">{10 - stats.total}</span> more to go! 🚀
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-2xl border border-white/50 dark:border-gray-700/50 shadow-lg p-2 animate-fade-in-up" style={{ animationDelay: '900ms' }}>
        <nav className="flex space-x-2">
          <button
            onClick={() => setActiveTab('available')}
            className={`flex-1 px-4 py-3 rounded-xl font-semibold text-sm transition-all duration-300 ${
              activeTab === 'available'
                ? 'bg-gradient-to-r from-indigo-500 via-violet-500 to-purple-500 text-white shadow-lg shadow-indigo-500/25'
                : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <TestTube className="w-4 h-4" />
              <span>Available Tests</span>
              <span className={`px-2 py-0.5 rounded-lg text-xs font-bold ${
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
            className={`flex-1 px-4 py-3 rounded-xl font-semibold text-sm transition-all duration-300 ${
              activeTab === 'my-submissions'
                ? 'bg-gradient-to-r from-indigo-500 via-violet-500 to-purple-500 text-white shadow-lg shadow-indigo-500/25'
                : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <CheckCircle className="w-4 h-4" />
              <span>My Submissions</span>
              <span className={`px-2 py-0.5 rounded-lg text-xs font-bold ${
                activeTab === 'my-submissions'
                  ? 'bg-white/20'
                  : 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400'
              }`}>
                {submissions.length}
              </span>
            </div>
          </button>
        </nav>
      </div>

      {/* Available Tests Tab */}
      {activeTab === 'available' && (
        <div className="animate-fade-in-up" style={{ animationDelay: '1000ms' }}>
          {/* Search and Filter */}
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <div className="flex-1 relative group">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
              <input
                type="text"
                placeholder="Search available tests..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 text-sm border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent dark:bg-gray-900/80 dark:text-white transition-all font-medium bg-white/80 backdrop-blur-sm"
              />
            </div>
            <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="modern-select px-4 text-sm text-foreground"
              >
                <option value="all">All Types</option>
                <option value="basic_survey">Basic Survey</option>
                <option value="video_insights">Video Insights</option>
                <option value="deep_dive">Deep Dive</option>
              </select>
          </div>

          {filteredAvailableTests.length === 0 ? (
            <div className="relative bg-white dark:bg-gray-900/80 backdrop-blur-sm rounded-2xl border border-white/50 dark:border-gray-700/50 shadow-lg p-12 text-center overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/50 via-violet-50/50 to-purple-50/50 dark:from-indigo-900/10 dark:via-violet-900/10 dark:to-purple-900/10"></div>
              <div className="relative">
                <div className="p-4 bg-gradient-to-br from-indigo-400 via-violet-400 to-purple-500 rounded-2xl inline-block mb-4 shadow-lg shadow-indigo-500/30 animate-bounce-slow">
                  <TestTube className="w-10 h-10 text-white" />
                </div>
                <h3 className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400 bg-clip-text text-transparent mb-2">
                  No available tests
                </h3>
                <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-sm mx-auto font-medium">
                  {searchTerm || filterType !== 'all' 
                    ? 'Try adjusting your search or filter criteria'
                    : 'Check back later for new testing opportunities'
                  }
                </p>
                <Link
                  href="/marketplace"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-500 via-violet-500 to-purple-500 hover:from-indigo-600 hover:via-violet-600 hover:to-purple-600 text-white font-semibold rounded-xl shadow-lg shadow-indigo-500/25 hover:shadow-xl hover:shadow-indigo-500/30 transition-all duration-300"
                >
                  Browse Marketplace
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="relative bg-white dark:bg-gray-900/80 backdrop-blur-sm rounded-2xl border border-white/50 dark:border-gray-700/50 shadow-lg divide-y divide-gray-100 dark:divide-gray-800 overflow-hidden">
              {filteredAvailableTests.map((test, index) => (
                <div
                  key={test.id}
                  className="group p-5 hover:bg-gradient-to-r hover:from-indigo-50/50 hover:to-violet-50/50 dark:hover:from-indigo-900/10 dark:hover:to-violet-900/10 transition-all duration-300"
                  style={{ animationDelay: `${1100 + index * 50}ms` }}
                >
                  <div className="flex flex-col lg:flex-row justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-sm font-bold text-gray-900 dark:text-white truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                          {test.title}
                        </h3>
                        <span className="flex items-center gap-1.5 px-2.5 py-1 bg-gradient-to-r from-emerald-100 to-teal-100 dark:from-emerald-900/30 dark:to-teal-900/30 text-emerald-600 dark:text-emerald-400 rounded-full text-xs font-semibold">
                          <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                          {test.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-3 line-clamp-1">
                        {test.description}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 text-xs">
                        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 rounded-lg border border-emerald-100 dark:border-emerald-800/30">
                          <DollarSign className="w-4 h-4 text-emerald-500" />
                          <span className="font-bold text-emerald-600 dark:text-emerald-400">
                            ${test.price_per_tester}
                          </span>
                          <span className="text-emerald-600/70 dark:text-emerald-400/70">per tester</span>
                        </div>
                        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-indigo-50 to-violet-50 dark:from-indigo-900/20 dark:to-violet-900/20 rounded-lg border border-indigo-100 dark:border-indigo-800/30">
                          <TestTube className="w-4 h-4 text-indigo-500" />
                          <span className="text-indigo-600 dark:text-indigo-400 font-medium">{test.test_type}</span>
                        </div>
                        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-900/20 dark:to-purple-900/20 rounded-lg border border-violet-100 dark:border-violet-800/30">
                          <Clock className="w-4 h-4 text-violet-500" />
                          <span className="text-violet-600 dark:text-violet-400 font-medium">
                            {test.test_type === 'basic_survey' ? '5-7 min' :
                             test.test_type === 'video_insights' ? '10-15 min' : '10-15 min'}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center">
                      <Link
                        href={`/marketplace/${test.id}`}
                        className="group/btn flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-gradient-to-r from-indigo-500 via-violet-500 to-purple-500 hover:from-indigo-600 hover:via-violet-600 hover:to-purple-600 text-white rounded-xl shadow-lg shadow-indigo-500/25 hover:shadow-xl hover:shadow-indigo-500/30 transition-all duration-300"
                      >
                        <TestTube className="w-4 h-4" />
                        <span>Start Test</span>
                        <Rocket className="w-4 h-4 opacity-0 -ml-1 group-hover/btn:opacity-100 group-hover/btn:ml-0 transition-all" />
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
        <div className="animate-fade-in-up" style={{ animationDelay: '1000ms' }}>
          {submissions.length === 0 ? (
            <div className="relative bg-white dark:bg-gray-900/80 backdrop-blur-sm rounded-2xl border border-white/50 dark:border-gray-700/50 shadow-lg p-12 text-center overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/50 via-violet-50/50 to-purple-50/50 dark:from-indigo-900/10 dark:via-violet-900/10 dark:to-purple-900/10"></div>
              <div className="relative">
                <div className="p-4 bg-gradient-to-br from-gray-300 to-gray-400 dark:from-gray-600 dark:to-gray-500 rounded-2xl inline-block mb-4 shadow-lg">
                  <AlertCircle className="w-10 h-10 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                  No submissions yet
                </h3>
                <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-sm mx-auto font-medium">
                  Start testing projects to build your portfolio and earn money
                </p>
                <button
                  onClick={() => setActiveTab('available')}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-500 via-violet-500 to-purple-500 hover:from-indigo-600 hover:via-violet-600 hover:to-purple-600 text-white font-semibold rounded-xl shadow-lg shadow-indigo-500/25 hover:shadow-xl hover:shadow-indigo-500/30 transition-all duration-300"
                >
                  View Available Tests
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="relative bg-white dark:bg-gray-900/80 backdrop-blur-sm rounded-2xl border border-white/50 dark:border-gray-700/50 shadow-lg divide-y divide-gray-100 dark:divide-gray-800 overflow-hidden">
              {submissions.map((submission, index) => (
                <div
                  key={submission.id}
                  className="group p-5 hover:bg-gradient-to-r hover:from-indigo-50/50 hover:to-violet-50/50 dark:hover:from-indigo-900/10 dark:hover:to-violet-900/10 transition-all duration-300"
                  style={{ animationDelay: `${1100 + index * 50}ms` }}
                >
                  <div className="flex flex-col lg:flex-row justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-sm font-bold text-gray-900 dark:text-white truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                          {submission.project?.title || 'Project'}
                        </h3>
                        <span
                          className={`px-2.5 py-1 text-xs font-semibold rounded-full ${
                            submission.status === 'approved'
                              ? 'bg-gradient-to-r from-emerald-100 to-teal-100 text-emerald-700 dark:from-emerald-900/30 dark:to-teal-900/30 dark:text-emerald-400'
                              : submission.status === 'rejected'
                              ? 'bg-gradient-to-r from-red-100 to-rose-100 text-red-700 dark:from-red-900/30 dark:to-rose-900/30 dark:text-red-400'
                              : 'bg-gradient-to-r from-amber-100 to-orange-100 text-amber-700 dark:from-amber-900/30 dark:to-orange-900/30 dark:text-amber-400'
                          }`}
                        >
                          {submission.status}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-2 font-medium">
                        Submitted {new Date(submission.created_at).toLocaleDateString()}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-1">
                        {submission.test_results}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 text-xs">
                        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 rounded-lg border border-emerald-100 dark:border-emerald-800/30">
                          <DollarSign className="w-4 h-4 text-emerald-500" />
                          <span className="font-bold text-emerald-600 dark:text-emerald-400">
                            ${submission.payout_amount}
                          </span>
                        </div>
                        <span
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                            submission.payout_status === 'paid'
                              ? 'bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800/30'
                              : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
                          }`}
                        >
                          {submission.payout_status}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center">
                      <Link
                        href={`/marketplace/${submission.test_id}`}
                        className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 rounded-xl transition-all duration-300 border border-indigo-100 dark:border-indigo-800/30"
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
        {[
          { href: '/tester/earnings', icon: DollarSign, label: 'View Earnings', gradient: 'from-emerald-400 to-teal-500', shadow: 'shadow-emerald-500/20' },
          { href: '/tester/profile', icon: Target, label: 'Edit Profile', gradient: 'from-indigo-400 to-violet-500', shadow: 'shadow-indigo-500/20' },
          { href: '/marketplace', icon: TestTube, label: 'Browse Marketplace', gradient: 'from-violet-400 to-purple-500', shadow: 'shadow-violet-500/20' },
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
