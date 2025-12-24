'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { 
  Test, 
  TestResponse, 
  TestQuestion, 
  TestAsset, 
  ResponseAnswer,
  ResponseMessage,
  TestOffer,
  TestProposal,
  FounderReview
} from '@/lib/types/database.types'
import {
  ArrowLeft,
  Clock,
  CheckCircle,
  FileText,
  ExternalLink,
  Star,
  Loader2,
  Upload,
  RotateCcw,
  AlertCircle,
  Gift,
  ThumbsUp,
  ThumbsDown,
  Timer
} from 'lucide-react'
import { TestDetailsSkeleton } from '@/components/LoadingSkeleton'
import { FounderRatingForm } from '@/components/FounderRatingForm'
import { ChatPanel } from '@/components/ChatPanel'

interface ResponseWithDetails extends TestResponse {
  response_answers?: ResponseAnswer[]
  response_messages?: ResponseMessage[]
}

interface TestWithDetails extends Test {
  questions?: TestQuestion[]
  assets?: TestAsset[]
  founder?: {
    id: string
    full_name: string
    avatar_url: string | null
  }
}

interface Answer {
  question_id: string
  answer_text: string
  answer_rating: number | null
  answer_choice: string | null
}

export default function TesterTestDetail({ params }: { params: Promise<{ id: string }> }) {
  const { user, profile } = useAuth()
  const router = useRouter()
  const [test, setTest] = useState<TestWithDetails | null>(null)
  const [response, setResponse] = useState<ResponseWithDetails | null>(null)
  const [offer, setOffer] = useState<TestOffer | null>(null)
  const [proposal, setProposal] = useState<TestProposal | null>(null)
  const [loading, setLoading] = useState(true)
  const [testId, setTestId] = useState<string | null>(null)
  
  // Form states
  const [answers, setAnswers] = useState<Record<string, Answer>>({})
  const [testResults, setTestResults] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [startTime] = useState(Date.now())
  
  
  // Rating state
  const [showRatingForm, setShowRatingForm] = useState(false)
  const [hasRated, setHasRated] = useState(false)
  
  // Offer action states
  const [acceptingOffer, setAcceptingOffer] = useState(false)
  const [decliningOffer, setDecliningOffer] = useState(false)

  useEffect(() => {
    params.then((resolvedParams) => {
      setTestId(resolvedParams.id)
    })
  }, [params])

  useEffect(() => {
    if (!user || profile?.role !== 'tester') {
      router.push('/marketplace')
      return
    }
    if (testId) {
      fetchTestDetails()
    }
  }, [user, profile, testId])


  const fetchTestDetails = async () => {
    if (!testId || !user) return
    
    try {
      // Fetch test with founder info
      const { data: testData, error: testError } = await supabase
        .from('tests')
        .select(`
          *,
          test_questions(*),
          test_assets(*),
          profiles:founder_id(id, full_name, avatar_url)
        `)
        .eq('id', testId)
        .single()

      if (testError) throw testError

      // Sort questions and assets
      if (testData.test_questions) {
        testData.test_questions.sort((a: TestQuestion, b: TestQuestion) => 
          a.question_order - b.question_order
        )
      }
      if (testData.test_assets) {
        testData.test_assets.sort((a: TestAsset, b: TestAsset) => 
          a.display_order - b.display_order
        )
      }

      setTest({
        ...testData,
        questions: testData.test_questions,
        assets: testData.test_assets,
        founder: testData.profiles
      })

      // Fetch response
      const { data: responseData, error: responseError } = await supabase
        .from('test_responses')
        .select(`
          *,
          response_answers(*),
          response_messages(*)
        `)
        .eq('test_id', testId)
        .eq('tester_id', user.id)
        .single()

      if (responseData) {
        if (responseData.response_messages) {
          responseData.response_messages.sort((a: ResponseMessage, b: ResponseMessage) =>
            new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
          )
        }
        setResponse(responseData)

        // Pre-populate answers from existing response
        if (responseData.response_answers) {
          const existingAnswers: Record<string, Answer> = {}
          responseData.response_answers.forEach((ans: ResponseAnswer) => {
            existingAnswers[ans.question_id] = {
              question_id: ans.question_id,
              answer_text: ans.answer_text || '',
              answer_rating: ans.answer_rating,
              answer_choice: ans.answer_choice
            }
          })
          setAnswers(existingAnswers)
        }
        if (responseData.test_results) {
          setTestResults(responseData.test_results)
        }
      }

      // Fetch offer (accepted or pending)
      const { data: offerData } = await supabase
        .from('test_offers')
        .select('*')
        .eq('test_id', testId)
        .eq('tester_id', user.id)
        .in('status', ['accepted', 'pending'])
        .order('created_at', { ascending: false })
        .limit(1)
        .single()

      if (offerData) {
        setOffer(offerData)
      }

      // Fetch proposal if no response
      if (!responseData) {
        const { data: proposalData } = await supabase
          .from('test_proposals')
          .select('*')
          .eq('test_id', testId)
          .eq('tester_id', user.id)
          .single()

        if (proposalData) {
          setProposal(proposalData)
        }
      }

      // Check if already rated
      const { data: reviewData } = await supabase
        .from('founder_reviews')
        .select('id')
        .eq('test_id', testId)
        .eq('tester_id', user.id)
        .single()

      setHasRated(!!reviewData)

      // Initialize answers for new questions
      if (testData.test_questions) {
        const initialAnswers: Record<string, Answer> = { ...answers }
        testData.test_questions.forEach((q: TestQuestion) => {
          if (!initialAnswers[q.id]) {
            initialAnswers[q.id] = {
              question_id: q.id,
              answer_text: '',
              answer_rating: null,
              answer_choice: null
            }
          }
        })
        setAnswers(initialAnswers)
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !test || !response) return

    if (!validateAnswers()) {
      toast.error('Please answer all required questions')
      return
    }

    setSubmitting(true)
    try {
      const completionTime = Math.floor((Date.now() - startTime) / 1000)
      
      // Update response
      const { error: responseError } = await supabase
        .from('test_responses')
        .update({
          status: 'submitted',
          test_results: testResults || 'Structured test response',
          completion_time_seconds: completionTime,
          revision_number: (response.revision_number || 1) + (response.status === 'revision_requested' ? 1 : 0),
          revision_requested_at: null,
          revision_notes: null,
          submitted_at: new Date().toISOString()
        })
        .eq('id', response.id)

      if (responseError) throw responseError

      // Update/insert answers
      if (test.questions && test.questions.length > 0) {
        // Delete existing answers
        await supabase
          .from('response_answers')
          .delete()
          .eq('response_id', response.id)

        // Insert new answers
        const answersToInsert = Object.values(answers).map(answer => ({
          response_id: response.id,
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

      toast.success(response.status === 'revision_requested' 
        ? 'Revision submitted successfully!' 
        : 'Test submitted successfully!')
      fetchTestDetails()
    } catch (error: any) {
      console.error('Error submitting:', error)
      toast.error(error.message || 'Failed to submit')
    } finally {
      setSubmitting(false)
    }
  }


  const handleAcceptOffer = async () => {
    if (!user || !offer || !testId) return

    setAcceptingOffer(true)
    try {
      // Update offer status
      const { error: offerError } = await supabase
        .from('test_offers')
        .update({
          status: 'accepted',
          responded_at: new Date().toISOString()
        })
        .eq('id', offer.id)

      if (offerError) throw offerError

      // Create test response
      const { error: responseError } = await supabase
        .from('test_responses')
        .insert({
          test_id: testId,
          tester_id: user.id,
          offer_id: offer.id,
          status: 'in_progress',
          payout_amount: offer.payout_amount,
          payout_status: 'pending'
        })

      if (responseError) throw responseError

      toast.success('Offer accepted! You can now start testing.')
      fetchTestDetails()
    } catch (error: any) {
      console.error('Error accepting offer:', error)
      toast.error(error.message || 'Failed to accept offer')
    } finally {
      setAcceptingOffer(false)
    }
  }

  const handleDeclineOffer = async () => {
    if (!offer) return

    setDecliningOffer(true)
    try {
      const { error } = await supabase
        .from('test_offers')
        .update({
          status: 'declined',
          responded_at: new Date().toISOString()
        })
        .eq('id', offer.id)

      if (error) throw error

      toast.success('Offer declined.')
      router.push('/tester/tests')
    } catch (error: any) {
      console.error('Error declining offer:', error)
      toast.error(error.message || 'Failed to decline offer')
    } finally {
      setDecliningOffer(false)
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
          <Link href="/tester/tests" className="text-indigo-600 hover:underline">
            Back to My Tests
          </Link>
        </div>
      </div>
    )
  }

  const canSubmit = response?.status === 'in_progress' || response?.status === 'revision_requested'
  const isCompleted = response?.status === 'completed'
  const isRevisionRequested = response?.status === 'revision_requested'
  const hasPendingOffer = offer?.status === 'pending'
  const hasPendingProposal = proposal?.status === 'pending'
  const hasAcceptedProposal = proposal?.status === 'accepted'
  const hasRejectedProposal = proposal?.status === 'rejected'
  
  // Check if tester can view this test (has proposal, offer, or response)
  const hasAccess = response || offer || proposal

  // If no access, redirect to marketplace to view/propose
  if (!hasAccess) {
    return (
      <div className="w-full max-w-5xl mx-auto">
        <Link
          href="/tester/tests"
          className="inline-flex items-center gap-2 text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 mb-6 font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to My Tests</span>
        </Link>

        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-md p-8 border border-gray-200 dark:border-gray-800 text-center">
          <AlertCircle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            No Active Engagement
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
            You haven&apos;t submitted a proposal for this test yet. Visit the marketplace to view test details and submit a proposal.
          </p>
          <Link
            href={`/marketplace/${testId}`}
            className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors"
          >
            View in Marketplace
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-5xl mx-auto">
      <Link
        href="/tester/tests"
        className="inline-flex items-center gap-2 text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 mb-6 font-medium"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to My Tests</span>
      </Link>

      {/* Header */}
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-md p-6 mb-6 border border-gray-200 dark:border-gray-800">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              {test.title}
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              {test.description}
            </p>
          </div>
          {response && (
            <span
              className={`px-3 py-1 text-sm font-semibold rounded-full ${
                response.status === 'completed'
                  ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                  : response.status === 'submitted'
                  ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                  : response.status === 'revision_requested'
                  ? 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
                  : response.status === 'approved'
                  ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                  : 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
              }`}
            >
              {response.status === 'revision_requested' ? 'Revision Requested' : response.status}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-gray-200 dark:border-gray-800">
          <div>
            <div className="text-xs text-gray-500 uppercase tracking-wider">Payout</div>
            <div className="font-bold text-emerald-600 dark:text-emerald-400 text-xl mt-1">
              ${offer?.payout_amount || response?.payout_amount || test.price_per_tester}
            </div>
          </div>
          <div>
            <div className="text-xs text-gray-500 uppercase tracking-wider">Type</div>
            <div className="font-medium text-gray-900 dark:text-white capitalize mt-1">
              {test.test_type.replace('_', ' ')}
            </div>
          </div>
          {response?.revision_number && response.revision_number > 1 && (
            <div>
              <div className="text-xs text-gray-500 uppercase tracking-wider">Revision</div>
              <div className="font-medium text-gray-900 dark:text-white mt-1">
                #{response.revision_number}
              </div>
            </div>
          )}
          {response?.payout_status && (
            <div>
              <div className="text-xs text-gray-500 uppercase tracking-wider">Payment</div>
              <div className={`font-medium mt-1 ${
                response.payout_status === 'paid' 
                  ? 'text-emerald-600 dark:text-emerald-400' 
                  : 'text-gray-900 dark:text-white'
              }`}>
                {response.payout_status}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Revision Request Notice */}
      {isRevisionRequested && response?.revision_notes && (
        <div className="bg-orange-50 dark:bg-orange-900/20 rounded-xl p-6 mb-6 border border-orange-200 dark:border-orange-800">
          <div className="flex items-start gap-3">
            <RotateCcw className="w-6 h-6 text-orange-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-orange-800 dark:text-orange-200 mb-2">
                Revision Requested by Founder
              </h3>
              <p className="text-orange-700 dark:text-orange-300">
                {response.revision_notes}
              </p>
              <p className="text-sm text-orange-600 dark:text-orange-400 mt-2">
                Please update your answers below and resubmit.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Completed Notice */}
      {isCompleted && (
        <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-6 mb-6 border border-green-200 dark:border-green-800">
          <div className="flex items-start gap-3">
            <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-green-800 dark:text-green-200 mb-2">
                Test Completed!
              </h3>
              <p className="text-green-700 dark:text-green-300">
                Your response has been finalized. Payment is being processed.
              </p>
              {!hasRated && (
                <button
                  onClick={() => setShowRatingForm(true)}
                  className="mt-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                >
                  Rate this Experience
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Pending Offer Notice */}
      {hasPendingOffer && !response && (
        <div className="bg-gradient-to-r from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20 rounded-xl p-6 mb-6 border border-orange-200 dark:border-orange-800">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-gradient-to-br from-orange-400 to-amber-500 rounded-xl">
                <Gift className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-orange-800 dark:text-orange-200 mb-1">
                  You have an offer for this test!
                </h3>
                <p className="text-orange-700 dark:text-orange-300 text-sm">
                  The founder has accepted your proposal and offered you ${offer?.payout_amount} to complete this test.
                </p>
                {offer?.offer_message && (
                  <p className="mt-2 text-sm text-orange-600 dark:text-orange-400 italic">
                    &quot;{offer.offer_message}&quot;
                  </p>
                )}
                {offer?.expires_at && (
                  <p className="mt-2 text-xs text-orange-500 dark:text-orange-400 flex items-center gap-1">
                    <Timer className="w-3 h-3" />
                    Expires: {new Date(offer.expires_at).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>
            <div className="flex gap-3 flex-shrink-0">
              <button
                onClick={handleAcceptOffer}
                disabled={acceptingOffer}
                className="flex items-center gap-2 px-5 py-3 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 disabled:opacity-50 transition-all shadow-lg shadow-green-600/25"
              >
                {acceptingOffer ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <ThumbsUp className="w-5 h-5" />
                )}
                Accept Offer
              </button>
              <button
                onClick={handleDeclineOffer}
                disabled={decliningOffer}
                className="flex items-center gap-2 px-4 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-semibold rounded-xl hover:bg-gray-300 dark:hover:bg-gray-600 transition-all"
              >
                {decliningOffer ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <ThumbsDown className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pending Proposal Notice */}
      {hasPendingProposal && !offer && (
        <div className="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-6 mb-6 border border-amber-200 dark:border-amber-800">
          <div className="flex items-start gap-3">
            <Clock className="w-6 h-6 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-amber-800 dark:text-amber-200 mb-2">
                Proposal Under Review
              </h3>
              <p className="text-amber-700 dark:text-amber-300">
                Your proposal for this test is being reviewed by the founder. You&apos;ll be notified when they respond.
              </p>
              {proposal?.cover_letter && (
                <div className="mt-3 p-3 bg-white dark:bg-gray-800 rounded-lg border border-amber-200 dark:border-amber-700">
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Your cover letter:</p>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    {proposal.cover_letter}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Accepted Proposal (waiting for offer) Notice */}
      {hasAcceptedProposal && !offer && (
        <div className="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-6 mb-6 border border-purple-200 dark:border-purple-800">
          <div className="flex items-start gap-3">
            <CheckCircle className="w-6 h-6 text-purple-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-purple-800 dark:text-purple-200 mb-2">
                Proposal Accepted!
              </h3>
              <p className="text-purple-700 dark:text-purple-300">
                Great news! The founder has accepted your proposal. You&apos;ll receive an offer soon.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Rejected Proposal Notice */}
      {hasRejectedProposal && (
        <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-6 mb-6 border border-red-200 dark:border-red-800">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-red-800 dark:text-red-200 mb-2">
                Proposal Not Accepted
              </h3>
              <p className="text-red-700 dark:text-red-300">
                Unfortunately, the founder has chosen not to proceed with your proposal for this test.
              </p>
              {proposal?.rejection_reason && (
                <div className="mt-3 p-3 bg-white dark:bg-gray-800 rounded-lg border border-red-200 dark:border-red-700">
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Feedback:</p>
                  <p className="text-sm text-red-700 dark:text-red-300">
                    {proposal.rejection_reason}
                  </p>
                </div>
              )}
              <Link
                href="/marketplace"
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
              >
                Browse Other Tests
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Requirements */}
      {test.requirements && (
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-md p-6 mb-6 border border-gray-200 dark:border-gray-800">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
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
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-md p-6 mb-6 border border-gray-200 dark:border-gray-800">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Test Assets
          </h2>
          <div className="space-y-2">
            {test.assets.map((asset) => (
              <a
                key={asset.id}
                href={asset.asset_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors group"
              >
                <FileText className="w-5 h-5 text-gray-400" />
                <span className="flex-1 font-medium text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                  {asset.asset_name}
                </span>
                <ExternalLink className="w-4 h-4 text-gray-400" />
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Test Form */}
      {canSubmit && (
        <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-900 rounded-xl shadow-md p-6 mb-6 border border-gray-200 dark:border-gray-800">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-600" />
            {isRevisionRequested ? 'Submit Revision' : 'Your Responses'}
          </h2>

          {test.questions && test.questions.length > 0 ? (
            <div className="space-y-6">
              {test.questions.map((question, index) => (
                <div key={question.id} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <label className="block text-sm font-medium text-gray-900 dark:text-white mb-3">
                    <span className="inline-flex items-center justify-center w-6 h-6 bg-indigo-600 text-white rounded-full text-xs font-bold mr-2">
                      {index + 1}
                    </span>
                    {question.question_text}
                    {question.is_required && <span className="text-red-500 ml-1">*</span>}
                  </label>

                  {question.question_type === 'text' && (
                    <textarea
                      value={answers[question.id]?.answer_text || ''}
                      onChange={(e) => updateAnswer(question.id, 'answer_text', e.target.value)}
                      rows={4}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent dark:bg-gray-900 dark:text-white"
                    />
                  )}

                  {question.question_type === 'rating' && (
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((rating) => (
                        <button
                          key={rating}
                          type="button"
                          onClick={() => updateAnswer(question.id, 'answer_rating', rating)}
                          className={`p-3 rounded-lg transition-all ${
                            answers[question.id]?.answer_rating === rating
                              ? 'bg-indigo-600 text-white scale-110'
                              : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                          }`}
                        >
                          <Star className="w-6 h-6" fill={answers[question.id]?.answer_rating === rating ? 'currentColor' : 'none'} />
                        </button>
                      ))}
                    </div>
                  )}

                  {question.question_type === 'yes_no' && (
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => updateAnswer(question.id, 'answer_choice', 'Yes')}
                        className={`flex-1 px-6 py-3 rounded-lg font-medium transition-all ${
                          answers[question.id]?.answer_choice === 'Yes'
                            ? 'bg-green-600 text-white'
                            : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                        }`}
                      >
                        Yes
                      </button>
                      <button
                        type="button"
                        onClick={() => updateAnswer(question.id, 'answer_choice', 'No')}
                        className={`flex-1 px-6 py-3 rounded-lg font-medium transition-all ${
                          answers[question.id]?.answer_choice === 'No'
                            ? 'bg-red-600 text-white'
                            : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                        }`}
                      >
                        No
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Test Results
              </label>
              <textarea
                rows={8}
                value={testResults}
                onChange={(e) => setTestResults(e.target.value)}
                placeholder="Describe your testing process, findings, and recommendations..."
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
                required
              />
            </div>
          )}

          <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-800">
            <button
              type="submit"
              disabled={submitting || !validateAnswers()}
              className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-lg font-semibold rounded-lg hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg"
            >
              {submitting ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Upload className="w-5 h-5" />
              )}
              {submitting ? 'Submitting...' : isRevisionRequested ? 'Submit Revision' : 'Submit Response'}
            </button>
          </div>
        </form>
      )}

      {/* Floating Chat Panel */}
      {response && user && (
        <ChatPanel
          responseId={response.id}
          currentUserId={user.id}
          currentUserRole="tester"
          otherPartyName={test.founder?.full_name || 'Founder'}
          otherPartyAvatar={test.founder?.avatar_url}
          messages={response.response_messages || []}
          onMessageSent={fetchTestDetails}
        />
      )}

      {/* Founder Feedback */}
      {response?.founder_feedback && (
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-md p-6 mb-6 border border-gray-200 dark:border-gray-800">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
            Founder Feedback
          </h2>
          <p className="text-gray-600 dark:text-gray-400 whitespace-pre-wrap">
            {response.founder_feedback}
          </p>
          {response.founder_rating && (
            <div className="mt-4 flex items-center gap-2">
              <span className="text-sm text-gray-500">Rating:</span>
              <div className="flex">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-5 h-5 ${
                      star <= response.founder_rating!
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-gray-300 dark:text-gray-600'
                    }`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Rating Form Modal */}
      {showRatingForm && test && response && user && (
        <FounderRatingForm
          testId={test.id}
          responseId={response.id}
          testerId={user.id}
          founderId={test.founder_id}
          onClose={() => setShowRatingForm(false)}
          onSuccess={() => {
            setHasRated(true)
            fetchTestDetails()
          }}
        />
      )}
    </div>
  )
}

