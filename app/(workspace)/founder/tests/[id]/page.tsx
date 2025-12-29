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
  Profile,
  ResponseMessage,
  TestProposal,
  TestOffer
} from '@/lib/types/database.types'
import {
  ArrowLeft,
  Download,
  Clock,
  CheckCircle,
  Users,
  Star,
  ThumbsUp,
  ThumbsDown,
  FileText,
  BarChart3,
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
  MessageCircle,
  Filter,
  Calendar,
  Smartphone,
  ChevronRight,
  ExternalLink,
  Inbox,
  RotateCcw,
  Gift
} from 'lucide-react'
import { TestDetailsSkeleton } from '@/components/LoadingSkeleton'
import { AISummaryResult } from '@/lib/ai/summarizer'
import { InlineChat } from '@/components/ChatPanel'

interface ResponseWithDetails extends TestResponse {
  response_answers?: ResponseAnswer[]
  response_messages?: ResponseMessage[]
  tester?: {
    profiles?: Profile
    tester_profiles?: TesterProfile
  }
}

interface ProposalWithDetails extends TestProposal {
  tester?: {
    profiles?: Profile
  } & TesterProfile
  offer?: TestOffer
}

interface TestWithDetails extends Test {
  questions?: TestQuestion[]
  assets?: TestAsset[]
  responses?: ResponseWithDetails[]
  proposals?: ProposalWithDetails[]
}

