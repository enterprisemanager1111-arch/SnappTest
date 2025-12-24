'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase/client'
import { Test, TestResponse, TestQuestion, TestAsset, ResponseAnswer } from '@/lib/types/database.types'
import { Navbar } from '@/components/Navbar'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { 
  ArrowLeft, 
  DollarSign, 
  Calendar, 
  FileText, 
  Upload, 
  ExternalLink, 
  Clock, 
  CheckCircle,
  Star,
  AlertCircle
} from 'lucide-react'
import { MarketplaceDetailSkeleton } from '@/components/LoadingSkeleton'

interface TestWithDetails extends Test {
  questions?: TestQuestion[]
  assets?: TestAsset[]
  responses?: TestResponse[]
}

interface Answer {
  question_id: string
  answer_text: string
  answer_rating: number | null
  answer_choice: string | null
}

export default function ProjectDetail({ params }: { params: Promise<{ id: string }> }) {
  const { user, profile } = useAuth()
  const router = useRouter()
  const [test, setTest] = useState<TestWithDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [testId, setTestId] = useState<string | null>(null)
  
  // For structured tests with questions
  const [answers, setAnswers] = useState<Record<string, Answer>>({})
  
  // For simple text response (backward compatibility)
  const [testResults, setTestResults] = useState('')
  
  // Timing
  const [startTime] = useState(Date.now())

  useEffect(() => {
    // Unwrap the params promise
    params.then((resolvedParams) => {
      setTestId(resolvedParams.id)
    })
  }, [params])

  useEffect(() => {
    if (testId) {
      fetchTestDetails()
    }
  }, [testId, user])

  const fetchTestDetails = async () => {
    if (!testId) return
    
    try {
      // Fetch test with related data
      const { data: testData, error: testError } = await supabase
        .from('tests')
        .select(`
          *,
          test_questions(*),
          test_assets(*),
          test_responses(*)
        `)
        .eq('id', testId)
        .single()

      if (testError) throw testError
      
      // Sort questions by order
      if (testData.test_questions) {
        testData.test_questions.sort((a: TestQuestion, b: TestQuestion) => 
          a.question_order - b.question_order
        )
      }
      
      // Sort assets by order
      if (testData.test_assets) {
        testData.test_assets.sort((a: TestAsset, b: TestAsset) => 
          a.display_order - b.display_order
        )
      }
      
      setTest(testData)
      
      // Initialize answers for questions
      if (testData.test_questions) {
        const initialAnswers: Record<string, Answer> = {}
        testData.test_questions.forEach((q: TestQuestion) => {
          initialAnswers[q.id] = {
            question_id: q.id,
            answer_text: '',
            answer_rating: null,
            answer_choice: null
          }
        })
        setAnswers(initialAnswers)
      }
      
      // Check if user has already submitted
      if (user && profile?.role === 'tester') {
        const hasResponse = testData.test_responses?.some(
          (r: TestResponse) => r.tester_id === user.id
        )
        setHasSubmitted(!!hasResponse)
      }
    } catch (error) {
      console.error('Error fetching test:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateAnswer = (questionId: string, field: keyof Answer, value: any) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        [field]: value
      }
    }))
  }

  const validateAnswers = (): boolean => {
    if (!test?.questions || test.questions.length === 0) {
      return testResults.trim().length > 0
    }
    
    for (const question of test.questions) {
      if (question.is_required) {
        const answer = answers[question.id]
        if (!answer) return false
        
        switch (question.question_type) {
          case 'text':
            if (!answer.answer_text || answer.answer_text.trim().length === 0) {
              return false
            }
            break
          case 'rating':
            if (answer.answer_rating === null || answer.answer_rating === 0) {
              return false
            }
            break
          case 'yes_no':
          case 'multiple_choice':
            if (!answer.answer_choice) {
              return false
            }
            break
        }
      }
    }
    return true
  }

  const handleSubmitTest = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !profile || profile.role !== 'tester' || !testId) {
      toast.error('Please sign in as a tester to submit')
      return
    }

    if (!validateAnswers()) {
      toast.error('Please answer all required questions')
      return
    }

    setSubmitting(true)
    try {
      const completionTime = Math.floor((Date.now() - startTime) / 1000)
      
      // Create response
      const { data: responseData, error: responseError } = await supabase
        .from('test_responses')
        .insert({
          test_id: testId,
          tester_id: user.id,
          status: 'submitted',
          test_results: testResults || 'Structured test response',
          result_files: [],
          payout_amount: test?.price_per_tester || 0,
          payout_status: 'pending',
          completion_time_seconds: completionTime,
          device_type: /mobile/i.test(navigator.userAgent) ? 'mobile' : 'desktop',
          browser: navigator.userAgent.includes('Chrome') ? 'Chrome' : 
                   navigator.userAgent.includes('Firefox') ? 'Firefox' : 
                   navigator.userAgent.includes('Safari') ? 'Safari' : 'Other'
        })
        .select()
        .single()

      if (responseError) throw responseError

      // Insert answers for structured questions
      if (test?.questions && test.questions.length > 0) {
        const answersToInsert = Object.values(answers).map(answer => ({
          response_id: responseData.id,
          question_id: answer.question_id,
          answer_text: answer.answer_text || null,
          answer_rating: answer.answer_rating,
          answer_choice: answer.answer_choice
        }))

        const { error: answersError } = await supabase
          .from('response_answers')
          .insert(answersToInsert)

        if (answersError) throw answersError
      }

      toast.success('Test submitted successfully! You\'ll receive payment once approved.')
      router.push('/tester/dashboard')
    } catch (error: any) {
      console.error('Error submitting test:', error)
      toast.error(error.message || 'Failed to submit test')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen pt-20 pb-12 px-4">
          <MarketplaceDetailSkeleton />
        </div>
      </>
    )
  }

  if (!test) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center pt-20">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Test not found
            </h2>
            <Link href="/marketplace" className="text-indigo-600 hover:underline">
              Back to Marketplace
            </Link>
          </div>
        </div>
      </>
    )
  }

  const getEstimatedTime = () => {
    switch (test.test_type) {
      case 'basic_survey':
        return '5-7 minutes'
      case 'video_insights':
        return '10-15 minutes'
      case 'deep_dive':
        return '10-15 minutes'
      default:
        return 'Unknown'
    }
  }

  return (
    <>
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <Link
          href="/marketplace"
          className="inline-flex items-center text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 mb-6 font-medium"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Marketplace
        </Link>

        {/* Header Card */}
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-8 mb-6 border border-gray-200 dark:border-gray-800">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 mb-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                  {test.title}
                </h1>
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
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                {test.description}
              </p>
            </div>
            
            {profile?.role === 'tester' && (
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-lg p-6 border border-green-200 dark:border-green-800 min-w-[240px]">
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Earn</div>
                <div className="text-4xl font-bold text-green-600 dark:text-green-400 mb-2">
                  ${test.price_per_tester}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Clock className="w-4 h-4" />
                  {getEstimatedTime()}
                </div>
              </div>
            )}
          </div>

          {/* Test Info Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg">
                <FileText className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Type</div>
                <div className="font-semibold text-gray-900 dark:text-white capitalize">
                  {test.test_type.replace('_', ' ')}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Posted</div>
                <div className="font-semibold text-gray-900 dark:text-white">
                  {new Date(test.created_at).toLocaleDateString()}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
                <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="flex-1">
                <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Responses</div>
                <div className="font-semibold text-gray-900 dark:text-white">
                  {test.num_testers_responded} / {test.num_testers_needed}
                </div>
                <div className="mt-1 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-emerald-600 to-green-600 transition-all duration-500"
                    style={{ width: `${test.num_testers_needed > 0 ? (test.num_testers_responded / test.num_testers_needed) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Progress & Info Section */}
        {profile?.role === 'tester' && (test.status === 'active' || test.status === 'collecting') && !hasSubmitted && (
          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-lg p-6 mb-6 border border-indigo-200 dark:border-indigo-800">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                  Ready to Start Testing?
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Complete this test and earn ${test.price_per_tester} • Estimated time: {getEstimatedTime()}
                </p>
              </div>
              <a
                href="#test-form"
                className="px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors whitespace-nowrap shadow-md hover:shadow-lg"
              >
                Start Now →
              </a>
            </div>
          </div>
        )}

        {/* Requirements */}
        {test.requirements && (
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6 mb-6 border border-gray-200 dark:border-gray-800">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-indigo-600" />
              Requirements
            </h2>
            <p className="text-gray-600 dark:text-gray-400 whitespace-pre-wrap">
              {test.requirements}
            </p>
          </div>
        )}

        {/* Assets */}
        {test.assets && test.assets.length > 0 && (
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6 mb-6 border border-gray-200 dark:border-gray-800">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Prototype & Assets
            </h2>
            <div className="grid gap-3">
              {test.assets.map((asset) => (
                <a
                  key={asset.id}
                  href={asset.asset_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors group"
                >
                  {asset.asset_type === 'screenshot' && <FileText className="w-5 h-5 text-gray-400" />}
                  {asset.asset_type === 'url' && <ExternalLink className="w-5 h-5 text-gray-400" />}
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                      {asset.asset_name}
                    </div>
                    <div className="text-sm text-gray-500 truncate">
                      {asset.asset_url}
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 flex-shrink-0" />
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Test Response Form for Testers */}
        {profile?.role === 'tester' && (test.status === 'active' || test.status === 'collecting') && !hasSubmitted && (
          <div id="test-form" className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-8 mb-6 border border-gray-200 dark:border-gray-800">
            <div className="mb-6">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
                Complete Test
              </h2>
              <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>Est. {getEstimatedTime()}</span>
                </div>
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4" />
                  <span>Earn ${test.price_per_tester}</span>
                </div>
              </div>
            </div>
            
            <form onSubmit={handleSubmitTest} className="space-y-6">
              {/* Questions */}
              {test.questions && test.questions.length > 0 ? (
                <>
                  <div className="mb-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                      Please answer all {test.questions.length} questions below. Fields marked with * are required.
                    </p>
                  </div>
                  {test.questions.map((question, index) => (
                    <div key={question.id} className="p-6 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors">
                      <label className="block text-sm font-medium text-gray-900 dark:text-white mb-3">
                        <span className="inline-flex items-center justify-center w-6 h-6 bg-indigo-600 text-white rounded-full text-xs font-bold mr-2">
                          {index + 1}
                        </span>
                        {question.question_text}
                        {question.is_required && (
                          <span className="text-red-500 ml-1">*</span>
                        )}
                      </label>

                      {question.question_type === 'text' && (
                        <textarea
                          value={answers[question.id]?.answer_text || ''}
                          onChange={(e) => updateAnswer(question.id, 'answer_text', e.target.value)}
                          rows={4}
                          placeholder="Your answer..."
                          required={question.is_required}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent dark:bg-gray-900 dark:text-white transition-all"
                        />
                      )}

                      {question.question_type === 'rating' && (
                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                          <div className="flex gap-2">
                            {[1, 2, 3, 4, 5].map((rating) => (
                              <button
                                key={rating}
                                type="button"
                                onClick={() => updateAnswer(question.id, 'answer_rating', rating)}
                                className={`p-3 rounded-lg transition-all ${
                                  answers[question.id]?.answer_rating === rating
                                    ? 'bg-indigo-600 text-white scale-110 shadow-lg'
                                    : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600 hover:scale-105'
                                }`}
                              >
                                <Star className="w-6 h-6" fill={answers[question.id]?.answer_rating === rating ? 'currentColor' : 'none'} />
                              </button>
                            ))}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">
                              {answers[question.id]?.answer_rating || '?'}
                            </span>
                            <span className="text-gray-600 dark:text-gray-400">/5</span>
                          </div>
                        </div>
                      )}

                      {question.question_type === 'yes_no' && (
                        <div className="flex gap-3">
                          <button
                            type="button"
                            onClick={() => updateAnswer(question.id, 'answer_choice', 'Yes')}
                            className={`flex-1 px-6 py-3 rounded-lg font-medium transition-all ${
                              answers[question.id]?.answer_choice === 'Yes'
                                ? 'bg-green-600 text-white shadow-lg scale-105'
                                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                            }`}
                          >
                            Yes
                          </button>
                          <button
                            type="button"
                            onClick={() => updateAnswer(question.id, 'answer_choice', 'No')}
                            className={`flex-1 px-6 py-3 rounded-lg font-medium transition-all ${
                              answers[question.id]?.answer_choice === 'No'
                                ? 'bg-red-600 text-white shadow-lg scale-105'
                                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                            }`}
                          >
                            No
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </>
              ) : (
                // Fallback for tests without structured questions
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Test Results
                  </label>
                  <textarea
                    rows={8}
                    value={testResults}
                    onChange={(e) => setTestResults(e.target.value)}
                    placeholder="Describe your testing process, findings, bugs discovered, and recommendations..."
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
                    required
                  />
                </div>
              )}

              <div className="pt-6 border-t border-gray-200 dark:border-gray-800">
                <button
                  type="submit"
                  disabled={submitting || !validateAnswers()}
                  className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-lg font-semibold rounded-lg hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
                >
                  <Upload className="w-5 h-5" />
                  {submitting ? 'Submitting...' : `Submit & Earn $${test.price_per_tester}`}
                </button>
                {!validateAnswers() && (
                  <p className="mt-2 text-sm text-red-600 dark:text-red-400 text-center">
                    Please answer all required questions before submitting
                  </p>
                )}
              </div>
            </form>
          </div>
        )}

        {hasSubmitted && profile?.role === 'tester' && (
          <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-8 border border-green-200 dark:border-green-800 text-center">
            <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Already Submitted
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              You've already submitted a response for this test. Check your dashboard for status updates.
            </p>
          </div>
        )}

        {/* Responses for Founder */}
        {profile?.role === 'founder' && user?.id === test.founder_id && (
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-8 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
                Test Responses
              </h2>
              <span className="px-3 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 text-sm font-semibold rounded-full">
                {test.responses?.length || 0} Responses
              </span>
            </div>
            {!test.responses || test.responses.length === 0 ? (
              <div className="text-center py-16 px-4">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-full mb-4">
                  <Clock className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  No Responses Yet
                </h3>
                <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
                  Responses will appear here as testers complete your test. Share your test link to get more responses!
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {test.responses.map((response) => (
                  <div
                    key={response.id}
                    className="border border-gray-200 dark:border-gray-800 rounded-lg p-6 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <span className="text-sm text-gray-500">
                          Submitted {new Date(response.created_at).toLocaleDateString()}
                        </span>
                        {response.completion_time_seconds && (
                          <span className="ml-3 text-sm text-gray-500">
                            • Completed in {Math.floor(response.completion_time_seconds / 60)} min
                          </span>
                        )}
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
                    <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                      {response.test_results}
                    </p>
                    <div className="mt-4 flex items-center justify-between text-sm">
                      <div className="flex items-center gap-4 text-gray-600 dark:text-gray-400">
                        {response.device_type && (
                          <span>Device: {response.device_type}</span>
                        )}
                        {response.browser && (
                          <span>Browser: {response.browser}</span>
                        )}
                      </div>
                      <div className="text-gray-600 dark:text-gray-400">
                        Payout: ${response.payout_amount} -{' '}
                        <span
                          className={
                            response.payout_status === 'paid'
                              ? 'text-green-600 dark:text-green-400 font-semibold'
                              : 'text-yellow-600 dark:text-yellow-400'
                          }
                        >
                          {response.payout_status}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </>
  )
}

