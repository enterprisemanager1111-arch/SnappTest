'use client'

import { useState, useEffect, useRef } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase/client'
import { authPost } from '@/lib/api/fetch'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { 
  Test, 
  TestResponse, 
  TestQuestion, 
  TestAsset, 
  ResponseAnswer,
  TesterProfile,
  Profile,
  ResponseMessage
} from '@/lib/types/database.types'
import {
  ArrowLeft,
  Download,
  Eye,
  Clock,
  CheckCircle,
  XCircle,
  DollarSign,
  Users,
  Star,
  ThumbsUp,
  ThumbsDown,
  FileText,
  BarChart3,
  TrendingUp,
  AlertCircle,
  Sparkles,
  Loader2,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  AlertTriangle,
  CheckCircle2,
  Target,
  Edit3,
  X,
  Send,
  MessageCircle,
  Filter,
  Calendar,
  Smartphone,
  Globe,
  User,
  ChevronRight,
  Play,
  ExternalLink
} from 'lucide-react'
import { TestDetailsSkeleton } from '@/components/LoadingSkeleton'
import { AISummaryResult } from '@/lib/ai/summarizer'

interface ResponseWithDetails extends TestResponse {
  response_answers?: ResponseAnswer[]
  response_messages?: ResponseMessage[]
  tester?: {
    profiles?: Profile
    tester_profiles?: TesterProfile
  }
}

interface TestWithDetails extends Test {
  questions?: TestQuestion[]
  assets?: TestAsset[]
  responses?: ResponseWithDetails[]
}

type FilterStatus = 'all' | 'submitted' | 'approved' | 'rejected' | 'in_progress'

