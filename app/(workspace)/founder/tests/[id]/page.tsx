'use client'

import { useState, useEffect } from 'react'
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
  Profile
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
  Edit3
} from 'lucide-react'
import { TestDetailsSkeleton } from '@/components/LoadingSkeleton'
import { AISummaryResult } from '@/lib/ai/summarizer'

interface ResponseWithDetails extends TestResponse {
  response_answers?: ResponseAnswer[]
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

export default function FounderTestDetail({ params }: { params: Promise<{ id: string }> }) {
  const { user, profile } = useAuth()
  const router = useRouter()
  const [test, setTest] = useState<TestWithDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedResponse, setSelectedResponse] = useState<ResponseWithDetails | null>(null)
  const [testId, setTestId] = useState<string | null>(null)
  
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

      setTest(data)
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

  const rejectResponse = async (responseId: string) => {
    const reason = prompt('Please provide a reason for rejection (optional):')
    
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
  const avgRating = (test.responses?.filter(r => r.founder_rating) ?? [])
    .reduce((sum, r) => sum + (r.founder_rating || 0), 0) / 
    (test.responses?.filter(r => r.founder_rating).length || 1)

  return (
    <div className="w-full">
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
            <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-800">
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
                  <div className="text-xs text-gray-500">Type</div>
                  <div className="font-medium text-gray-900 dark:text-white capitalize">
                    {test.test_type.replace('_', ' ')}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-500">Responses</div>
                  <div className="font-medium text-gray-900 dark:text-white">
                    {test.num_testers_responded} / {test.num_testers_needed}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-500">Total Cost</div>
                  <div className="font-medium text-green-600 dark:text-green-400">
                    ${test.total_price}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-500">Created</div>
                  <div className="font-medium text-gray-900 dark:text-white">
                    {new Date(test.created_at).toLocaleDateString()}
                  </div>
                </div>
              </div>
            </div>

            {/* Questions Card */}
            {test.questions && test.questions.length > 0 && (
              <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-800">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                  Test Questions
                </h2>
                <div className="space-y-3">
                  {test.questions.map((q, index) => (
                    <div key={q.id} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="font-medium text-gray-900 dark:text-white">
                        {index + 1}. {q.question_text}
                      </div>
                      <div className="text-sm text-gray-500 mt-1">
                        Type: {q.question_type} {q.is_required && '• Required'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Responses */}
            <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-800">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Responses ({test.responses?.length || 0})
              </h2>

              {!test.responses || test.responses.length === 0 ? (
                <div className="text-center py-12">
                  <Clock className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 dark:text-gray-400">
                    No responses yet. Responses will appear here as testers complete your test.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {test.responses.map((response) => (
                    <div
                      key={response.id}
                      className="border border-gray-200 dark:border-gray-800 rounded-lg p-6 hover:shadow-md transition-shadow"
                    >
                      {/* Response Header */}
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">
                            Anonymous Tester
                          </div>
                          <div className="text-sm text-gray-500">
                            Submitted {new Date(response.created_at).toLocaleDateString()}
                            {response.completion_time_seconds && (
                              <span className="ml-2">
                                • Completed in {Math.floor(response.completion_time_seconds / 60)} min
                              </span>
                            )}
                          </div>
                        </div>
                        <span
                          className={`px-3 py-1 text-xs font-semibold rounded-full ${
                            response.status === 'approved'
                              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                              : response.status === 'rejected'
                              ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                              : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                          }`}
                        >
                          {response.status}
                        </span>
                      </div>

                      {/* Response Answers */}
                      {response.response_answers && response.response_answers.length > 0 ? (
                        <div className="space-y-4 mb-4">
                          {response.response_answers.map((answer) => {
                            const question = test.questions?.find(q => q.id === answer.question_id)
                            return (
                              <div key={answer.id} className="border-l-4 border-indigo-600 pl-4">
                                <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                  {question?.question_text}
                                </div>
                                <div className="text-gray-900 dark:text-white">
                                  {answer.answer_text && answer.answer_text}
                                  {answer.answer_rating && (
                                    <div className="flex items-center gap-1">
                                      {Array.from({ length: answer.answer_rating }, (_, i) => (
                                        <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                      ))}
                                      <span className="ml-2 text-sm text-gray-600">
                                        {answer.answer_rating}/5
                                      </span>
                                    </div>
                                  )}
                                  {answer.answer_choice && (
                                    <span className="px-3 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-800 dark:text-indigo-200 rounded-full text-sm">
                                      {answer.answer_choice}
                                    </span>
                                  )}
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      ) : (
                        <p className="text-gray-700 dark:text-gray-300 mb-4 whitespace-pre-wrap">
                          {response.test_results}
                        </p>
                      )}

                      {/* Device Info */}
                      <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 dark:text-gray-400 mb-4">
                        {response.device_type && <span>Device: {response.device_type}</span>}
                        {response.browser && <span>Browser: {response.browser}</span>}
                        <span>Payout: ${response.payout_amount}</span>
                      </div>

                      {/* Actions */}
                      {response.status === 'submitted' && (
                        <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-800">
                          <button
                            onClick={() => approveResponse(response.id)}
                            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                          >
                            <ThumbsUp className="w-4 h-4" />
                            Approve
                          </button>
                          <button
                            onClick={() => rejectResponse(response.id)}
                            className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                          >
                            <ThumbsDown className="w-4 h-4" />
                            Reject
                          </button>
                        </div>
                      )}

                      {/* Rating */}
                      {response.status === 'approved' && (
                        <div className="flex items-center gap-2 pt-4 border-t border-gray-200 dark:border-gray-800">
                          <span className="text-sm text-gray-600 dark:text-gray-400">Rate this response:</span>
                          <div className="flex gap-1">
                            {[1, 2, 3, 4, 5].map((rating) => (
                              <button
                                key={rating}
                                onClick={() => rateResponse(response.id, rating)}
                                className="p-1 hover:scale-110 transition-transform"
                              >
                                <Star 
                                  className={`w-5 h-5 ${
                                    response.founder_rating && rating <= response.founder_rating
                                      ? 'fill-yellow-400 text-yellow-400'
                                      : 'text-gray-300 dark:text-gray-600'
                                  }`}
                                />
                              </button>
                            ))}
                          </div>
                          {response.founder_rating && (
                            <span className="text-sm text-gray-600 dark:text-gray-400 ml-2">
                              {response.founder_rating}/5
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Stats */}
            <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-800">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
                Quick Stats
              </h3>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Approved</span>
                    <span className="font-semibold text-green-600">{approvedCount}</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-green-600 h-2 rounded-full"
                      style={{ width: `${(approvedCount / test.num_testers_needed) * 100}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Pending</span>
                    <span className="font-semibold text-yellow-600">{pendingCount}</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-yellow-600 h-2 rounded-full"
                      style={{ width: `${(pendingCount / test.num_testers_needed) * 100}%` }}
                    />
                  </div>
                </div>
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
            <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-800">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
                Actions
              </h3>
              <div className="space-y-3">
                {/* Edit button - only show for draft tests with no responses */}
                {test.status === 'draft' && (!test.responses || test.responses.length === 0) && (
                  <Link
                    href={`/founder/tests/${test.id}/edit`}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors font-medium"
                  >
                    <Edit3 className="w-4 h-4" />
                    Edit Test
                  </Link>
                )}
                <button
                  onClick={generateAISummary}
                  disabled={generatingSummary || !test.responses || test.responses.length === 0}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {generatingSummary ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <BarChart3 className="w-4 h-4" />
                      Generate AI Summary
                    </>
                  )}
                </button>
                <button
                  onClick={exportResults}
                  disabled={!test.responses || test.responses.length === 0}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Download className="w-4 h-4" />
                  Export Results
                </button>
                {(test.status === 'active' || test.status === 'collecting') && (
                  <Link
                    href={`/marketplace/${test.id}`}
                    target="_blank"
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors"
                  >
                    <Eye className="w-4 h-4" />
                    View in Marketplace
                  </Link>
                )}
              </div>
            </div>

            {/* Assets */}
            {test.assets && test.assets.length > 0 && (
              <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-800">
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
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
    </div>
  )
}