type FilterStatus = 'all' | 'submitted' | 'approved' | 'rejected' | 'in_progress' | 'revision_requested' | 'completed'
type TabType = 'responses' | 'proposals'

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
  
  // Tab state
  const [activeTab, setActiveTab] = useState<TabType>('responses')
  
  
  // AI Summary states
  const [aiSummary, setAiSummary] = useState<AISummaryResult | null>(null)
  const [generatingSummary, setGeneratingSummary] = useState(false)
  const [summaryExpanded, setSummaryExpanded] = useState(true)
  
  // Proposal & Offer states
  const [selectedProposal, setSelectedProposal] = useState<ProposalWithDetails | null>(null)
  const [showOfferModal, setShowOfferModal] = useState(false)
  const [offerMessage, setOfferMessage] = useState('')
  const [offerAmount, setOfferAmount] = useState<number>(0)
  const [sendingOffer, setSendingOffer] = useState(false)
  
  // Revision states
  const [showRevisionModal, setShowRevisionModal] = useState(false)
  const [revisionNotes, setRevisionNotes] = useState('')
  const [requestingRevision, setRequestingRevision] = useState(false)
  
  // Chat-only panel state
  const [chatOnlyResponse, setChatOnlyResponse] = useState<ResponseWithDetails | null>(null)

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
      // Fetch test with related data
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

      // Fetch proposals separately
      const { data: proposalsData } = await supabase
        .from('test_proposals')
        .select(`
          *,
          tester:tester_profiles(
            *,
            profiles(*)
          ),
          offer:test_offers(*)
        `)
        .eq('test_id', testId)
        .order('created_at', { ascending: false })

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

      // Process proposals - handle the offer being returned as an array
      const processedProposals = proposalsData?.map((p: any) => ({
        ...p,
        offer: Array.isArray(p.offer) ? p.offer[0] : p.offer
      })) || []

      setTest({
        ...data,
        questions: data.test_questions,
        assets: data.test_assets,
        responses: data.test_responses,
        proposals: processedProposals
      })
      
      // Update selected response if we have one open
      if (selectedResponse) {
        const updated = data.test_responses?.find((r: ResponseWithDetails) => r.id === selectedResponse.id)
        if (updated) setSelectedResponse(updated)
      }
      
      // Update chat-only response if we have one open
      if (chatOnlyResponse) {
        const updated = data.test_responses?.find((r: ResponseWithDetails) => r.id === chatOnlyResponse.id)
        if (updated) setChatOnlyResponse(updated)
      }
      
      // Update offer amount default when test loads
      if (data.price_per_tester && offerAmount === 0) {
        setOfferAmount(data.price_per_tester)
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

  // Proposal management functions
  const acceptProposal = async (proposalId: string) => {
    try {
      const { error } = await supabase
        .from('test_proposals')
        .update({ 
          status: 'accepted',
          responded_at: new Date().toISOString()
        })
        .eq('id', proposalId)

      if (error) throw error
      
      toast.success('Proposal accepted! Now send an offer to the tester.')
      fetchTestDetails()
    } catch (error: any) {
      console.error('Error accepting proposal:', error)
      toast.error(error.message || 'Failed to accept proposal')
    }
  }

  const rejectProposal = async (proposalId: string, reason?: string) => {
    try {
      const { error } = await supabase
        .from('test_proposals')
        .update({ 
          status: 'rejected',
          rejection_reason: reason || null,
          responded_at: new Date().toISOString()
        })
        .eq('id', proposalId)

      if (error) throw error
      
      toast.success('Proposal rejected.')
      setSelectedProposal(null)
      fetchTestDetails()
    } catch (error: any) {
      console.error('Error rejecting proposal:', error)
      toast.error(error.message || 'Failed to reject proposal')
    }
  }

  const sendOffer = async () => {
    if (!selectedProposal || !test) return

    setSendingOffer(true)
    try {
      const { error } = await supabase
        .from('test_offers')
        .insert({
          proposal_id: selectedProposal.id,
          test_id: test.id,
          tester_id: selectedProposal.tester_id,
          offer_message: offerMessage || null,
          payout_amount: offerAmount,
          expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // 7 days from now
        })

      if (error) throw error
      
      toast.success('Offer sent to tester!')
      setShowOfferModal(false)
      setSelectedProposal(null)
      setOfferMessage('')
      fetchTestDetails()
    } catch (error: any) {
      console.error('Error sending offer:', error)
      toast.error(error.message || 'Failed to send offer')
    } finally {
      setSendingOffer(false)
    }
  }

  const requestRevision = async () => {
    if (!selectedResponse) return

    setRequestingRevision(true)
    try {
      const { error } = await supabase
        .from('test_responses')
        .update({ 
          status: 'revision_requested',
          revision_notes: revisionNotes,
          revision_requested_at: new Date().toISOString()
        })
        .eq('id', selectedResponse.id)

      if (error) throw error
      
      toast.success('Revision requested. The tester will be notified.')
      setShowRevisionModal(false)
      setRevisionNotes('')
      fetchTestDetails()
    } catch (error: any) {
      console.error('Error requesting revision:', error)
      toast.error(error.message || 'Failed to request revision')
    } finally {
      setRequestingRevision(false)
    }
  }

  const finalizeResponse = async (responseId: string) => {
    try {
      const { error } = await supabase
        .from('test_responses')
        .update({ 
          status: 'completed',
          payout_status: 'processing'
        })
        .eq('id', responseId)

      if (error) throw error
      
      toast.success('Response finalized! Tester will receive payment.')
      setSelectedResponse(null)
      fetchTestDetails()
    } catch (error: any) {
      console.error('Error finalizing response:', error)
      toast.error(error.message || 'Failed to finalize response')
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
  const revisionRequestedCount = test.responses?.filter(r => r.status === 'revision_requested').length || 0
  const completedCount = test.responses?.filter(r => r.status === 'completed').length || 0
  const avgRating = (test.responses?.filter(r => r.founder_rating) ?? [])
    .reduce((sum, r) => sum + (r.founder_rating || 0), 0) / 
    (test.responses?.filter(r => r.founder_rating).length || 1)

  // Proposal counts
  const pendingProposals = test.proposals?.filter(p => p.status === 'pending').length || 0
  const acceptedProposals = test.proposals?.filter(p => p.status === 'accepted').length || 0

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300'
      case 'rejected': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
      case 'submitted': return 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300'
      case 'in_progress': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
      case 'revision_requested': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300'
      case 'completed': return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300'
      case 'pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
      case 'accepted': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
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

          {/* Tabs: Responses & Proposals */}
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-md border border-gray-200 dark:border-gray-800 overflow-hidden">
            {/* Tab Header */}
            <div className="border-b border-gray-200 dark:border-gray-800">
              <div className="flex">
                <button
                  onClick={() => setActiveTab('responses')}
                  className={`flex-1 flex items-center justify-center gap-2 px-6 py-4 font-medium transition-colors ${
                    activeTab === 'responses'
                      ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/50 dark:bg-indigo-900/20'
                      : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                  }`}
                >
                  <Users className="w-5 h-5" />
                  Responses
                  <span className={`px-2 py-0.5 rounded-full text-xs ${
                    activeTab === 'responses' ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {test.responses?.length || 0}
                  </span>
                </button>
                <button
                  onClick={() => setActiveTab('proposals')}
                  className={`flex-1 flex items-center justify-center gap-2 px-6 py-4 font-medium transition-colors ${
                    activeTab === 'proposals'
                      ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/50 dark:bg-indigo-900/20'
                      : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                  }`}
                >
                  <Inbox className="w-5 h-5" />
                  Proposals
                  {pendingProposals > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-xs bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300">
                      {pendingProposals} new
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* Responses Tab Content */}
            {activeTab === 'responses' && (
              <>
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
                        { value: 'revision_requested', label: 'Revision Requested', count: revisionRequestedCount },
                        { value: 'approved', label: 'Approved', count: approvedCount },
                        { value: 'completed', label: 'Completed', count: completedCount },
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
                    <div className="flex items-start justify-between gap-6">
                      <div className="flex items-start gap-4 flex-1 min-w-0">
                        {/* Avatar */}
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-semibold flex-shrink-0">
                          {response.tester?.profiles?.full_name?.[0]?.toUpperCase() || 'T'}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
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
                      
                      {/* Chat Button - Separated and Larger */}
                      <div className="flex items-center gap-3 flex-shrink-0">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            setChatOnlyResponse(response)
                          }}
                          className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl hover:from-indigo-600 hover:to-purple-700 shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all duration-200 hover:scale-105"
                          title="Open chat"
                        >
                          <MessageCircle className="w-4 h-4" />
                          Chat
                        </button>
                        <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-indigo-600 transition-colors" />
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
              </>
            )}

            {/* Proposals Tab Content */}
            {activeTab === 'proposals' && (
              <div className="divide-y divide-gray-100 dark:divide-gray-800">
                {!test.proposals || test.proposals.length === 0 ? (
                  <div className="text-center py-16 px-6">
                    <Inbox className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                      No proposals yet
                    </h3>
                    <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
                      Proposals will appear here as testers apply to your test. Share your test in the marketplace to get proposals!
                    </p>
                  </div>
                ) : (
                  test.proposals.map((proposal) => (
                    <div
                      key={proposal.id}
                      className="p-6 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer group"
                      onClick={() => {
                        setSelectedProposal(proposal)
                        if (test) setOfferAmount(test.price_per_tester)
                      }}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                          {/* Avatar */}
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-white font-semibold flex-shrink-0">
                            {proposal.tester?.profiles?.full_name?.[0]?.toUpperCase() || 'T'}
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium text-gray-900 dark:text-white">
                                {proposal.tester?.profiles?.full_name || 'Anonymous Tester'}
                              </span>
                              <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${getStatusColor(proposal.status)}`}>
                                {proposal.status}
                              </span>
                              {proposal.offer && (
                                <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${getStatusColor(proposal.offer.status)}`}>
                                  Offer: {proposal.offer.status}
                                </span>
                              )}
                            </div>
                            
                            <div className="text-sm text-gray-500 dark:text-gray-400 flex flex-wrap items-center gap-x-4 gap-y-1 mb-2">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5" />
                                {new Date(proposal.created_at).toLocaleDateString()}
                              </span>
                              {proposal.tester?.quality_score && (
                                <span className="flex items-center gap-1">
                                  <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                                  {proposal.tester.quality_score.toFixed(1)} quality
                                </span>
                              )}
                              {proposal.tester?.total_tests_completed !== undefined && (
                                <span className="flex items-center gap-1">
                                  <CheckCircle className="w-3.5 h-3.5" />
                                  {proposal.tester.total_tests_completed} tests
                                </span>
                              )}
                            </div>

                            {/* Cover letter preview */}
                            <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                              {proposal.cover_letter}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          {proposal.status === 'pending' && (
                            <>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  acceptProposal(proposal.id)
                                }}
                                className="p-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors"
                                title="Accept proposal"
                              >
                                <ThumbsUp className="w-4 h-4" />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  const reason = prompt('Reason for rejection (optional):')
                                  rejectProposal(proposal.id, reason || undefined)
                                }}
                                className="p-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
                                title="Reject proposal"
                              >
                                <ThumbsDown className="w-4 h-4" />
                              </button>
                            </>
                          )}
                          {proposal.status === 'accepted' && !proposal.offer && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                setSelectedProposal(proposal)
                                if (test) setOfferAmount(test.price_per_tester)
                                setShowOfferModal(true)
                              }}
                              className="flex items-center gap-2 px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
                            >
                              <Gift className="w-4 h-4" />
                              Send Offer
                            </button>
                          )}
                          <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-indigo-600 transition-colors flex-shrink-0" />
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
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
              {/* Proposals Stats */}
              {(pendingProposals > 0 || acceptedProposals > 0) && (
                <div className="pb-4 border-b border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Proposals</span>
                    <span className="font-semibold text-purple-600">{test.proposals?.length || 0}</span>
                  </div>
                  <div className="flex gap-2">
                    {pendingProposals > 0 && (
                      <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 rounded-full">
                        {pendingProposals} pending
                      </span>
                    )}
                    {acceptedProposals > 0 && (
                      <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 rounded-full">
                        {acceptedProposals} accepted
                      </span>
                    )}
                  </div>
                </div>
              )}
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

                {/* Action Buttons for submitted responses */}
                {selectedResponse.status === 'submitted' && (
                  <div className="space-y-3 pt-4 border-t border-gray-200 dark:border-gray-800">
                    {/* Revision info if this is a resubmission */}
                    {selectedResponse.revision_number > 1 && (
                      <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                        <span className="text-sm text-blue-700 dark:text-blue-300">
                          This is revision #{selectedResponse.revision_number}
                        </span>
                      </div>
                    )}
                    <div className="flex gap-3">
                      <button
                        onClick={() => finalizeResponse(selectedResponse.id)}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors font-medium"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Finalize & Pay
                      </button>
                      <button
                        onClick={() => setShowRevisionModal(true)}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-orange-600 text-white rounded-xl hover:bg-orange-700 transition-colors font-medium"
                      >
                        <RotateCcw className="w-4 h-4" />
                        Request Revision
                      </button>
                    </div>
                    <button
                      onClick={() => {
                        const reason = prompt('Please provide a reason for rejection (optional):')
                        rejectResponse(selectedResponse.id, reason || undefined)
                        setSelectedResponse(null)
                      }}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 text-red-600 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors font-medium border border-gray-200 dark:border-gray-700"
                    >
                      <ThumbsDown className="w-4 h-4" />
                      Reject Response
                    </button>
                  </div>
                )}

                {/* Revision requested status info */}
                {selectedResponse.status === 'revision_requested' && (
                  <div className="pt-4 border-t border-gray-200 dark:border-gray-800">
                    <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg border border-orange-200 dark:border-orange-800">
                      <div className="flex items-center gap-2 text-orange-700 dark:text-orange-300 mb-2">
                        <RotateCcw className="w-5 h-5" />
                        <span className="font-semibold">Revision Requested</span>
                      </div>
                      {selectedResponse.revision_notes && (
                        <p className="text-sm text-orange-600 dark:text-orange-400">
                          {selectedResponse.revision_notes}
                        </p>
                      )}
                      <p className="text-xs text-gray-500 mt-2">
                        Waiting for tester to submit revision #{selectedResponse.revision_number + 1}
                      </p>
                    </div>
                  </div>
                )}

                {/* Completed response info */}
                {selectedResponse.status === 'completed' && (
                  <div className="pt-4 border-t border-gray-200 dark:border-gray-800">
                    <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                      <div className="flex items-center gap-2 text-green-700 dark:text-green-300">
                        <CheckCircle className="w-5 h-5" />
                        <span className="font-semibold">Completed & Finalized</span>
                      </div>
                      <p className="text-sm text-green-600 dark:text-green-400 mt-1">
                        Payment has been processed for this response. Don't forget to rate the tester!
                      </p>
                    </div>
                  </div>
                )}

                {/* Rating for approved/completed responses */}
                {(selectedResponse.status === 'approved' || selectedResponse.status === 'completed') && (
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
                  
                  {user && (
                    <InlineChat
                      responseId={selectedResponse.id}
                      currentUserId={user.id}
                      currentUserRole="founder"
                      messages={selectedResponse.response_messages || []}
                      onMessageSent={fetchTestDetails}
                      placeholder="Type a message to the tester..."
                    />
                  )}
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

      {/* Send Offer Modal */}
      {showOfferModal && selectedProposal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl p-6 max-w-md w-full">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Send Offer to {selectedProposal.tester?.profiles?.full_name || 'Tester'}
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Payout Amount ($)
                </label>
                <input
                  type="number"
                  value={offerAmount}
                  onChange={(e) => setOfferAmount(Number(e.target.value))}
                  min={1}
                  step={0.5}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Message (optional)
                </label>
                <textarea
                  value={offerMessage}
                  onChange={(e) => setOfferMessage(e.target.value)}
                  placeholder="Add any specific instructions or a welcome message..."
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
                />
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowOfferModal(false)
                  setOfferMessage('')
                }}
                className="flex-1 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={sendOffer}
                disabled={sendingOffer || offerAmount <= 0}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
              >
                {sendingOffer ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Gift className="w-4 h-4" />
                )}
                Send Offer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Request Revision Modal */}
      {showRevisionModal && selectedResponse && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl p-6 max-w-md w-full">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Request Revision
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Describe what changes you need from the tester. They will be notified and can resubmit their response.
            </p>
            
            <textarea
              value={revisionNotes}
              onChange={(e) => setRevisionNotes(e.target.value)}
              placeholder="Please provide more detail about the navigation flow..."
              rows={4}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent dark:bg-gray-800 dark:text-white mb-4"
              required
            />
            
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowRevisionModal(false)
                  setRevisionNotes('')
                }}
                className="flex-1 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={requestRevision}
                disabled={requestingRevision || !revisionNotes.trim()}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 transition-colors"
              >
                {requestingRevision ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <RotateCcw className="w-4 h-4" />
                )}
                Request Revision
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Proposal Detail Slide-out Panel */}
      {selectedProposal && !showOfferModal && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
            onClick={() => setSelectedProposal(null)}
          />
          
          {/* Panel */}
          <div className="absolute inset-y-0 right-0 w-full max-w-lg bg-white dark:bg-gray-900 shadow-2xl flex flex-col animate-slide-in-right">
            {/* Panel Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-white font-semibold">
                  {selectedProposal.tester?.profiles?.full_name?.[0]?.toUpperCase() || 'T'}
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    {selectedProposal.tester?.profiles?.full_name || 'Anonymous Tester'}
                  </h2>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${getStatusColor(selectedProposal.status)}`}>
                      {selectedProposal.status}
                    </span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedProposal(null)}
                className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Panel Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Tester Info */}
              <div className="grid grid-cols-2 gap-4">
                {selectedProposal.tester?.quality_score !== undefined && (
                  <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Quality Score</div>
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {selectedProposal.tester.quality_score.toFixed(1)}
                      </span>
                    </div>
                  </div>
                )}
                {selectedProposal.tester?.total_tests_completed !== undefined && (
                  <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Tests Completed</div>
                    <div className="font-semibold text-gray-900 dark:text-white">
                      {selectedProposal.tester.total_tests_completed}
                    </div>
                  </div>
                )}
              </div>

              {/* Cover Letter */}
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Cover Letter</h3>
                <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                    {selectedProposal.cover_letter}
                  </p>
                </div>
              </div>

              {/* Offer Status */}
              {selectedProposal.offer && (
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Offer Sent</h3>
                  <div className={`p-4 rounded-lg border ${
                    selectedProposal.offer.status === 'accepted' 
                      ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                      : selectedProposal.offer.status === 'declined'
                      ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                      : 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800'
                  }`}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold text-gray-900 dark:text-white">
                        ${selectedProposal.offer.payout_amount}
                      </span>
                      <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${getStatusColor(selectedProposal.offer.status)}`}>
                        {selectedProposal.offer.status}
                      </span>
                    </div>
                    {selectedProposal.offer.offer_message && (
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {selectedProposal.offer.offer_message}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Actions */}
              {selectedProposal.status === 'pending' && (
                <div className="flex gap-3">
                  <button
                    onClick={() => acceptProposal(selectedProposal.id)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                  >
                    <ThumbsUp className="w-4 h-4" />
                    Accept
                  </button>
                  <button
                    onClick={() => {
                      const reason = prompt('Reason for rejection (optional):')
                      rejectProposal(selectedProposal.id, reason || undefined)
                    }}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
                  >
                    <ThumbsDown className="w-4 h-4" />
                    Reject
                  </button>
                </div>
              )}

              {selectedProposal.status === 'accepted' && !selectedProposal.offer && (
                <button
                  onClick={() => setShowOfferModal(true)}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
                >
                  <Gift className="w-4 h-4" />
                  Send Offer
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Chat-Only Side Panel */}
      {chatOnlyResponse && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
            onClick={() => setChatOnlyResponse(null)}
          />
          
          {/* Panel */}
          <div className="absolute inset-y-0 right-0 w-full max-w-md bg-white dark:bg-gray-900 shadow-2xl flex flex-col animate-slide-in-right">
            {/* Panel Header */}
            <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center overflow-hidden">
                  <span className="text-lg font-semibold">
                    {chatOnlyResponse.tester?.profiles?.full_name?.[0]?.toUpperCase() || 'T'}
                  </span>
                </div>
                <div>
                  <h2 className="font-semibold">
                    {chatOnlyResponse.tester?.profiles?.full_name || 'Anonymous Tester'}
                  </h2>
                  <p className="text-sm text-white/70">Tester</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {/* View Full Response Button */}
                <button
                  onClick={() => {
                    setChatOnlyResponse(null)
                    setSelectedResponse(chatOnlyResponse)
                  }}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors text-sm flex items-center gap-1"
                  title="View full response"
                >
                  <FileText className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setChatOnlyResponse(null)}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Response Quick Info */}
            <div className="px-6 py-3 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-3">
                  <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${getStatusColor(chatOnlyResponse.status)}`}>
                    {chatOnlyResponse.status === 'submitted' ? 'Pending Review' : chatOnlyResponse.status}
                  </span>
                  <span className="text-gray-500 dark:text-gray-400 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(chatOnlyResponse.created_at).toLocaleDateString()}
                  </span>
                </div>
                <button
                  onClick={() => {
                    setChatOnlyResponse(null)
                    setSelectedResponse(chatOnlyResponse)
                  }}
                  className="text-indigo-600 dark:text-indigo-400 hover:underline text-xs font-medium"
                >
                  View Full Response →
                </button>
              </div>
            </div>

            {/* Chat Content - Full Height */}
            <div className="flex-1 flex flex-col overflow-hidden">
              {user && (
                <div className="flex-1 flex flex-col h-full">
                  {/* Messages Container */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50 dark:bg-gray-950">
                    {!chatOnlyResponse.response_messages || chatOnlyResponse.response_messages.length === 0 ? (
                      <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400">
                        <div className="w-16 h-16 rounded-full bg-gray-200 dark:bg-gray-800 flex items-center justify-center mb-4">
                          <MessageCircle className="w-8 h-8 opacity-50" />
                        </div>
                        <p className="text-center">No messages yet</p>
                        <p className="text-sm text-center mt-1 opacity-70">
                          Start a conversation with {chatOnlyResponse.tester?.profiles?.full_name || 'the tester'}!
                        </p>
                      </div>
                    ) : (
                      <>
                        {chatOnlyResponse.response_messages.map((message, index) => {
                          const isCurrentUser = message.sender_role === 'founder'
                          const showDate = index === 0 || 
                            new Date(message.created_at).toDateString() !== 
                            new Date(chatOnlyResponse.response_messages![index - 1].created_at).toDateString()

                          return (
                            <div key={message.id}>
                              {showDate && (
                                <div className="flex items-center justify-center my-4">
                                  <span className="px-3 py-1 bg-gray-200 dark:bg-gray-800 text-gray-500 dark:text-gray-400 text-xs rounded-full">
                                    {new Date(message.created_at).toLocaleDateString(undefined, {
                                      weekday: 'short',
                                      month: 'short',
                                      day: 'numeric'
                                    })}
                                  </span>
                                </div>
                              )}
                              <div className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}>
                                <div
                                  className={`max-w-[80%] px-4 py-2.5 rounded-2xl ${
                                    isCurrentUser
                                      ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-br-md'
                                      : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-bl-md shadow-sm border border-gray-100 dark:border-gray-700'
                                  }`}
                                >
                                  <p className="text-sm whitespace-pre-wrap break-words">{message.message_text}</p>
                                  <p className={`text-xs mt-1 ${
                                    isCurrentUser ? 'text-white/60' : 'text-gray-400'
                                  }`}>
                                    {new Date(message.created_at).toLocaleTimeString([], { 
                                      hour: '2-digit', 
                                      minute: '2-digit' 
                                    })}
                                  </p>
                                </div>
                              </div>
                            </div>
                          )
                        })}
                      </>
                    )}
                  </div>

                  {/* Message Input */}
                  <ChatInput
                    responseId={chatOnlyResponse.id}
                    currentUserId={user.id}
                    onMessageSent={() => {
                      fetchTestDetails()
                    }}
                  />
                </div>
              )}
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

// Separate ChatInput component for the chat-only panel
function ChatInput({
  responseId,
  currentUserId,
  onMessageSent
}: {
  responseId: string
  currentUserId: string
  onMessageSent: () => void
}) {
  const [newMessage, setNewMessage] = useState('')
  const [sendingMessage, setSendingMessage] = useState(false)

  const sendMessage = async () => {
    if (!newMessage.trim() || !responseId || !currentUserId) return
    
    setSendingMessage(true)
    try {
      const { error } = await supabase
        .from('response_messages')
        .insert({
          response_id: responseId,
          sender_id: currentUserId,
          sender_role: 'founder',
          message_text: newMessage.trim()
        })

      if (error) throw error
      
      setNewMessage('')
      onMessageSent()
    } catch (error: any) {
      console.error('Error sending message:', error)
      toast.error(error.message || 'Failed to send message')
    } finally {
      setSendingMessage(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className="p-4 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
      <div className="flex gap-3 items-end">
        <div className="flex-1 relative">
          <textarea
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Type a message to the tester..."
            rows={1}
            className="w-full px-4 py-3 bg-gray-100 dark:bg-gray-800 border-0 rounded-2xl text-gray-900 dark:text-white placeholder-gray-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none max-h-32"
            style={{ minHeight: '48px' }}
            onInput={(e) => {
              const target = e.target as HTMLTextAreaElement
              target.style.height = 'auto'
              target.style.height = Math.min(target.scrollHeight, 128) + 'px'
            }}
          />
        </div>
        <button
          onClick={sendMessage}
          disabled={!newMessage.trim() || sendingMessage}
          className="flex-shrink-0 p-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
        >
          {sendingMessage ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>
            </svg>
          )}
        </button>
      </div>
      {/* <p className="text-xs text-gray-400 mt-2 text-center">
        Press Enter to send, Shift+Enter for new line
      </p> */}
    </div>
  )
}