export default function FounderTestDetail({ params }: { params: Promise<{ id: string }> }) {
  const { user, profile } = useAuth()
  const router = useRouter()
  const [test, setTest] = useState<TestWithDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedResponse, setSelectedResponse] = useState<ResponseWithDetails | null>(null)
  const [testId, setTestId] = useState<string | null>(null)
  
  // Filter states
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all')
  const [showFilters, setShowFilters] = useState(false)
  
  // Messaging states
  const [newMessage, setNewMessage] = useState('')
  const [sendingMessage, setSendingMessage] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  
  // AI Summary states
  const [aiSummary, setAiSummary] = useState<AISummaryResult | null>(null)
  const [generatingSummary, setGeneratingSummary] = useState(false)
  const [summaryExpanded, setSummaryExpanded] = useState(true)

  useEffect(() => {
    // Unwrap the params promise
    params.then((resolvedParams) => {
      setTestId(resolvedParams.id)
    })
  }, [params])

  useEffect(() => {
    if (!user || profile?.role !== 'founder') {
      router.push('/')
      return
    }
    if (testId) {
      fetchTestDetails()
    }
  }, [user, profile, testId])

  useEffect(() => {
    // Scroll to bottom of messages when new message is added
    if (messagesEndRef.current && selectedResponse) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [selectedResponse?.response_messages])

  const fetchTestDetails = async () => {
    if (!testId) return
    
    try {
      const { data, error } = await supabase
        .from('tests')
        .select(`
          *,
          test_questions(*),
          test_assets(*),
          test_responses(
            *,
            response_answers(*),
            response_messages(*),
            tester:tester_profiles(
              *,
              profiles(*)
            )
          )
        `)
        .eq('id', testId)
        .single()

      if (error) throw error

      // Sort questions and assets
      if (data.test_questions) {
        data.test_questions.sort((a: TestQuestion, b: TestQuestion) => 
          a.question_order - b.question_order
        )
      }
      if (data.test_assets) {
        data.test_assets.sort((a: TestAsset, b: TestAsset) => 
          a.display_order - b.display_order
        )
      }
      // Sort responses by date
      if (data.test_responses) {
        data.test_responses.sort((a: TestResponse, b: TestResponse) => 
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        )
        // Sort messages within each response
        data.test_responses.forEach((response: ResponseWithDetails) => {
          if (response.response_messages) {
            response.response_messages.sort((a: ResponseMessage, b: ResponseMessage) =>
              new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
            )
          }
        })
      }

      setTest(data)
      
      // Update selected response if we have one open
      if (selectedResponse) {
        const updated = data.test_responses?.find((r: ResponseWithDetails) => r.id === selectedResponse.id)
        if (updated) setSelectedResponse(updated)
      }
    } catch (error) {
      console.error('Error fetching test:', error)
    } finally {
      setLoading(false)
    }
  }

  const generateAISummary = async () => {
    if (!testId) return
    
    setGeneratingSummary(true)
    try {
      const response = await authPost('/api/ai/generate-summary', { testId })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate summary')
      }

      setAiSummary(data.summary)
      setSummaryExpanded(true)
      toast.success('AI Summary generated successfully!', { icon: '✨' })
    } catch (error: any) {
      console.error('Error generating AI summary:', error)
      toast.error(error.message || 'Failed to generate AI summary')
    } finally {
      setGeneratingSummary(false)
    }
  }

  const exportResults = () => {
    if (!test) return

    // Create CSV content
    let csv = 'Question,Response,Rating,Device,Browser,Completion Time (min),Status\n'
    
    test.responses?.forEach((response) => {
      response.response_answers?.forEach((answer) => {
        const question = test.questions?.find(q => q.id === answer.question_id)
        const text = answer.answer_text || answer.answer_choice || `${answer.answer_rating}/5` || ''
        csv += `"${question?.question_text || ''}","${text.replace(/"/g, '""')}","${answer.answer_rating || ''}","${response.device_type || ''}","${response.browser || ''}","${response.completion_time_seconds ? Math.floor(response.completion_time_seconds / 60) : ''}","${response.status}"\n`
      })
    })

    // Download
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${test.title.replace(/\s+/g, '-')}-results.csv`
    a.click()
    window.URL.revokeObjectURL(url)
    
    toast.success('Results exported successfully!')
  }

  const approveResponse = async (responseId: string) => {
    try {
      const { error } = await supabase
        .from('test_responses')
        .update({ status: 'approved' })
        .eq('id', responseId)

      if (error) throw error
      
      toast.success('Response approved! Tester will receive payment.')
      fetchTestDetails()
    } catch (error: any) {
      console.error('Error approving response:', error)
      toast.error(error.message || 'Failed to approve response')
    }
  }

  const rejectResponse = async (responseId: string, reason?: string) => {
    try {
      const { error } = await supabase
        .from('test_responses')
        .update({ 
          status: 'rejected',
          founder_feedback: reason || 'Response did not meet requirements'
        })
        .eq('id', responseId)

      if (error) throw error
      
      toast.success('Response rejected.')
      fetchTestDetails()
    } catch (error: any) {
      console.error('Error rejecting response:', error)
      toast.error(error.message || 'Failed to reject response')
    }
  }

  const rateResponse = async (responseId: string, rating: number) => {
    try {
      const { error } = await supabase
        .from('test_responses')
        .update({ founder_rating: rating })
        .eq('id', responseId)

      if (error) throw error
      
      toast.success(`Rated ${rating}/5 stars`)
      fetchTestDetails()
    } catch (error: any) {
      console.error('Error rating response:', error)
      toast.error(error.message || 'Failed to rate response')
    }
  }

  const sendMessage = async () => {
    if (!selectedResponse || !newMessage.trim() || !user) return
    
    setSendingMessage(true)
    try {
      const { error } = await supabase
        .from('response_messages')
        .insert({
          response_id: selectedResponse.id,
          sender_id: user.id,
          sender_role: 'founder',
          message_text: newMessage.trim()
        })

      if (error) throw error
      
      setNewMessage('')
      toast.success('Message sent!')
      fetchTestDetails()
    } catch (error: any) {
      console.error('Error sending message:', error)
      toast.error(error.message || 'Failed to send message')
    } finally {
      setSendingMessage(false)
    }
  }

  const updateFounderFeedback = async (responseId: string, feedback: string) => {
    try {
      const { error } = await supabase
        .from('test_responses')
        .update({ founder_feedback: feedback })
        .eq('id', responseId)

      if (error) throw error
      
      toast.success('Feedback saved!')
      fetchTestDetails()
    } catch (error: any) {
      console.error('Error saving feedback:', error)
      toast.error(error.message || 'Failed to save feedback')
    }
  }

  // Filter responses
  const filteredResponses = test?.responses?.filter(r => {
    if (statusFilter === 'all') return true
    return r.status === statusFilter
  }) || []

  if (loading) {
    return <TestDetailsSkeleton />
  }

  if (!test) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Test not found
          </h2>
          <Link href="/founder/dashboard" className="text-indigo-600 hover:underline">
            Back to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  const approvedCount = test.responses?.filter(r => r.status === 'approved').length || 0
  const pendingCount = test.responses?.filter(r => r.status === 'submitted').length || 0
  const rejectedCount = test.responses?.filter(r => r.status === 'rejected').length || 0
  const inProgressCount = test.responses?.filter(r => r.status === 'in_progress').length || 0
  const avgRating = (test.responses?.filter(r => r.founder_rating) ?? [])
    .reduce((sum, r) => sum + (r.founder_rating || 0), 0) / 
    (test.responses?.filter(r => r.founder_rating).length || 1)

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300'
      case 'rejected': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
      case 'submitted': return 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300'
      case 'in_progress': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300'
    }
  }

  return (
    <div className="w-full relative">
      {/* Header */}
      <div className="mb-6">
        <Link
          href="/founder/dashboard"
          className="inline-flex items-center gap-2 text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 mb-4 font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>
      </div>

      {/* AI Summary Section */}
      {aiSummary && (
        <div className="mb-6 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-950/30 dark:to-purple-950/30 rounded-xl border border-indigo-200 dark:border-indigo-800 overflow-hidden">
          <button
            onClick={() => setSummaryExpanded(!summaryExpanded)}
            className="w-full flex items-center justify-between p-4 hover:bg-indigo-100/50 dark:hover:bg-indigo-900/30 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-600 rounded-lg">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div className="text-left">
                <h3 className="font-semibold text-gray-900 dark:text-white">AI-Generated Summary</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">Powered by Gemini</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-1 bg-white dark:bg-gray-800 rounded-full border border-gray-200 dark:border-gray-700">
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                <span className="font-semibold text-gray-900 dark:text-white">
                  {aiSummary.sentiment_score.toFixed(1)}
                </span>
                <span className="text-gray-500">/5</span>
              </div>
              {summaryExpanded ? (
                <ChevronUp className="w-5 h-5 text-gray-500" />
              ) : (
                <ChevronDown className="w-5 h-5 text-gray-500" />
              )}
            </div>
          </button>

          {summaryExpanded && (
            <div className="p-6 border-t border-indigo-200 dark:border-indigo-800 space-y-6">
              {/* Executive Summary */}
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-indigo-600" />
                  Executive Summary
                </h4>
                <p className="text-gray-700 dark:text-gray-300 whitespace-pre-line leading-relaxed">
                  {aiSummary.summary_text}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Key Findings */}
                <div className="bg-white dark:bg-gray-900 rounded-lg p-4 border border-gray-200 dark:border-gray-800">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    Key Findings
                  </h4>
                  <ul className="space-y-2">
                    {aiSummary.key_findings.map((finding, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                        <span className="w-1.5 h-1.5 bg-green-500 rounded-full mt-1.5 flex-shrink-0" />
                        {finding}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Friction Points */}
                <div className="bg-white dark:bg-gray-900 rounded-lg p-4 border border-gray-200 dark:border-gray-800">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    Friction Points
                  </h4>
                  <ul className="space-y-2">
                    {aiSummary.friction_points.map((point, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                        <span className="w-1.5 h-1.5 bg-amber-500 rounded-full mt-1.5 flex-shrink-0" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Suggestions */}
                <div className="bg-white dark:bg-gray-900 rounded-lg p-4 border border-gray-200 dark:border-gray-800">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    <Lightbulb className="w-4 h-4 text-blue-600" />
                    Suggestions
                  </h4>
                  <ul className="space-y-2">
                    {aiSummary.suggestions.map((suggestion, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                        <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5 flex-shrink-0" />
                        {suggestion}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Priority Actions */}
                <div className="bg-white dark:bg-gray-900 rounded-lg p-4 border border-gray-200 dark:border-gray-800">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    <Target className="w-4 h-4 text-red-600" />
                    Priority Actions
                  </h4>
                  <div className="space-y-3">
                    {aiSummary.priority_actions.high.length > 0 && (
                      <div>
                        <span className="text-xs font-semibold text-red-600 uppercase tracking-wider">High Priority</span>
                        <ul className="mt-1 space-y-1">
                          {aiSummary.priority_actions.high.map((action, i) => (
                            <li key={i} className="text-sm text-gray-700 dark:text-gray-300 flex items-start gap-2">
                              <span className="w-1.5 h-1.5 bg-red-500 rounded-full mt-1.5 flex-shrink-0" />
                              {action}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {aiSummary.priority_actions.medium.length > 0 && (
                      <div>
                        <span className="text-xs font-semibold text-yellow-600 uppercase tracking-wider">Medium Priority</span>
                        <ul className="mt-1 space-y-1">
                          {aiSummary.priority_actions.medium.map((action, i) => (
                            <li key={i} className="text-sm text-gray-700 dark:text-gray-300 flex items-start gap-2">
                              <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full mt-1.5 flex-shrink-0" />
                              {action}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {aiSummary.priority_actions.low.length > 0 && (
                      <div>
                        <span className="text-xs font-semibold text-green-600 uppercase tracking-wider">Low Priority</span>
                        <ul className="mt-1 space-y-1">
                          {aiSummary.priority_actions.low.map((action, i) => (
                            <li key={i} className="text-sm text-gray-700 dark:text-gray-300 flex items-start gap-2">
                              <span className="w-1.5 h-1.5 bg-green-500 rounded-full mt-1.5 flex-shrink-0" />
                              {action}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Test Info Card */}
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-md p-6 border border-gray-200 dark:border-gray-800">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                  {test.title}
                </h1>
                <p className="text-gray-600 dark:text-gray-400">
                  {test.description}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {test.status === 'draft' && (!test.responses || test.responses.length === 0) && (
                  <span className="px-3 py-1 text-sm font-semibold rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200 flex items-center gap-1.5">
                    <Edit3 className="w-3.5 h-3.5" />
                    Editable
                  </span>
                )}
                <span
                  className={`px-3 py-1 text-sm font-semibold rounded-full ${
                    test.status === 'active'
                      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                      : test.status === 'collecting'
                      ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                      : test.status === 'completed'
                      ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                      : 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
                  }`}
                >
                  {test.status}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-gray-200 dark:border-gray-800">
              <div>
                <div className="text-xs text-gray-500 uppercase tracking-wider">Type</div>
                <div className="font-medium text-gray-900 dark:text-white capitalize mt-1">
                  {test.test_type.replace('_', ' ')}
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-500 uppercase tracking-wider">Responses</div>
                <div className="font-medium text-gray-900 dark:text-white mt-1">
                  {test.num_testers_responded} / {test.num_testers_needed}
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-500 uppercase tracking-wider">Total Cost</div>
                <div className="font-medium text-emerald-600 dark:text-emerald-400 mt-1">
                  ${test.total_price}
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-500 uppercase tracking-wider">Created</div>
                <div className="font-medium text-gray-900 dark:text-white mt-1">
                  {new Date(test.created_at).toLocaleDateString()}
                </div>
              </div>
            </div>
          </div>

          {/* Questions Card */}
          {test.questions && test.questions.length > 0 && (
            <div className="bg-white dark:bg-gray-900 rounded-xl shadow-md p-6 border border-gray-200 dark:border-gray-800">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-600" />
                Test Questions
              </h2>
              <div className="space-y-3">
                {test.questions.map((q, index) => (
                  <div key={q.id} className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-100 dark:border-gray-700">
                    <div className="font-medium text-gray-900 dark:text-white">
                      {index + 1}. {q.question_text}
                    </div>
                    <div className="text-sm text-gray-500 mt-1 flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded text-xs">
                        {q.question_type}
                      </span>
                      {q.is_required && (
                        <span className="px-2 py-0.5 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded text-xs">
                          Required
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Responses Section */}
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-md border border-gray-200 dark:border-gray-800 overflow-hidden">
            {/* Response Header with Filters */}
            <div className="p-6 border-b border-gray-200 dark:border-gray-800">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-indigo-600" />
                  Responses ({test.responses?.length || 0})
                </h2>
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    showFilters || statusFilter !== 'all'
                      ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300'
                      : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                  }`}
                >
                  <Filter className="w-4 h-4" />
                  Filter
                  {statusFilter !== 'all' && (
                    <span className="w-2 h-2 bg-indigo-600 rounded-full" />
                  )}
                </button>
              </div>
              
              {/* Filter Pills */}
              {showFilters && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {[
                    { value: 'all', label: 'All', count: test.responses?.length || 0 },
                    { value: 'submitted', label: 'Pending Review', count: pendingCount },
                    { value: 'approved', label: 'Approved', count: approvedCount },
                    { value: 'rejected', label: 'Rejected', count: rejectedCount },
                    { value: 'in_progress', label: 'In Progress', count: inProgressCount },
                  ].map((filter) => (
                    <button
                      key={filter.value}
                      onClick={() => setStatusFilter(filter.value as FilterStatus)}
                      className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                        statusFilter === filter.value
                          ? 'bg-indigo-600 text-white shadow-md'
                          : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                      }`}
                    >
                      {filter.label}
                      <span className="ml-1.5 opacity-70">({filter.count})</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Response List */}
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {!filteredResponses || filteredResponses.length === 0 ? (
                <div className="text-center py-16 px-6">
                  <Clock className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    {statusFilter !== 'all' ? 'No responses match this filter' : 'No responses yet'}
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
                    {statusFilter !== 'all' 
                      ? 'Try changing your filter to see more responses.'
                      : 'Responses will appear here as testers complete your test. Share your test link to get more responses!'}
                  </p>
                </div>
              ) : (
                filteredResponses.map((response) => (
                  <div
                    key={response.id}
                    className="p-6 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer group"
                    onClick={() => setSelectedResponse(response)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4">
                        {/* Avatar */}
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-semibold flex-shrink-0">
                          {response.tester?.profiles?.full_name?.[0]?.toUpperCase() || 'T'}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-gray-900 dark:text-white">
                              {response.tester?.profiles?.full_name || 'Anonymous Tester'}
                            </span>
                            <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${getStatusColor(response.status)}`}>
                              {response.status === 'submitted' ? 'Pending Review' : response.status}
                            </span>
                            {response.response_messages && response.response_messages.length > 0 && (
                              <span className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400 text-xs">
                                <MessageCircle className="w-3 h-3" />
                                {response.response_messages.length}
                              </span>
                            )}
                          </div>
                          
                          <div className="text-sm text-gray-500 dark:text-gray-400 flex flex-wrap items-center gap-x-4 gap-y-1">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5" />
                              {new Date(response.created_at).toLocaleDateString()}
                            </span>
                            {response.completion_time_seconds && (
                              <span className="flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" />
                                {Math.floor(response.completion_time_seconds / 60)} min
                              </span>
                            )}
                            {response.device_type && (
                              <span className="flex items-center gap-1">
                                <Smartphone className="w-3.5 h-3.5" />
                                {response.device_type}
                              </span>
                            )}
                            {response.founder_rating && (
                              <span className="flex items-center gap-1">
                                <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                                {response.founder_rating}/5
                              </span>
                            )}
                          </div>

                          {/* Preview of first answer */}
                          {response.response_answers && response.response_answers.length > 0 && (
                            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                              {response.response_answers[0].answer_text || response.response_answers[0].answer_choice || `Rating: ${response.response_answers[0].answer_rating}/5`}
                            </p>
                          )}
                        </div>
                      </div>
                      
                      <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-indigo-600 transition-colors flex-shrink-0" />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          {/* Stats */}
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-md p-6 border border-gray-200 dark:border-gray-800">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-indigo-600" />
              Quick Stats
            </h3>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Approved</span>
                  <span className="font-semibold text-emerald-600">{approvedCount}</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-emerald-500 h-2 rounded-full transition-all"
                    style={{ width: `${(approvedCount / test.num_testers_needed) * 100}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Pending Review</span>
                  <span className="font-semibold text-amber-600">{pendingCount}</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-amber-500 h-2 rounded-full transition-all"
                    style={{ width: `${(pendingCount / test.num_testers_needed) * 100}%` }}
                  />
                </div>
              </div>
              {rejectedCount > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Rejected</span>
                    <span className="font-semibold text-red-600">{rejectedCount}</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-red-500 h-2 rounded-full transition-all"
                      style={{ width: `${(rejectedCount / test.num_testers_needed) * 100}%` }}
                    />
                  </div>
                </div>
              )}
              {avgRating > 0 && (
                <div className="pt-4 border-t border-gray-200 dark:border-gray-800">
                  <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">Avg. Rating</div>
                  <div className="flex items-center gap-2">
                    <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                    <span className="text-2xl font-bold text-gray-900 dark:text-white">
                      {avgRating.toFixed(1)}
                    </span>
                    <span className="text-gray-500">/5</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-md p-6 border border-gray-200 dark:border-gray-800">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
              Actions
            </h3>
            <div className="space-y-3">
              {/* Edit button - only show for draft tests with no responses */}
              {test.status === 'draft' && (!test.responses || test.responses.length === 0) && (
                <Link
                  href={`/founder/tests/${test.id}/edit`}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors font-medium"
                >
                  <Edit3 className="w-4 h-4" />
                  Edit Test
                </Link>
              )}
              <button
                onClick={generateAISummary}
                disabled={generatingSummary || !test.responses || test.responses.length === 0}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-md"
              >
                {generatingSummary ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Generate AI Summary
                  </>
                )}
              </button>
              <button
                onClick={exportResults}
                disabled={!test.responses || test.responses.length === 0}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                <Download className="w-4 h-4" />
                Export Results
              </button>
              {(test.status === 'active' || test.status === 'collecting') && (
                <Link
                  href={`/marketplace/${test.id}`}
                  target="_blank"
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors font-medium"
                >
                  <ExternalLink className="w-4 h-4" />
                  View in Marketplace
                </Link>
              )}
            </div>
          </div>

          {/* Assets */}
          {test.assets && test.assets.length > 0 && (
            <div className="bg-white dark:bg-gray-900 rounded-xl shadow-md p-6 border border-gray-200 dark:border-gray-800">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
                Test Assets
              </h3>
              <div className="space-y-2">
                {test.assets.map((asset) => (
                  <a
                    key={asset.id}
                    href={asset.asset_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-sm group"
                  >
                    <FileText className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <span className="flex-1 truncate text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                      {asset.asset_name}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Response Detail Slide-out Panel */}
      {selectedResponse && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
            onClick={() => setSelectedResponse(null)}
          />
          
          {/* Panel */}
          <div className="absolute inset-y-0 right-0 w-full max-w-2xl bg-white dark:bg-gray-900 shadow-2xl flex flex-col animate-slide-in-right">
            {/* Panel Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-semibold">
                  {selectedResponse.tester?.profiles?.full_name?.[0]?.toUpperCase() || 'T'}
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    {selectedResponse.tester?.profiles?.full_name || 'Anonymous Tester'}
                  </h2>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${getStatusColor(selectedResponse.status)}`}>
                      {selectedResponse.status === 'submitted' ? 'Pending Review' : selectedResponse.status}
                    </span>
                    {selectedResponse.tester?.tester_profiles?.quality_score && (
                      <span className="text-sm text-gray-500 flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                        {selectedResponse.tester.tester_profiles.quality_score.toFixed(1)} quality
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedResponse(null)}
                className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Panel Content */}
            <div className="flex-1 overflow-y-auto">
              {/* Response Meta */}
              <div className="p-6 border-b border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/30">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Submitted</div>
                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                      {new Date(selectedResponse.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Duration</div>
                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                      {selectedResponse.completion_time_seconds 
                        ? `${Math.floor(selectedResponse.completion_time_seconds / 60)} min`
                        : 'N/A'}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Device</div>
                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                      {selectedResponse.device_type || 'N/A'}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Payout</div>
                    <div className="text-sm font-medium text-emerald-600">
                      ${selectedResponse.payout_amount}
                    </div>
                  </div>
                </div>
              </div>

              {/* Answers Section */}
              <div className="p-6 space-y-6">
                <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-indigo-600" />
                  Responses
                </h3>
                
                {selectedResponse.response_answers && selectedResponse.response_answers.length > 0 ? (
                  <div className="space-y-4">
                    {selectedResponse.response_answers.map((answer, index) => {
                      const question = test.questions?.find(q => q.id === answer.question_id)
                      return (
                        <div key={answer.id} className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 border border-gray-100 dark:border-gray-700">
                          <div className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                            Q{index + 1}: {question?.question_text}
                          </div>
                          <div className="text-gray-900 dark:text-white">
                            {answer.answer_text && (
                              <p className="whitespace-pre-wrap">{answer.answer_text}</p>
                            )}
                            {answer.answer_rating && (
                              <div className="flex items-center gap-1">
                                {Array.from({ length: answer.answer_rating }, (_, i) => (
                                  <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                                ))}
                                {Array.from({ length: 5 - answer.answer_rating }, (_, i) => (
                                  <Star key={i} className="w-5 h-5 text-gray-300 dark:text-gray-600" />
                                ))}
                                <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">
                                  {answer.answer_rating}/5
                                </span>
                              </div>
                            )}
                            {answer.answer_choice && (
                              <span className="inline-block px-3 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-800 dark:text-indigo-200 rounded-full text-sm">
                                {answer.answer_choice}
                              </span>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                ) : selectedResponse.test_results ? (
                  <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 border border-gray-100 dark:border-gray-700">
                    <p className="text-gray-900 dark:text-white whitespace-pre-wrap">
                      {selectedResponse.test_results}
                    </p>
                  </div>
                ) : (
                  <p className="text-gray-500 italic">No responses recorded.</p>
                )}

                {/* Action Buttons for pending responses */}
                {selectedResponse.status === 'submitted' && (
                  <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-800">
                    <button
                      onClick={() => {
                        approveResponse(selectedResponse.id)
                        setSelectedResponse(null)
                      }}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors font-medium"
                    >
                      <ThumbsUp className="w-4 h-4" />
                      Approve & Pay
                    </button>
                    <button
                      onClick={() => {
                        const reason = prompt('Please provide a reason for rejection (optional):')
                        rejectResponse(selectedResponse.id, reason || undefined)
                        setSelectedResponse(null)
                      }}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors font-medium"
                    >
                      <ThumbsDown className="w-4 h-4" />
                      Reject
                    </button>
                  </div>
                )}

                {/* Rating for approved responses */}
                {selectedResponse.status === 'approved' && (
                  <div className="pt-4 border-t border-gray-200 dark:border-gray-800">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Rate this response:</span>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((rating) => (
                          <button
                            key={rating}
                            onClick={() => rateResponse(selectedResponse.id, rating)}
                            className="p-1.5 hover:scale-110 transition-transform"
                          >
                            <Star 
                              className={`w-6 h-6 ${
                                selectedResponse.founder_rating && rating <= selectedResponse.founder_rating
                                  ? 'fill-yellow-400 text-yellow-400'
                                  : 'text-gray-300 dark:text-gray-600 hover:text-yellow-400'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Messages Section */}
                <div className="pt-6 border-t border-gray-200 dark:border-gray-800">
                  <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                    <MessageCircle className="w-5 h-5 text-indigo-600" />
                    Communication
                  </h3>
                  
                  {/* Message Thread */}
                  <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-100 dark:border-gray-700 overflow-hidden">
                    <div className="max-h-64 overflow-y-auto p-4 space-y-3">
                      {!selectedResponse.response_messages || selectedResponse.response_messages.length === 0 ? (
                        <div className="text-center py-6 text-gray-500">
                          <MessageCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                          <p className="text-sm">No messages yet. Start a conversation!</p>
                        </div>
                      ) : (
                        selectedResponse.response_messages.map((message) => (
                          <div
                            key={message.id}
                            className={`flex ${message.sender_role === 'founder' ? 'justify-end' : 'justify-start'}`}
                          >
                            <div
                              className={`max-w-[80%] px-4 py-2.5 rounded-2xl ${
                                message.sender_role === 'founder'
                                  ? 'bg-indigo-600 text-white rounded-br-md'
                                  : 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-bl-md border border-gray-200 dark:border-gray-600'
                              }`}
                            >
                              <p className="text-sm">{message.message_text}</p>
                              <p className={`text-xs mt-1 ${
                                message.sender_role === 'founder' ? 'text-indigo-200' : 'text-gray-500'
                              }`}>
                                {new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </div>
                          </div>
                        ))
                      )}
                      <div ref={messagesEndRef} />
                    </div>
                    
                    {/* Message Input */}
                    <div className="p-3 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newMessage}
                          onChange={(e) => setNewMessage(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                          placeholder="Type a message to the tester..."
                          className="flex-1 px-4 py-2.5 bg-gray-100 dark:bg-gray-700 border-0 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                        />
                        <button
                          onClick={sendMessage}
                          disabled={!newMessage.trim() || sendingMessage}
                          className="px-4 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {sendingMessage ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                          ) : (
                            <Send className="w-5 h-5" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Founder Feedback (Editable) */}
                {(selectedResponse.status === 'approved' || selectedResponse.status === 'rejected') && (
                  <div className="pt-4">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-2">
                      Your Feedback to Tester
                    </label>
                    <textarea
                      defaultValue={selectedResponse.founder_feedback || ''}
                      onBlur={(e) => {
                        if (e.target.value !== selectedResponse.founder_feedback) {
                          updateFounderFeedback(selectedResponse.id, e.target.value)
                        }
                      }}
                      placeholder="Leave constructive feedback for the tester..."
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                      rows={3}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      This feedback is visible to the tester and helps them improve.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add animation styles */}
      <style jsx global>{`
        @keyframes slide-in-right {
          from {
            transform: translateX(100%);
          }
          to {
            transform: translateX(0);
          }
        }
        .animate-slide-in-right {
          animation: slide-in-right 0.3s ease-out;
        }
      `}</style>
    </div>
  )
}
