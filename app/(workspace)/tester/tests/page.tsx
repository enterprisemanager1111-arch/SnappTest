'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase/client'
import { 
  TestSubmission, 
  Project, 
  TestProposal, 
  TestOffer,
  Test,
  TestType
} from '@/lib/types/database.types'
import { SubmissionCard } from '@/components/SubmissionCard'
import { EmptyState } from '@/components/EmptyState'
import { TestsListSkeleton } from '@/components/LoadingSkeleton'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  AlertCircle, 
  FileText, 
  Gift, 
  Clock, 
  CheckCircle, 
  XCircle,
  Send,
  DollarSign,
  Calendar,
  ArrowRight,
  Loader2,
  ThumbsUp,
  ThumbsDown,
  Eye,
  RotateCcw,
  Sparkles,
  Inbox,
  FileCheck,
  TrendingUp,
  MessageCircle,
  User,
  Smartphone,
  Monitor,
  Tablet,
  Video,
  Microscope,
  ExternalLink,
  Timer
} from 'lucide-react'

interface FounderInfo {
  id: string
  full_name: string
  avatar_url: string | null
  email?: string
}

interface SubmissionWithProject extends TestSubmission {
  project?: Project & { founder?: FounderInfo }
}

interface ProposalWithTest extends TestProposal {
  test?: Test & { founder?: FounderInfo }
  offer?: TestOffer
}

interface OfferWithTest extends TestOffer {
  test?: Test & { founder?: FounderInfo }
  proposal?: TestProposal
}

type TabType = 'proposals' | 'offers' | 'active' | 'history'

