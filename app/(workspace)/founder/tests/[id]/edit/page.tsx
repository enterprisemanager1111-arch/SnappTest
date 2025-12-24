'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Test, TestQuestion, TestAsset } from '@/lib/types/database.types'
import TestForm from '@/components/TestForm'
import { TestDetailsSkeleton } from '@/components/LoadingSkeleton'
import Link from 'next/link'

interface TestWithDetails extends Test {
  test_questions?: TestQuestion[]
  test_assets?: TestAsset[]
}

export default function EditTestPage({ params }: { params: Promise<{ id: string }> }) {
  const { user, profile } = useAuth()
  const router = useRouter()
  const [test, setTest] = useState<TestWithDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [testId, setTestId] = useState<string | null>(null)
  const [canEdit, setCanEdit] = useState(false)

  useEffect(() => {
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
    if (!testId || !user) return
    
    try {
      const { data, error } = await supabase
        .from('tests')
        .select(`
          *,
          test_questions(*),
          test_assets(*),
          test_responses(id)
        `)
        .eq('id', testId)
        .single()

      if (error) throw error

      // Check if user owns this test
      if (data.founder_id !== user.id) {
        router.push('/founder/dashboard')
        return
      }

      // Check if test can be edited (draft or active with no responses)
      const hasResponses = data.test_responses && data.test_responses.length > 0
      const editableStatus = ['draft']
      const canEditTest = editableStatus.includes(data.status) && !hasResponses

      if (!canEditTest) {
        router.push(`/founder/tests/${testId}`)
        return
      }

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
      setCanEdit(true)
    } catch (error) {
      console.error('Error fetching test:', error)
      router.push('/founder/dashboard')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <TestDetailsSkeleton />
  }

  if (!test || !canEdit) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Cannot edit this test
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Tests can only be edited before they receive responses.
          </p>
          <Link href="/founder/dashboard" className="text-indigo-600 hover:underline">
            Back to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  return <TestForm mode="edit" existingTest={test} />
}

