'use client'

import { useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import TestForm from '@/components/TestForm'

export default function CreateTestPage() {
  const { user, profile } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!user || profile?.role !== 'founder') {
      router.push('/')
    }
  }, [user, profile, router])

  if (!user || profile?.role !== 'founder') {
    return null
  }

  return <TestForm mode="create" />
}
