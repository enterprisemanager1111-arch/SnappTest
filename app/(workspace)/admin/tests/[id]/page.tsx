'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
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
  Edit2,
  Save,
  X,
  AlertCircle,
  Trash2
} from 'lucide-react'
import toast from 'react-hot-toast'

interface ResponseWithDetails extends TestResponse {
  response_answers?: ResponseAnswer[]
  tester?: {
    profiles?: Profile
    tester_profiles?: TesterProfile
  }
}

interface TestWithDetails extends Test {
  founder?: Profile
  questions?: TestQuestion[]
  assets?: TestAsset[]
  responses?: ResponseWithDetails[]
}

export default function AdminTestDetail({ params }: { params: Promise<{ id: string }> }) {
  const { user, profile } = useAuth()
  const router = useRouter()
  const [test, setTest] = useState<TestWithDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [editMode, setEditMode] = useState(false)
  const [editedTest, setEditedTest] = useState<Partial<Test>>({})
  const [testId, setTestId] = useState<string | null>(null)

  useEffect(() => {
    // Unwrap the params promise
    params.then((resolvedParams) => {
      setTestId(resolvedParams.id)
    })
  }, [params])

  useEffect(() => {
    if (!user || profile?.role !== 'admin') {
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
          founder:profiles!tests_founder_id_fkey(*),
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
      setEditedTest(data)
    } catch (error) {
      console.error('Error fetching test:', error)
      toast.error('Failed to fetch test details')
    } finally {
      setLoading(false)
    }
  }

  const handleSaveTest = async () => {
    if (!testId) return
    
    try {
      const { error } = await supabase
        .from('tests')
        .update({
          title: editedTest.title,
          description: editedTest.description,
          requirements: editedTest.requirements,
          status: editedTest.status,
          num_testers_needed: editedTest.num_testers_needed,
          price_per_tester: editedTest.price_per_tester,
          total_price: editedTest.total_price,
        })
        .eq('id', testId)

      if (error) throw error

      toast.success('Test updated successfully')
      setEditMode(false)
      fetchTestDetails()
    } catch (error) {
      console.error('Error updating test:', error)
      toast.error('Failed to update test')
    }
  }

  const handleDeleteTest = async () => {
    if (!testId) return
    
    if (!confirm('Are you sure you want to delete this test? This action cannot be undone.')) {
      return
    }

    try {
      const { error } = await supabase.from('tests').delete().eq('id', testId)

      if (error) throw error

      toast.success('Test deleted successfully')
      router.push('/admin/tests')
    } catch (error) {
      console.error('Error deleting test:', error)
      toast.error('Failed to delete test')
    }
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
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  if (!test) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Test not found
          </h2>
          <Link href="/admin/tests" className="text-indigo-600 hover:underline">
            Back to Tests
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
            href="/admin/tests"
            className="inline-flex items-center gap-2 text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 mb-4 font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Tests</span>
          </Link>
          
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                Admin Test Management
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-400">
                Full access to view and edit test details
              </p>
            </div>
            <div className="flex gap-2">
              {editMode ? (
                <>
                  <button
                    onClick={handleSaveTest}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <Save className="w-4 h-4" />
                    Save Changes
                  </button>
                  <button
                    onClick={() => {
                      setEditMode(false)
                      setEditedTest(test)
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors"
                  >
                    <X className="w-4 h-4" />
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => setEditMode(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                    Edit Test
                  </button>
                  <button
                    onClick={handleDeleteTest}
                    className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Test Info Card */}
            <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  {editMode ? (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Title
                        </label>
                        <input
                          type="text"
                          value={editedTest.title || ''}
                          onChange={(e) => setEditedTest({ ...editedTest, title: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Description
                        </label>
                        <textarea
                          value={editedTest.description || ''}
                          onChange={(e) => setEditedTest({ ...editedTest, description: e.target.value })}
                          rows={3}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Status
                        </label>
                        <select
                          value={editedTest.status || ''}
                          onChange={(e) => setEditedTest({ ...editedTest, status: e.target.value as any })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                          <option value="draft">Draft</option>
                          <option value="active">Active</option>
                          <option value="collecting">Collecting</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </div>
                    </div>
                  ) : (
                    <>
                      <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                        {test.title}
                      </h2>
                      <p className="text-gray-600 dark:text-gray-400">
                        {test.description}
                      </p>
                    </>
                  )}
                </div>
                {!editMode && (
                  <span
                    className={`px-3 py-1 text-sm font-semibold rounded-full ${
                      test.status === 'active'
                        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200'
                        : test.status === 'collecting'
                        ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-200'
                        : test.status === 'completed'
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-200'
                        : 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-200'
                    }`}
                  >
                    {test.status}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-gray-200 dark:border-gray-800">
                <div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Founder</div>
                  <div className="font-medium text-gray-900 dark:text-white">
                    {test.founder?.full_name || 'Unknown'}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {test.founder?.email}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Type</div>
                  <div className="font-medium text-gray-900 dark:text-white capitalize">
                    {test.test_type.replace('_', ' ')}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Responses</div>
                  {editMode ? (
                    <input
                      type="number"
                      value={editedTest.num_testers_needed || 0}
                      onChange={(e) => setEditedTest({ 
                        ...editedTest, 
                        num_testers_needed: parseInt(e.target.value) 
                      })}
                      className="w-20 px-2 py-1 border border-gray-300 dark:border-gray-700 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm"
                    />
                  ) : (
                    <div className="font-medium text-gray-900 dark:text-white">
                      {test.num_testers_responded} / {test.num_testers_needed}
                    </div>
                  )}
                </div>
                <div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Total Cost</div>
                  {editMode ? (
                    <input
                      type="number"
                      value={editedTest.total_price || 0}
                      onChange={(e) => setEditedTest({ 
                        ...editedTest, 
                        total_price: parseFloat(e.target.value) 
                      })}
                      className="w-24 px-2 py-1 border border-gray-300 dark:border-gray-700 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm"
                    />
                  ) : (
                    <div className="font-medium text-green-600 dark:text-green-400">
                      ${test.total_price}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-800">
                <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Test ID</div>
                <code className="text-xs bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                  {test.id}
                </code>
              </div>
            </div>

            {/* Questions Card */}
            {test.questions && test.questions.length > 0 && (
              <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 p-6">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                  Test Questions
                </h3>
                <div className="space-y-3">
                  {test.questions.map((q, index) => (
                    <div key={q.id} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="font-medium text-gray-900 dark:text-white">
                        {index + 1}. {q.question_text}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        Type: {q.question_type} {q.is_required && '• Required'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Responses */}
            <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 p-6">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Responses ({test.responses?.length || 0})
              </h3>

              {!test.responses || test.responses.length === 0 ? (
                <div className="text-center py-12">
                  <Clock className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 dark:text-gray-400">
                    No responses yet. Responses will appear here as testers complete this test.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {test.responses.map((response) => (
                    <div
                      key={response.id}
                      className="border border-gray-200 dark:border-gray-800 rounded-lg p-6"
                    >
                      {/* Response Header */}
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">
                            Tester: {response.tester?.profiles?.full_name || 'Anonymous'}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {response.tester?.profiles?.email || 'No email'}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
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
                              ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200'
                              : response.status === 'rejected'
                              ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-200'
                              : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-200'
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
                                      <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">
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
                        <span>Status: {response.payout_status}</span>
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
            <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 p-6">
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
                      <span className="text-gray-500 dark:text-gray-400">/5</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Assets */}
            {test.assets && test.assets.length > 0 && (
              <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 p-6">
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

            {/* Admin Actions */}
            <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
                Admin Actions
              </h3>
              <div className="space-y-3">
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
                <button
                  onClick={() => toast('Export functionality coming soon!')}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Export Results
                </button>
              </div>
            </div>

            {/* Timestamps */}
            <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
                Timestamps
              </h3>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="text-gray-500 dark:text-gray-400">Created:</span>
                  <div className="text-gray-900 dark:text-white">
                    {new Date(test.created_at).toLocaleString()}
                  </div>
                </div>
                {test.started_at && (
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Started:</span>
                    <div className="text-gray-900 dark:text-white">
                      {new Date(test.started_at).toLocaleString()}
                    </div>
                  </div>
                )}
                {test.completed_at && (
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Completed:</span>
                    <div className="text-gray-900 dark:text-white">
                      {new Date(test.completed_at).toLocaleString()}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
    </div>
  )
}

