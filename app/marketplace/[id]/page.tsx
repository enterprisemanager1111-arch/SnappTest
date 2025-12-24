'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase/client'
import { Test, TestResponse, TestQuestion, TestAsset, TestProposal, TestOffer } from '@/lib/types/database.types'
import { Navbar } from '@/components/Navbar'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { 
  ArrowLeft, 
  DollarSign, 
  Calendar, 
  FileText, 
  ExternalLink, 
  Clock, 
  CheckCircle,
  AlertCircle,
  Send,
  Loader2,
  FileCheck,
  ThumbsUp,
  ThumbsDown,
  XCircle
} from 'lucide-react'
import { MarketplaceDetailSkeleton } from '@/components/LoadingSkeleton'

interface TestWithDetails extends Test {
  questions?: TestQuestion[]
  assets?: TestAsset[]
  responses?: TestResponse[]
}

export default function ProjectDetail({ params }: { params: Promise<{ id: string }> }) {
  const { user, profile } = useAuth()
  const router = useRouter()
  const [test, setTest] = useState<TestWithDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [testId, setTestId] = useState<string | null>(null)
  
  // Proposal state
  const [coverLetter, setCoverLetter] = useState('')
  const [existingProposal, setExistingProposal] = useState<TestProposal | null>(null)
  const [pendingOffer, setPendingOffer] = useState<TestOffer | null>(null)
  const [acceptingOffer, setAcceptingOffer] = useState(false)
  const [decliningOffer, setDecliningOffer] = useState(false)
  const [declineReason, setDeclineReason] = useState('')
  const [showDeclineModal, setShowDeclineModal] = useState(false)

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
          test_assets(*)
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
      
      setTest({
        ...testData,
        questions: testData.test_questions,
        assets: testData.test_assets
      })
      
      // Check if tester has an existing proposal or offer
      if (user && profile?.role === 'tester') {
        // Check for existing proposal
        const { data: proposalData } = await supabase
          .from('test_proposals')
          .select('*')
          .eq('test_id', testId)
          .eq('tester_id', user.id)
          .single()
        
        if (proposalData) {
          setExistingProposal(proposalData)
          
          // Check for pending offer
          if (proposalData.status === 'accepted') {
            const { data: offerData } = await supabase
              .from('test_offers')
              .select('*')
              .eq('proposal_id', proposalData.id)
              .single()
            
            if (offerData && offerData.status === 'pending') {
              setPendingOffer(offerData)
            }
          }
        }
      }
    } catch (error) {
      console.error('Error fetching test:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitProposal = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !profile || profile.role !== 'tester' || !testId) {
      toast.error('Please sign in as a tester to submit a proposal')
      return
    }

    if (coverLetter.trim().length < 50) {
      toast.error('Please write a cover letter of at least 50 characters')
      return
    }

    setSubmitting(true)
    try {
      const { data: proposalData, error: proposalError } = await supabase
        .from('test_proposals')
        .insert({
          test_id: testId,
          tester_id: user.id,
          cover_letter: coverLetter.trim()
        })
        .select()
        .single()

      if (proposalError) throw proposalError

      setExistingProposal(proposalData)
      toast.success('Proposal submitted successfully! The founder will review your application.')
    } catch (error: any) {
      console.error('Error submitting proposal:', error)
      if (error.code === '23505') {
        toast.error('You have already submitted a proposal for this test')
      } else {
        toast.error(error.message || 'Failed to submit proposal')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleAcceptOffer = async () => {
    if (!pendingOffer || !user) return

    setAcceptingOffer(true)
    try {
      // Update offer status
      const { error: offerError } = await supabase
        .from('test_offers')
        .update({
          status: 'accepted',
          responded_at: new Date().toISOString()
        })
        .eq('id', pendingOffer.id)

      if (offerError) throw offerError

      // Create test response
      const { error: responseError } = await supabase
        .from('test_responses')
        .insert({
          test_id: pendingOffer.test_id,
          tester_id: user.id,
          offer_id: pendingOffer.id,
          status: 'in_progress',
          payout_amount: pendingOffer.payout_amount,
          payout_status: 'pending'
        })

      if (responseError) {
        console.error('Error creating test response:', responseError)
        // Don't throw - offer was already accepted, just log the error
      }

      toast.success('Offer accepted! You can now start testing.')
      router.push(`/tester/tests/${pendingOffer.test_id}`)
    } catch (error: any) {
      console.error('Error accepting offer:', error)
      toast.error(error.message || 'Failed to accept offer')
    } finally {
      setAcceptingOffer(false)
    }
  }

  const handleDeclineOffer = async () => {
    if (!pendingOffer || !user) return

    setDecliningOffer(true)
    try {
      const { error: offerError } = await supabase
        .from('test_offers')
        .update({
          status: 'declined',
          responded_at: new Date().toISOString(),
          decline_reason: declineReason || null
        })
        .eq('id', pendingOffer.id)

      if (offerError) throw offerError

      setPendingOffer(null)
      setShowDeclineModal(false)
      toast.success('Offer declined.')
    } catch (error: any) {
      console.error('Error declining offer:', error)
      toast.error(error.message || 'Failed to decline offer')
    } finally {
      setDecliningOffer(false)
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

  const getProposalStatusUI = () => {
    if (!existingProposal) return null

    switch (existingProposal.status) {
      case 'pending':
        return (
          <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-8 border border-yellow-200 dark:border-yellow-800 text-center">
            <Clock className="w-16 h-16 text-yellow-600 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Proposal Under Review
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Your proposal has been submitted and is being reviewed by the founder.
            </p>
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 text-left max-w-md mx-auto">
              <div className="text-xs text-gray-500 mb-2">Your Cover Letter:</div>
              <p className="text-gray-700 dark:text-gray-300 text-sm whitespace-pre-wrap">
                {existingProposal.cover_letter}
              </p>
            </div>
          </div>
        )
      case 'rejected':
        return (
          <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-8 border border-red-200 dark:border-red-800 text-center">
            <XCircle className="w-16 h-16 text-red-600 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Proposal Not Accepted
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Unfortunately, your proposal was not selected for this test.
            </p>
            {existingProposal.rejection_reason && (
              <div className="bg-white dark:bg-gray-800 rounded-lg p-4 text-left max-w-md mx-auto">
                <div className="text-xs text-gray-500 mb-2">Feedback:</div>
                <p className="text-gray-700 dark:text-gray-300 text-sm">
                  {existingProposal.rejection_reason}
                </p>
              </div>
            )}
          </div>
        )
      case 'accepted':
        if (pendingOffer) {
          return (
            <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-8 border border-green-200 dark:border-green-800">
              <div className="text-center mb-6">
                <FileCheck className="w-16 h-16 text-green-600 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  You Have an Offer!
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  The founder has selected you for this test. Review the offer details below.
                </p>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-lg p-6 mb-6">
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">Payout Amount</div>
                    <div className="text-2xl font-bold text-green-600">${pendingOffer.payout_amount}</div>
                  </div>
                  {pendingOffer.expires_at && (
                    <div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">Expires</div>
                      <div className="text-lg font-semibold text-gray-900 dark:text-white">
                        {new Date(pendingOffer.expires_at).toLocaleDateString()}
                      </div>
                    </div>
                  )}
                </div>
                {pendingOffer.offer_message && (
                  <div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">Message from Founder:</div>
                    <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                      {pendingOffer.offer_message}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex gap-4">
                <button
                  onClick={handleAcceptOffer}
                  disabled={acceptingOffer}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 disabled:opacity-50 transition-all"
                >
                  {acceptingOffer ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <ThumbsUp className="w-5 h-5" />
                  )}
                  Accept Offer
                </button>
                <button
                  onClick={() => setShowDeclineModal(true)}
                  disabled={decliningOffer}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-semibold rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-all"
                >
                  <ThumbsDown className="w-5 h-5" />
                  Decline
                </button>
              </div>
            </div>
          )
        }
        return (
          <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-8 border border-green-200 dark:border-green-800 text-center">
            <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Proposal Accepted!
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Your proposal was accepted. Waiting for the founder to send you an offer.
            </p>
          </div>
        )
      default:
        return null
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
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Earn up to</div>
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
                <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Spots</div>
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

        {/* Questions Preview */}
        {test.questions && test.questions.length > 0 && (
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6 mb-6 border border-gray-200 dark:border-gray-800">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Test Questions ({test.questions.length})
            </h2>
            <div className="space-y-3">
              {test.questions.map((question, index) => (
                <div key={question.id} className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <span className="inline-flex items-center justify-center w-6 h-6 bg-indigo-600 text-white rounded-full text-xs font-bold flex-shrink-0">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-gray-900 dark:text-white">{question.question_text}</p>
                    <span className="text-xs text-gray-500 capitalize">{question.question_type.replace('_', ' ')}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Proposal Status / Form for Testers */}
        {profile?.role === 'tester' && (test.status === 'active' || test.status === 'collecting') && (
          existingProposal ? (
            getProposalStatusUI()
          ) : (
            <div id="proposal-form" className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-8 mb-6 border border-gray-200 dark:border-gray-800">
              <div className="mb-6">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
                  Submit Your Proposal
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  Explain why you're a great fit for this test. The founder will review your proposal and may send you an offer.
                </p>
              </div>
              
              <form onSubmit={handleSubmitProposal} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Cover Letter <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    rows={6}
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    placeholder="Tell the founder why you're interested in this test and what makes you qualified. Include any relevant experience or skills that would help you provide valuable feedback."
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
                    required
                    minLength={50}
                  />
                  <div className="flex justify-between mt-2 text-xs text-gray-500">
                    <span>Minimum 50 characters</span>
                    <span className={coverLetter.length < 50 ? 'text-red-500' : 'text-green-500'}>
                      {coverLetter.length} characters
                    </span>
                  </div>
                </div>

                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">What happens next?</h4>
                  <ol className="text-sm text-gray-600 dark:text-gray-400 space-y-1 list-decimal list-inside">
                    <li>The founder reviews your proposal</li>
                    <li>If accepted, you'll receive an offer with payout details</li>
                    <li>Accept the offer to start testing</li>
                    <li>Submit your results and get paid after approval</li>
                  </ol>
                </div>

                <button
                  type="submit"
                  disabled={submitting || coverLetter.length < 50}
                  className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-lg font-semibold rounded-lg hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
                >
                  {submitting ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Send className="w-5 h-5" />
                  )}
                  {submitting ? 'Submitting...' : 'Submit Proposal'}
                </button>
              </form>
            </div>
          )
        )}

        {/* Not a tester message */}
        {profile?.role === 'founder' && (
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700 text-center">
            <p className="text-gray-600 dark:text-gray-400">
              This is how testers see your test in the marketplace.
            </p>
            <Link
              href={`/founder/tests/${testId}`}
              className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Go to Test Management
              <ArrowLeft className="w-4 h-4 rotate-180" />
            </Link>
          </div>
        )}

        {/* Not logged in message */}
        {!user && (
          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-lg p-8 border border-indigo-200 dark:border-indigo-800 text-center">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Want to Test This Product?
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Sign up as a tester to submit proposals and earn money testing products.
            </p>
            <div className="flex gap-4 justify-center">
              <Link
                href="/auth/signup?role=tester"
                className="px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Sign Up as Tester
              </Link>
              <Link
                href="/auth/signin"
                className="px-6 py-3 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-semibold rounded-lg border border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                Sign In
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Decline Offer Modal */}
      {showDeclineModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-lg p-6 max-w-md w-full">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Decline Offer
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Are you sure you want to decline this offer? You can optionally provide a reason.
            </p>
            <textarea
              value={declineReason}
              onChange={(e) => setDeclineReason(e.target.value)}
              placeholder="Reason for declining (optional)"
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent dark:bg-gray-800 dark:text-white mb-4"
            />
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeclineModal(false)}
                className="flex-1 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDeclineOffer}
                disabled={decliningOffer}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
              >
                {decliningOffer ? 'Declining...' : 'Decline Offer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
