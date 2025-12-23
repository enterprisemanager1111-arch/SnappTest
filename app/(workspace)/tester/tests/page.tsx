'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase/client'
import { TestSubmission, Project } from '@/lib/types/database.types'
import { SubmissionCard } from '@/components/SubmissionCard'
import { EmptyState } from '@/components/EmptyState'
import { LoadingSpinner } from '@/components/LoadingSkeleton'
import Link from 'next/link'
import { AlertCircle } from 'lucide-react'

interface SubmissionWithProject extends TestSubmission {
  project?: Project
}

export default function TesterTestsPage() {
  const { user, profile } = useAuth()
  const [submissions, setSubmissions] = useState<SubmissionWithProject[]>([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState<string>('all')

  useEffect(() => {
    if (user && profile?.role === 'tester') {
      fetchSubmissions()
    }
  }, [user, profile])

  const fetchSubmissions = async () => {
    if (!user) return

    try {
      const { data, error } = await supabase
        .from('test_responses')
        .select('*, tests(*)')
        .eq('tester_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error

      const submissionsWithProjects: SubmissionWithProject[] = (data || []).map(
        (item: any) => ({
          ...item,
          project: item.tests,
        })
      )

      setSubmissions(submissionsWithProjects)
    } catch (error) {
      console.error('Error fetching submissions:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredSubmissions = submissions.filter(submission => 
    filterStatus === 'all' || submission.status === filterStatus
  )

  if (loading) {
    return (
      <div className="w-full">
        <LoadingSpinner />
      </div>
    )
  }

  return (
    <div className="w-full">
      <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">My Tests</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            View all your submitted tests and their status
          </p>
        </div>

        {/* Filter */}
        <div className="mb-6">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent dark:bg-gray-900 dark:text-white"
          >
            <option value="all">All Status</option>
            <option value="in_progress">In Progress</option>
            <option value="submitted">Submitted</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {/* Submissions List */}
        {filteredSubmissions.length === 0 ? (
          <EmptyState
            icon={AlertCircle}
            title={filterStatus !== 'all' ? 'No tests found with this filter' : 'No submissions yet'}
            description={
              filterStatus !== 'all' 
                ? 'Try changing the filter to see more tests'
                : 'Start testing projects to build your portfolio and earn money'
            }
            actionLabel={filterStatus === 'all' ? 'View Available Tests' : undefined}
            actionHref={filterStatus === 'all' ? '/marketplace' : undefined}
          />
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSubmissions.map((submission, index) => (
              <SubmissionCard
                key={submission.id}
                submission={submission}
                index={index}
              />
            ))}
          </div>
        )}
    </div>
  )
}
