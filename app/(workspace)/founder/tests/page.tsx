'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase/client'
import { Project, TestType } from '@/lib/types/database.types'
import { TestCard } from '@/components/TestCard'
import { EmptyState } from '@/components/EmptyState'
import { TestsListSkeleton } from '@/components/LoadingSkeleton'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  TestTube, 
  PlusCircle, 
  Grid3X3, 
  LayoutList,
  FileText,
  Video,
  Microscope,
  Zap,
  TrendingUp,
  CheckCircle2,
  Clock,
  Users,
  DollarSign,
  Target,
  Smartphone,
  Tablet,
  Monitor,
  AlertCircle
} from 'lucide-react'

type ViewMode = 'grid' | 'list'

export default function FounderTestsPage() {
  const { user, profile } = useAuth()
  const [tests, setTests] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [viewMode, setViewMode] = useState<ViewMode>('list')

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
    return <TestsListSkeleton />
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

        {/* Filter & View Controls */}
        <div className="mb-6 flex items-center justify-between gap-4">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="modern-select px-4 text-sm text-foreground"
          >
            <option value="all">All Status</option>
            <option value="draft">Draft</option>
            <option value="active">Active</option>
            <option value="collecting">Collecting</option>
            <option value="completed">Completed</option>
          </select>

          {/* View Mode Toggle */}
          <div className="flex items-center bg-gray-100 dark:bg-zinc-800 rounded-xl p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg transition-all ${viewMode === 'grid'
                  ? 'bg-white dark:bg-zinc-700 shadow-sm text-indigo-600 dark:text-indigo-400'
                  : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
                }`}
            >
              <Grid3X3 className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg transition-all ${viewMode === 'list'
                  ? 'bg-white dark:bg-zinc-700 shadow-sm text-indigo-600 dark:text-indigo-400'
                  : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
                }`}
            >
              <LayoutList className="w-4 h-4" />
            </button>
          </div>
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
          <AnimatePresence mode="wait">
            {viewMode === 'grid' ? (
              <motion.div
                key="grid"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {filteredTests.map((test, index) => (
                  <TestCard
                    key={test.id}
                    test={test}
                    viewUrl={`/founder/tests/${test.id}`}
                    index={index}
                    showFounder={true}
                  />
                ))}
              </motion.div>
            ) : (
              <motion.div
                key="list"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-3"
              >
                {filteredTests.map((test, index) => (
                  <TestListCard key={test.id} test={test} index={index} />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        )}
    </div>
  )
}

// List View Card Component for Founder Tests
function TestListCard({ test, index }: { test: Project; index: number }) {
  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'active':
        return {
          icon: Zap,
          label: 'Active',
          badgeClass: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400',
        }
      case 'collecting':
        return {
          icon: TrendingUp,
          label: 'Collecting',
          badgeClass: 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400',
        }
      case 'completed':
        return {
          icon: CheckCircle2,
          label: 'Completed',
          badgeClass: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400',
        }
      case 'draft':
        return {
          icon: Clock,
          label: 'Draft',
          badgeClass: 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400',
        }
      default:
        return {
          icon: Clock,
          label: status,
          badgeClass: 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400',
        }
    }
  }

  const getTestTypeConfig = (testType: TestType) => {
    switch (testType) {
      case 'basic_survey':
        return { icon: FileText, label: 'Survey', badgeClass: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' }
      case 'video_insights':
        return { icon: Video, label: 'Video', badgeClass: 'bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400' }
      case 'deep_dive':
        return { icon: Microscope, label: 'Deep Dive', badgeClass: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400' }
      default:
        return { icon: FileText, label: 'Test', badgeClass: 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400' }
    }
  }

  const statusConfig = getStatusConfig(test.status)
  const testTypeConfig = getTestTypeConfig(test.test_type)
  const StatusIcon = statusConfig.icon
  const TestTypeIcon = testTypeConfig.icon

  const testersResponded = test.num_testers_responded || 0
  const testersNeeded = test.num_testers_needed || 1
  const progressPercent = Math.min((testersResponded / testersNeeded) * 100, 100)
  const deadlineDate = test.deadline ? new Date(test.deadline) : null
  
  // Calculate time posted
  const timePosted = () => {
    const now = new Date()
    const created = new Date(test.created_at)
    const diffMinutes = Math.floor((now.getTime() - created.getTime()) / 60000)
    
    if (diffMinutes < 60) return `${diffMinutes} minute${diffMinutes !== 1 ? 's' : ''} ago`
    const diffHours = Math.floor(diffMinutes / 60)
    if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`
    const diffDays = Math.floor(diffHours / 24)
    return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.03 }}
      className="group"
    >
      <Link href={`/founder/tests/${test.id}`}>
        <div className="relative bg-white dark:bg-[#1e293b] rounded-lg p-6 border border-gray-200 dark:border-zinc-800 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-lg transition-all duration-200">
          {/* Top section */}
          <div className="flex items-start justify-between gap-4 mb-3">
            <div className="flex-1 min-w-0">
              {/* Title */}
              <h3 className="text-xl font-semibold text-zinc-900 dark:text-white mb-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-1">
                {test.title}
              </h3>
              
              {/* Meta badges */}
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold ${statusConfig.badgeClass}`}>
                  <StatusIcon className="w-3.5 h-3.5" />
                  {statusConfig.label}
                </span>
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold ${testTypeConfig.badgeClass}`}>
                  <TestTypeIcon className="w-3.5 h-3.5" />
                  {testTypeConfig.label}
                </span>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  Created {timePosted()}
                </span>
              </div>
            </div>
          </div>

          {/* Description */}
          <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2 mb-4 leading-relaxed">
            {test.description || 'No description provided'}
          </p>

          {/* Requirements/Tags */}
          {test.required_devices && test.required_devices.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {test.required_devices.slice(0, 5).map((device, i) => (
                <span key={i} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-gray-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 capitalize">
                  {device.toLowerCase().includes('ios') || device.toLowerCase().includes('android') ? (
                    <Smartphone className="w-3 h-3" />
                  ) : device.toLowerCase().includes('tablet') ? (
                    <Tablet className="w-3 h-3" />
                  ) : (
                    <Monitor className="w-3 h-3" />
                  )}
                  {device}
                </span>
              ))}
            </div>
          )}

          {/* Bottom section - Stats */}
          <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-gray-100 dark:border-zinc-800">
            {/* Responses Progress */}
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-zinc-400" />
              <span className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Responses:</span>
              <span className="text-base font-bold text-zinc-900 dark:text-white">
                {testersResponded}/{testersNeeded}
              </span>
              <div className="w-16 h-1.5 bg-gray-200 dark:bg-zinc-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-500 rounded-full transition-all"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Separator */}
            <div className="w-px h-4 bg-gray-200 dark:bg-zinc-700" />

            {/* Price */}
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Per Tester:</span>
              <span className="text-base font-bold text-emerald-600 dark:text-emerald-400">
                ${test.price_per_tester || test.total_price}
              </span>
            </div>

            {/* Separator */}
            <div className="w-px h-4 bg-gray-200 dark:bg-zinc-700" />

            {/* Total Budget */}
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-zinc-400" />
              <span className="text-sm text-zinc-600 dark:text-zinc-400">
                Total Budget: ${test.total_price || (test.price_per_tester || 0) * testersNeeded}
              </span>
            </div>
          </div>

          {/* Deadline badge if urgent */}
          {deadlineDate && (deadlineDate.getTime() - Date.now()) < 3 * 24 * 60 * 60 * 1000 && deadlineDate > new Date() && (
            <div className="absolute top-4 right-4">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400">
                <AlertCircle className="w-3.5 h-3.5" />
                Deadline: {deadlineDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </span>
            </div>
          )}
        </div>
      </Link>
    </motion.div>
  )
}
