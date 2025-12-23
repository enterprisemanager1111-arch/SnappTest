'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase/client'
import { Project } from '@/lib/types/database.types'
import { TestCard } from '@/components/TestCard'
import { EmptyState } from '@/components/EmptyState'
import { LoadingSpinner } from '@/components/LoadingSkeleton'
import Link from 'next/link'
import { TestTube, PlusCircle } from 'lucide-react'

export default function FounderTestsPage() {
  const { user, profile } = useAuth()
  const [tests, setTests] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState<string>('all')

  useEffect(() => {
    if (user && profile?.role === 'founder') {
      fetchTests()
    }
  }, [user, profile])

  const fetchTests = async () => {
    if (!user) return

    try {
      const { data, error } = await supabase
        .from('tests')
        .select('*')
        .eq('founder_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      setTests(data || [])
    } catch (error) {
      console.error('Error fetching tests:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredTests = tests.filter(test => 
    filterStatus === 'all' || test.status === filterStatus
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
      {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">My Tests</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Manage all your testing projects
            </p>
          </div>
          <Link
            href="/founder/tests/create"
            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-md hover:shadow-lg transition-all font-semibold"
          >
            <PlusCircle className="w-5 h-5" />
            Create New Test
          </Link>
        </div>

        {/* Filter */}
        <div className="mb-6">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent dark:bg-gray-900 dark:text-white"
          >
            <option value="all">All Status</option>
            <option value="draft">Draft</option>
            <option value="active">Active</option>
            <option value="collecting">Collecting</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        {/* Tests List */}
        {filteredTests.length === 0 ? (
          <EmptyState
            icon={TestTube}
            title={filterStatus !== 'all' ? 'No tests found with this filter' : 'No tests yet'}
            description={
              filterStatus !== 'all' 
                ? 'Try changing the filter to see more tests'
                : 'Create your first test to get started'
            }
            actionLabel={filterStatus === 'all' ? 'Create Your First Test' : undefined}
            actionHref={filterStatus === 'all' ? '/founder/tests/create' : undefined}
          />
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTests.map((test, index) => (
              <TestCard
                key={test.id}
                test={test}
                viewUrl={`/founder/tests/${test.id}`}
                index={index}
                showFounder={true}
              />
            ))}
          </div>
        )}
    </div>
  )
}