export default function TesterTestsPage() {
  const { user, profile } = useAuth()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<TabType>('active')
  const [loading, setLoading] = useState(true)
  
  // Data states
  const [proposals, setProposals] = useState<ProposalWithTest[]>([])
  const [offers, setOffers] = useState<OfferWithTest[]>([])
  const [activeSubmissions, setActiveSubmissions] = useState<SubmissionWithProject[]>([])
  const [historySubmissions, setHistorySubmissions] = useState<SubmissionWithProject[]>([])
  
  // Filter states
  const [proposalFilter, setProposalFilter] = useState<string>('all')
  const [historyFilter, setHistoryFilter] = useState<string>('all')
  
  // Action states
  const [acceptingOfferId, setAcceptingOfferId] = useState<string | null>(null)
  const [decliningOfferId, setDecliningOfferId] = useState<string | null>(null)
  const [showDeclineModal, setShowDeclineModal] = useState<string | null>(null)
  const [declineReason, setDeclineReason] = useState('')

  useEffect(() => {
    if (user && profile?.role === 'tester') {
      fetchAllData()
    }
  }, [user, profile])

  const fetchAllData = async () => {
    if (!user) return

    try {
      setLoading(true)

      // Fetch proposals with tests, founders, and offers
      const { data: proposalsData, error: proposalsError } = await supabase
        .from('test_proposals')
        .select('*, tests(*, profiles:founder_id(id, full_name, avatar_url)), test_offers(*)')
        .eq('tester_id', user.id)
        .order('created_at', { ascending: false })

      if (proposalsError) throw proposalsError
      
      const proposalsWithTests = (proposalsData || []).map((p: any) => ({
        ...p,
        test: p.tests ? { ...p.tests, founder: p.tests.profiles } : undefined,
        offer: p.test_offers?.[0] || null
      }))
      setProposals(proposalsWithTests)

      // Fetch pending offers with tests and founder info
      const { data: offersData, error: offersError } = await supabase
        .from('test_offers')
        .select('*, tests(*, profiles:founder_id(id, full_name, avatar_url)), test_proposals(*)')
        .eq('tester_id', user.id)
        .eq('status', 'pending')
        .order('created_at', { ascending: false })

      if (offersError) throw offersError
      
      const offersWithTests = (offersData || []).map((o: any) => ({
        ...o,
        test: o.tests ? { ...o.tests, founder: o.tests.profiles } : undefined,
        proposal: o.test_proposals
      }))
      setOffers(offersWithTests)

      // Fetch test responses with founder info
      const { data: responsesData, error: responsesError } = await supabase
        .from('test_responses')
        .select('*, tests(*, profiles:founder_id(id, full_name, avatar_url))')
        .eq('tester_id', user.id)
        .order('created_at', { ascending: false })

      if (responsesError) throw responsesError

      const allSubmissions: SubmissionWithProject[] = (responsesData || []).map(
        (item: any) => ({
          ...item,
          project: item.tests ? { ...item.tests, founder: item.tests.profiles } : undefined,
        })
      )

      // Split into active and history
      const active = allSubmissions.filter(s => 
        s.status === 'in_progress' || s.status === 'revision_requested'
      )
      const history = allSubmissions.filter(s => 
        s.status !== 'in_progress' && s.status !== 'revision_requested'
      )

      // HEALING: Create missing test_responses for accepted offers that don't have one
      const { data: acceptedOffers } = await supabase
        .from('test_offers')
        .select('id,test_id,status,payout_amount')
        .eq('tester_id', user.id)
        .eq('status', 'accepted')
      if (acceptedOffers && acceptedOffers.length > 0) {
        const existingTestIds = new Set((responsesData || []).map((r: any) => r.test_id));
        const missingOffers = acceptedOffers.filter(offer => !existingTestIds.has(offer.test_id));

        for (const offer of missingOffers) {
          await supabase
            .from('test_responses')
            .insert({
              test_id: offer.test_id,
              tester_id: user.id,
              offer_id: offer.id,
              status: 'in_progress',
              payout_amount: offer.payout_amount,
              payout_status: 'pending'
            });
          // Ignore errors - may already exist due to race conditions
        }

        // If we created any missing responses, refetch to get updated data
        if (missingOffers.length > 0) {
          const { data: refreshedResponses } = await supabase
            .from('test_responses')
            .select('*, tests(*, profiles:founder_id(id, full_name, avatar_url))')
            .eq('tester_id', user.id)
            .order('created_at', { ascending: false });

          const refreshedSubmissions: SubmissionWithProject[] = (refreshedResponses || []).map(
            (item: any) => ({
              ...item,
              project: item.tests ? { ...item.tests, founder: item.tests.profiles } : undefined,
            })
          );

          const refreshedActive = refreshedSubmissions.filter(s => 
            s.status === 'in_progress' || s.status === 'revision_requested'
          );
          const refreshedHistory = refreshedSubmissions.filter(s => 
            s.status !== 'in_progress' && s.status !== 'revision_requested'
          );

          setActiveSubmissions(refreshedActive);
          setHistorySubmissions(refreshedHistory);
          return; // Skip setting the original data since we refreshed
        }
      }

      setActiveSubmissions(active)
      setHistorySubmissions(history)
      
      // Set initial tab based on data
      if (offersWithTests.length > 0) {
        setActiveTab('offers')
      } else if (active.length > 0) {
        setActiveTab('active')
      } else if (proposalsWithTests.filter(p => p.status === 'pending').length > 0) {
        setActiveTab('proposals')
      }
      
    } catch (error) {
      console.error('Error fetching data:', error)
      toast.error('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  const handleAcceptOffer = async (offer: OfferWithTest) => {
    if (!user) return

    setAcceptingOfferId(offer.id)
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
          test_id: offer.test_id,
          tester_id: user.id,
          offer_id: offer.id,
          status: 'in_progress',
          payout_amount: offer.payout_amount,
          payout_status: 'pending'
        })

      if (responseError) throw responseError

      toast.success('Offer accepted! You can now start testing.')
      router.push(`/tester/tests/${offer.test_id}`)
    } catch (error: any) {
      console.error('Error accepting offer:', error)
      toast.error(error.message || 'Failed to accept offer')
    } finally {
      setAcceptingOfferId(null)
    }
  }

  const handleDeclineOffer = async (offerId: string) => {
    setDecliningOfferId(offerId)
    try {
      const { error } = await supabase
        .from('test_offers')
        .update({
          status: 'declined',
          responded_at: new Date().toISOString(),
          decline_reason: declineReason || null
        })
        .eq('id', offerId)

      if (error) throw error

      setOffers(prev => prev.filter(o => o.id !== offerId))
      setShowDeclineModal(null)
      setDeclineReason('')
      toast.success('Offer declined.')
    } catch (error: any) {
      console.error('Error declining offer:', error)
      toast.error(error.message || 'Failed to decline offer')
    } finally {
      setDecliningOfferId(null)
    }
  }

  // Tab counts
  const pendingProposalsCount = proposals.filter(p => p.status === 'pending').length
  const offersCount = offers.length
  const activeCount = activeSubmissions.length
  const historyCount = historySubmissions.length

  // Filtered data
  const filteredProposals = proposals.filter(p => 
    proposalFilter === 'all' || p.status === proposalFilter
  )

  const filteredHistory = historySubmissions.filter(s => 
    historyFilter === 'all' || s.status === historyFilter
  )

  const tabs = [
    { 
      id: 'offers' as TabType, 
      label: 'Offers', 
      icon: Gift, 
      count: offersCount,
      highlight: offersCount > 0
    },
    { 
      id: 'active' as TabType, 
      label: 'Active Tests', 
      icon: TrendingUp, 
      count: activeCount,
      highlight: activeSubmissions.some(s => s.status === 'revision_requested')
    },
    { 
      id: 'proposals' as TabType, 
      label: 'Proposals', 
      icon: Send, 
      count: proposals.length,
      badge: pendingProposalsCount > 0 ? `${pendingProposalsCount} pending` : undefined
    },
    { 
      id: 'history' as TabType, 
      label: 'History', 
      icon: Clock, 
      count: historyCount 
    },
  ]

  if (loading) {
    return <TestsListSkeleton />
  }

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">My Tests</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Manage your proposals, offers, and active tests
        </p>
      </div>

      {/* Tabs */}
      <div className="mb-6 border-b border-gray-200 dark:border-gray-700">
        <nav className="flex gap-1 -mb-px overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap transition-all ${
                  isActive
                    ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600 dark:border-indigo-400'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 border-b-2 border-transparent'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
                {tab.count > 0 && (
                  <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                    isActive
                      ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
                  }`}>
                    {tab.count}
                  </span>
                )}
                {tab.highlight && (
                  <span className="absolute top-2 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                )}
              </button>
            )
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        {/* Offers Tab */}
        {activeTab === 'offers' && (
          <motion.div
            key="offers"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {offers.length === 0 ? (
              <EmptyState
                icon={Gift}
                title="No pending offers"
                description="When founders accept your proposals and send you offers, they will appear here."
                actionLabel="Browse Marketplace"
                actionHref="/marketplace"
              />
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {offers.map((offer, index) => (
                  <OfferCard
                    key={offer.id}
                    offer={offer}
                    index={index}
                    onAccept={() => handleAcceptOffer(offer)}
                    onDecline={() => setShowDeclineModal(offer.id)}
                    isAccepting={acceptingOfferId === offer.id}
                  />
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* Active Tests Tab */}
        {activeTab === 'active' && (
          <motion.div
            key="active"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeSubmissions.length === 0 ? (
              <EmptyState
                icon={TrendingUp}
                title="No active tests"
                description="Accept an offer to start testing and it will appear here."
                actionLabel="View Offers"
                actionHref="#"
                onAction={() => setActiveTab('offers')}
              />
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {activeSubmissions.map((submission, index) => (
                  <ActiveTestCard
                    key={submission.id}
                    submission={submission}
                    index={index}
                  />
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* Proposals Tab */}
        {activeTab === 'proposals' && (
          <motion.div
            key="proposals"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {/* Filter */}
            <div className="mb-6">
              <select
                value={proposalFilter}
                onChange={(e) => setProposalFilter(e.target.value)}
                className="modern-select px-4 text-sm text-foreground"
              >
                <option value="all">All Proposals</option>
                <option value="pending">Pending</option>
                <option value="accepted">Accepted</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            {filteredProposals.length === 0 ? (
              <EmptyState
                icon={Send}
                title={proposalFilter !== 'all' ? 'No proposals with this status' : 'No proposals yet'}
                description={
                  proposalFilter !== 'all'
                    ? 'Try changing the filter to see more proposals'
                    : 'Browse the marketplace and submit proposals to tests you\'re interested in.'
                }
                actionLabel={proposalFilter === 'all' ? 'Browse Marketplace' : undefined}
                actionHref={proposalFilter === 'all' ? '/marketplace' : undefined}
              />
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProposals.map((proposal, index) => (
                  <ProposalCard
                    key={proposal.id}
                    proposal={proposal}
                    index={index}
                    onViewOffers={() => setActiveTab('offers')}
                  />
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* History Tab */}
        {activeTab === 'history' && (
          <motion.div
            key="history"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {/* Filter */}
            <div className="mb-6">
              <select
                value={historyFilter}
                onChange={(e) => setHistoryFilter(e.target.value)}
                className="modern-select px-4 text-sm text-foreground"
              >
                <option value="all">All Status</option>
                <option value="submitted">Submitted</option>
                <option value="approved">Approved</option>
                <option value="completed">Completed</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            {filteredHistory.length === 0 ? (
              <EmptyState
                icon={Clock}
                title={historyFilter !== 'all' ? 'No tests with this status' : 'No test history'}
                description={
                  historyFilter !== 'all'
                    ? 'Try changing the filter to see more tests'
                    : 'Your completed and submitted tests will appear here.'
                }
              />
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredHistory.map((submission, index) => (
                  <SubmissionCard
                    key={submission.id}
                    submission={submission}
                    index={index}
                  />
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Decline Offer Modal */}
      {showDeclineModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-gray-900 rounded-xl p-6 max-w-md w-full shadow-2xl"
          >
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
                onClick={() => {
                  setShowDeclineModal(null)
                  setDeclineReason('')
                }}
                className="flex-1 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeclineOffer(showDeclineModal)}
                disabled={decliningOfferId === showDeclineModal}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
              >
                {decliningOfferId === showDeclineModal ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ThumbsDown className="w-4 h-4" />
                )}
                Decline
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}

// Offer Card Component
function OfferCard({ 
  offer, 
  index, 
  onAccept, 
  onDecline,
  isAccepting 
}: { 
  offer: OfferWithTest
  index: number
  onAccept: () => void
  onDecline: () => void
  isAccepting: boolean
}) {
  const isExpired = offer.expires_at && new Date(offer.expires_at) < new Date()

  const getTestTypeConfig = (testType: string) => {
    switch (testType) {
      case 'basic_survey':
        return { icon: FileText, label: 'Survey', color: 'text-blue-500' }
      case 'video_insights':
        return { icon: Video, label: 'Video', color: 'text-purple-500' }
      case 'deep_dive':
        return { icon: Microscope, label: 'Deep Dive', color: 'text-indigo-500' }
      default:
        return { icon: FileText, label: 'Test', color: 'text-gray-500' }
    }
  }

  const getDeviceIcon = (device: string) => {
    const d = device.toLowerCase()
    if (d.includes('ios') || d.includes('android') || d.includes('mobile')) {
      return Smartphone
    } else if (d.includes('tablet') || d.includes('ipad')) {
      return Tablet
    } else {
      return Monitor
    }
  }

  const testTypeConfig = offer.test?.test_type ? getTestTypeConfig(offer.test.test_type) : null
  const TestTypeIcon = testTypeConfig?.icon
  const founder = (offer.test as any)?.founder
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className="group relative"
    >
      <div className="absolute -inset-0.5 rounded-2xl opacity-0 group-hover:opacity-100 blur transition-opacity duration-500 bg-gradient-to-r from-green-500 to-emerald-500" />
      
      <div className="relative bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-md hover:shadow-xl transition-all">
        {/* Top accent */}
        <div className="h-1.5 bg-gradient-to-r from-green-500 to-emerald-500" />
        
        <div className="p-6">
          {/* Status & Test Type Row */}
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 text-xs font-semibold rounded-full flex items-center gap-1">
              <Gift className="w-3 h-3" />
              New Offer
            </span>
            {testTypeConfig && TestTypeIcon && (
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full bg-gray-100 dark:bg-gray-800 ${testTypeConfig.color}`}>
                <TestTypeIcon className="w-3 h-3" />
                {testTypeConfig.label}
              </span>
            )}
          </div>

          {/* Title */}
          <h3 className="text-lg font-bold text-gray-900 dark:text-white line-clamp-1 mb-2">
            {offer.test?.title || 'Test'}
          </h3>

          {/* Founder Info */}
          {founder && (
            <div className="flex items-center gap-2 mb-4 p-2 rounded-lg bg-gray-50 dark:bg-gray-800/50">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold">
                {founder.avatar_url ? (
                  <img 
                    src={founder.avatar_url} 
                    alt={founder.full_name}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                ) : (
                  founder.full_name?.charAt(0).toUpperCase() || 'F'
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-500 dark:text-gray-400">Founder</p>
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {founder.full_name}
                </p>
              </div>
            </div>
          )}

          {/* Payout Amount */}
          <div className="mb-4 p-4 rounded-xl bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border border-green-200/60 dark:border-green-700/30">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-green-500/20">
                <DollarSign className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Payout Amount</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                  ${offer.payout_amount}
                </p>
              </div>
            </div>
          </div>

          {/* Devices Required */}
          {offer.test?.required_devices && offer.test.required_devices.length > 0 && (
            <div className="flex items-center gap-1.5 mb-4 flex-wrap">
              {offer.test.required_devices.slice(0, 3).map((device, i) => {
                const DeviceIcon = getDeviceIcon(device)
                return (
                  <span key={i} className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-md capitalize">
                    <DeviceIcon className="w-3 h-3" />
                    {device}
                  </span>
                )
              })}
              {offer.test.required_devices.length > 3 && (
                <span className="text-xs text-gray-500">+{offer.test.required_devices.length - 3}</span>
              )}
            </div>
          )}

          {/* Offer Message */}
          {offer.offer_message && (
            <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Message from Founder:</p>
              <p className="text-sm text-gray-700 dark:text-gray-300 line-clamp-3">
                {offer.offer_message}
              </p>
            </div>
          )}

          {/* Expiration */}
          {offer.expires_at && (
            <div className={`flex items-center gap-2 text-xs mb-4 ${
              isExpired ? 'text-red-500' : 'text-gray-500 dark:text-gray-400'
            }`}>
              <Calendar className="w-3.5 h-3.5" />
              {isExpired ? 'Expired' : `Expires ${new Date(offer.expires_at).toLocaleDateString()}`}
            </div>
          )}

          {/* Actions */}
          {!isExpired && (
            <div className="flex gap-3">
              <button
                onClick={onAccept}
                disabled={isAccepting}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 disabled:opacity-50 transition-all"
              >
                {isAccepting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ThumbsUp className="w-4 h-4" />
                )}
                Accept
              </button>
              <button
                onClick={onDecline}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-semibold rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-all"
              >
                <ThumbsDown className="w-4 h-4" />
                Decline
              </button>
            </div>
          )}

          {isExpired && (
            <div className="text-center py-3 text-gray-500 dark:text-gray-400 text-sm">
              This offer has expired
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}

// Proposal Card Component
function ProposalCard({ 
  proposal, 
  index,
  onViewOffers 
}: { 
  proposal: ProposalWithTest
  index: number
  onViewOffers?: () => void
}) {
  const getStatusConfig = (status: string, hasOffer: boolean, offerStatus?: string) => {
    // If proposal is accepted and has a pending offer, show special status
    if (status === 'accepted' && hasOffer && offerStatus === 'pending') {
      return {
        color: 'from-purple-500 to-indigo-500',
        bgColor: 'bg-purple-100 dark:bg-purple-900/30',
        textColor: 'text-purple-600 dark:text-purple-400',
        icon: Gift,
        label: 'Offer Waiting'
      }
    }
    
    // If offer was accepted, show as active
    if (status === 'accepted' && hasOffer && offerStatus === 'accepted') {
      return {
        color: 'from-blue-500 to-cyan-500',
        bgColor: 'bg-blue-100 dark:bg-blue-900/30',
        textColor: 'text-blue-600 dark:text-blue-400',
        icon: TrendingUp,
        label: 'Active'
      }
    }
    
    switch (status) {
      case 'pending':
        return {
          color: 'from-amber-500 to-yellow-500',
          bgColor: 'bg-amber-100 dark:bg-amber-900/30',
          textColor: 'text-amber-600 dark:text-amber-400',
          icon: Clock,
          label: 'Under Review'
        }
      case 'accepted':
        return {
          color: 'from-green-500 to-emerald-500',
          bgColor: 'bg-green-100 dark:bg-green-900/30',
          textColor: 'text-green-600 dark:text-green-400',
          icon: CheckCircle,
          label: 'Accepted'
        }
      case 'rejected':
        return {
          color: 'from-red-500 to-rose-500',
          bgColor: 'bg-red-100 dark:bg-red-900/30',
          textColor: 'text-red-600 dark:text-red-400',
          icon: XCircle,
          label: 'Rejected'
        }
      default:
        return {
          color: 'from-gray-500 to-zinc-500',
          bgColor: 'bg-gray-100 dark:bg-gray-800',
          textColor: 'text-gray-600 dark:text-gray-400',
          icon: AlertCircle,
          label: status
        }
    }
  }

  const getTestTypeConfig = (testType: string) => {
    switch (testType) {
      case 'basic_survey':
        return { icon: FileText, label: 'Survey', color: 'text-blue-500' }
      case 'video_insights':
        return { icon: Video, label: 'Video', color: 'text-purple-500' }
      case 'deep_dive':
        return { icon: Microscope, label: 'Deep Dive', color: 'text-indigo-500' }
      default:
        return { icon: FileText, label: 'Test', color: 'text-gray-500' }
    }
  }

  const getDeviceIcon = (device: string) => {
    const d = device.toLowerCase()
    if (d.includes('ios') || d.includes('android') || d.includes('mobile')) {
      return Smartphone
    } else if (d.includes('tablet') || d.includes('ipad')) {
      return Tablet
    } else {
      return Monitor
    }
  }

  const hasOffer = !!proposal.offer
  const offerStatus = proposal.offer?.status
  const config = getStatusConfig(proposal.status, hasOffer, offerStatus)
  const StatusIcon = config.icon
  const testTypeConfig = proposal.test?.test_type ? getTestTypeConfig(proposal.test.test_type) : null
  const TestTypeIcon = testTypeConfig?.icon

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className="group relative"
    >
      <div className={`absolute -inset-0.5 rounded-2xl opacity-0 group-hover:opacity-100 blur transition-opacity duration-500 bg-gradient-to-r ${config.color}`} />
      
      <div className="relative bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-md hover:shadow-xl transition-all">
        {/* Top accent */}
        <div className={`h-1.5 bg-gradient-to-r ${config.color}`} />
        
        <div className="p-6">
          {/* Status & Test Type Row */}
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold rounded-full ${config.bgColor} ${config.textColor}`}>
              <StatusIcon className="w-3 h-3" />
              {config.label}
            </span>
            {testTypeConfig && TestTypeIcon && (
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full bg-gray-100 dark:bg-gray-800 ${testTypeConfig.color}`}>
                <TestTypeIcon className="w-3 h-3" />
                {testTypeConfig.label}
              </span>
            )}
          </div>

          {/* Title */}
          <h3 className="text-lg font-bold text-gray-900 dark:text-white line-clamp-1 mb-2">
            {proposal.test?.title || 'Test'}
          </h3>

          {/* Founder Info */}
          {proposal.test?.founder && (
            <div className="flex items-center gap-2 mb-4 p-2 rounded-lg bg-gray-50 dark:bg-gray-800/50">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold">
                {proposal.test.founder.avatar_url ? (
                  <img 
                    src={proposal.test.founder.avatar_url} 
                    alt={proposal.test.founder.full_name}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                ) : (
                  proposal.test.founder.full_name?.charAt(0).toUpperCase() || 'F'
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-500 dark:text-gray-400">Founder</p>
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {proposal.test.founder.full_name}
                </p>
              </div>
            </div>
          )}

          {/* Test Info: Reward & Devices */}
          <div className="grid grid-cols-2 gap-2 mb-4">
            {/* Reward */}
            <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200/50 dark:border-emerald-700/30">
              <div className="flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <div>
                  <p className="text-[10px] uppercase text-emerald-600/70 dark:text-emerald-400/70">Reward</p>
                  <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                    ${proposal.test?.price_per_tester || proposal.test?.total_price || 0}
                  </p>
                </div>
              </div>
            </div>
            
            {/* Deadline or Time */}
            <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200/50 dark:border-blue-700/30">
              <div className="flex items-center gap-2">
                <Timer className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <div>
                  <p className="text-[10px] uppercase text-blue-600/70 dark:text-blue-400/70">Deadline</p>
                  <p className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                    {proposal.test?.deadline 
                      ? new Date(proposal.test.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                      : 'Flexible'
                    }
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Devices Required */}
          {proposal.test?.required_devices && proposal.test.required_devices.length > 0 && (
            <div className="flex items-center gap-1.5 mb-4 flex-wrap">
              {proposal.test.required_devices.slice(0, 3).map((device, i) => {
                const DeviceIcon = getDeviceIcon(device)
                return (
                  <span key={i} className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-md capitalize">
                    <DeviceIcon className="w-3 h-3" />
                    {device}
                  </span>
                )
              })}
              {proposal.test.required_devices.length > 3 && (
                <span className="text-xs text-gray-500">+{proposal.test.required_devices.length - 3}</span>
              )}
            </div>
          )}

          {/* Cover Letter Preview */}
          <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Your Cover Letter:</p>
            <p className="text-sm text-gray-700 dark:text-gray-300 line-clamp-2">
              {proposal.cover_letter}
            </p>
          </div>

          {/* Rejection Reason */}
          {proposal.status === 'rejected' && proposal.rejection_reason && (
            <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
              <p className="text-xs text-red-500 dark:text-red-400 mb-1">Feedback:</p>
              <p className="text-sm text-red-700 dark:text-red-300">
                {proposal.rejection_reason}
              </p>
            </div>
          )}

          {/* Offer Waiting Notice */}
          {proposal.status === 'accepted' && hasOffer && offerStatus === 'pending' && (
            <div className="mb-4 p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
              <div className="flex items-center gap-2 mb-1">
                <Gift className="w-4 h-4 text-purple-500" />
                <p className="text-sm font-medium text-purple-700 dark:text-purple-300">
                  You have an offer waiting!
                </p>
              </div>
              <p className="text-xs text-purple-600 dark:text-purple-400">
                The founder sent you an offer of ${proposal.offer?.payout_amount}. Check the Offers tab to accept.
              </p>
            </div>
          )}

          {/* Date */}
          <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mb-4">
            <Calendar className="w-3.5 h-3.5" />
            Submitted {new Date(proposal.created_at).toLocaleDateString()}
          </div>

          {/* Actions */}
          {proposal.status === 'accepted' && hasOffer && offerStatus === 'pending' && onViewOffers ? (
            <button
              onClick={onViewOffers}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-all"
            >
              <Gift className="w-4 h-4" />
              View Offer
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : proposal.status === 'accepted' && hasOffer && offerStatus === 'accepted' ? (
            <Link
              href={`/tester/tests/${proposal.test_id}`}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-cyan-700 transition-all"
            >
              <TrendingUp className="w-4 h-4" />
              Continue Testing
              <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <Link
              href={`/tester/tests/${proposal.test_id}`}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-medium rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            >
              <Eye className="w-4 h-4" />
              View Test
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      </div>
    </motion.div>
  )
}

// Active Test Card Component
function ActiveTestCard({ submission, index }: { submission: SubmissionWithProject; index: number }) {
  const isRevisionRequested = submission.status === 'revision_requested'

  const getTestTypeConfig = (testType: string) => {
    switch (testType) {
      case 'basic_survey':
        return { icon: FileText, label: 'Survey', color: 'text-blue-500' }
      case 'video_insights':
        return { icon: Video, label: 'Video', color: 'text-purple-500' }
      case 'deep_dive':
        return { icon: Microscope, label: 'Deep Dive', color: 'text-indigo-500' }
      default:
        return { icon: FileText, label: 'Test', color: 'text-gray-500' }
    }
  }
  
  const config = isRevisionRequested
    ? {
        color: 'from-orange-500 to-amber-500',
        bgColor: 'bg-orange-100 dark:bg-orange-900/30',
        textColor: 'text-orange-600 dark:text-orange-400',
        icon: RotateCcw,
        label: 'Revision Requested'
      }
    : {
        color: 'from-blue-500 to-indigo-500',
        bgColor: 'bg-blue-100 dark:bg-blue-900/30',
        textColor: 'text-blue-600 dark:text-blue-400',
        icon: TrendingUp,
        label: 'In Progress'
      }

  const StatusIcon = config.icon
  const testTypeConfig = submission.project?.test_type ? getTestTypeConfig(submission.project.test_type) : null
  const TestTypeIcon = testTypeConfig?.icon
  const founder = (submission.project as any)?.founder

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className="group relative"
    >
      <div className={`absolute -inset-0.5 rounded-2xl opacity-0 group-hover:opacity-100 blur transition-opacity duration-500 bg-gradient-to-r ${config.color}`} />
      
      <div className="relative bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-md hover:shadow-xl transition-all">
        {/* Top accent */}
        <div className={`h-1.5 bg-gradient-to-r ${config.color}`} />
        
        <div className="p-6">
          {/* Status & Test Type Row */}
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold rounded-full ${config.bgColor} ${config.textColor}`}>
              {isRevisionRequested && (
                <motion.span
                  className="w-1.5 h-1.5 rounded-full bg-current"
                  animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                />
              )}
              <StatusIcon className="w-3 h-3" />
              {config.label}
            </span>
            {testTypeConfig && TestTypeIcon && (
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full bg-gray-100 dark:bg-gray-800 ${testTypeConfig.color}`}>
                <TestTypeIcon className="w-3 h-3" />
                {testTypeConfig.label}
              </span>
            )}
          </div>

          {/* Title */}
          <h3 className="text-lg font-bold text-gray-900 dark:text-white line-clamp-1 mb-2">
            {submission.project?.title || 'Test'}
          </h3>

          {/* Founder Info */}
          {founder && (
            <div className="flex items-center gap-2 mb-4 p-2 rounded-lg bg-gray-50 dark:bg-gray-800/50">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold">
                {founder.avatar_url ? (
                  <img 
                    src={founder.avatar_url} 
                    alt={founder.full_name}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                ) : (
                  founder.full_name?.charAt(0).toUpperCase() || 'F'
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-500 dark:text-gray-400">Founder</p>
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {founder.full_name}
                </p>
              </div>
            </div>
          )}

          {/* Revision Notice */}
          {isRevisionRequested && submission.revision_notes && (
            <div className="mb-4 p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg border border-orange-200 dark:border-orange-800">
              <p className="text-xs text-orange-500 dark:text-orange-400 mb-1 font-medium">Revision Requested:</p>
              <p className="text-sm text-orange-700 dark:text-orange-300 line-clamp-3">
                {submission.revision_notes}
              </p>
            </div>
          )}

          {/* Payout Amount */}
          <div className="mb-4 p-4 rounded-xl bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20 border border-emerald-200/60 dark:border-emerald-700/30">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-emerald-500/20">
                <DollarSign className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Payout</p>
                <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
                  ${submission.payout_amount}
                </p>
              </div>
            </div>
          </div>

          {/* Date */}
          <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mb-4">
            <Calendar className="w-3.5 h-3.5" />
            Started {new Date(submission.created_at).toLocaleDateString()}
          </div>

          {/* Continue Working Button */}
          <Link
            href={`/tester/tests/${submission.test_id}`}
            className={`w-full flex items-center justify-center gap-2 px-4 py-3 font-semibold rounded-lg transition-all ${
              isRevisionRequested
                ? 'bg-orange-600 hover:bg-orange-700 text-white'
                : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white'
            }`}
          >
            {isRevisionRequested ? (
              <>
                <RotateCcw className="w-4 h-4" />
                Submit Revision
              </>
            ) : (
              <>
                <ArrowRight className="w-4 h-4" />
                Continue Testing
              </>
            )}
          </Link>
        </div>
      </div>
    </motion.div>
  )
}
