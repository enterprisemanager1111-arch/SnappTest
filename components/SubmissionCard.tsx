'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { 
  DollarSign, 
  Eye, 
  CheckCircle,
  XCircle,
  Clock,
  Sparkles,
  AlertCircle,
  TrendingUp,
  Calendar,
  ArrowRight
} from 'lucide-react'
import { TestSubmission, Project } from '@/lib/types/database.types'

interface SubmissionWithProject extends TestSubmission {
  project?: Project
}

interface SubmissionCardProps {
  submission: SubmissionWithProject
  index?: number
}

export function SubmissionCard({ submission, index = 0 }: SubmissionCardProps) {
  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'approved':
        return {
          color: 'from-emerald-500 to-green-500',
          bg: 'bg-emerald-500/10',
          text: 'text-emerald-600 dark:text-emerald-400',
          icon: CheckCircle,
          label: 'Approved',
          pulse: false
        }
      case 'rejected':
        return {
          color: 'from-red-500 to-rose-500',
          bg: 'bg-red-500/10',
          text: 'text-red-600 dark:text-red-400',
          icon: XCircle,
          label: 'Rejected',
          pulse: false
        }
      case 'submitted':
        return {
          color: 'from-blue-500 to-indigo-500',
          bg: 'bg-blue-500/10',
          text: 'text-blue-600 dark:text-blue-400',
          icon: TrendingUp,
          label: 'Under Review',
          pulse: true
        }
      case 'in_progress':
        return {
          color: 'from-amber-500 to-orange-500',
          bg: 'bg-amber-500/10',
          text: 'text-amber-600 dark:text-amber-400',
          icon: Clock,
          label: 'In Progress',
          pulse: true
        }
      default:
        return {
          color: 'from-zinc-500 to-gray-500',
          bg: 'bg-zinc-500/10',
          text: 'text-zinc-600 dark:text-zinc-400',
          icon: AlertCircle,
          label: status,
          pulse: false
        }
    }
  }

  const getPayoutStatusConfig = (status: string) => {
    switch (status) {
      case 'paid':
        return {
          bg: 'bg-emerald-500/10 border-emerald-500/30',
          text: 'text-emerald-600 dark:text-emerald-400',
          icon: CheckCircle,
          label: 'Paid'
        }
      case 'pending':
        return {
          bg: 'bg-amber-500/10 border-amber-500/30',
          text: 'text-amber-600 dark:text-amber-400',
          icon: Clock,
          label: 'Pending'
        }
      default:
        return {
          bg: 'bg-gray-500/10 border-gray-500/30',
          text: 'text-gray-600 dark:text-gray-400',
          icon: AlertCircle,
          label: status
        }
    }
  }

  const statusConfig = getStatusConfig(submission.status)
  const payoutConfig = getPayoutStatusConfig(submission.payout_status || 'pending')
  const StatusIcon = statusConfig.icon
  const PayoutIcon = payoutConfig.icon

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      whileHover={{ y: -6 }}
      className="group relative"
    >
      {/* Gradient border effect */}
      <div className={`absolute -inset-0.5 bg-gradient-to-r ${statusConfig.color} rounded-2xl opacity-0 group-hover:opacity-100 blur transition-opacity duration-500`}></div>
      
      {/* Main card */}
      <div className="relative bg-white dark:bg-zinc-900 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-200 dark:border-gray-800">
        {/* Top accent bar */}
        <div className={`h-1.5 bg-gradient-to-r ${statusConfig.color}`}></div>
        
        <div className="p-6">
          {/* Header with status badges */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1 min-w-0 pr-3">
              <motion.h3 
                className="text-xl font-bold text-zinc-900 dark:text-white mb-2 line-clamp-1 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-indigo-600 group-hover:to-purple-600 dark:group-hover:from-indigo-400 dark:group-hover:to-purple-400 transition-all duration-300"
                whileHover={{ x: 4 }}
              >
                {submission.project?.title || 'Test Project'}
              </motion.h3>
            </div>
            
            {/* Status badges */}
            <div className="flex flex-col gap-2">
              {/* Submission status */}
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 200, delay: 0.2 + (index * 0.05) }}
                className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-full ${statusConfig.bg} backdrop-blur-sm border border-white/20`}
              >
                {statusConfig.pulse && (
                  <motion.span
                    className={`absolute inset-0 rounded-full bg-gradient-to-r ${statusConfig.color} opacity-75`}
                    animate={{
                      scale: [1, 1.2, 1],
                      opacity: [0.5, 0.2, 0.5],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  />
                )}
                <StatusIcon className={`w-3.5 h-3.5 ${statusConfig.text} relative z-10`} />
                <span className={`text-xs font-semibold ${statusConfig.text} relative z-10 whitespace-nowrap`}>
                  {statusConfig.label}
                </span>
              </motion.div>

              {/* Payout status */}
              <motion.div
                initial={{ scale: 0, rotate: 180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 200, delay: 0.3 + (index * 0.05) }}
                className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-full ${payoutConfig.bg} backdrop-blur-sm border`}
              >
                <PayoutIcon className={`w-3 h-3 ${payoutConfig.text} relative z-10`} />
                <span className={`text-xs font-semibold ${payoutConfig.text} relative z-10 whitespace-nowrap`}>
                  {payoutConfig.label}
                </span>
              </motion.div>
            </div>
          </div>

          {/* Submission date */}
          <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400 mb-4">
            <Calendar className="w-3.5 h-3.5" />
            <span>Submitted {new Date(submission.created_at).toLocaleDateString('en-US', { 
              month: 'short', 
              day: 'numeric',
              year: 'numeric'
            })}</span>
          </div>

          {/* Test results preview */}
          {submission.test_results && (
            <div className="mb-5 p-4 rounded-xl bg-gradient-to-br from-zinc-50 to-gray-50 dark:from-zinc-950/30 dark:to-gray-950/30 border border-zinc-200 dark:border-zinc-800/30">
              <p className="text-sm text-zinc-700 dark:text-zinc-300 line-clamp-3 leading-relaxed">
                {submission.test_results}
              </p>
            </div>
          )}

          {/* Payout amount - large display */}
          <motion.div 
            whileHover={{ scale: 1.05 }}
            className="mb-5 px-4 py-4 rounded-xl bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30 border border-green-200 dark:border-green-800/30"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-green-500/20">
                  <DollarSign className="w-5 h-5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium mb-0.5">Payout Amount</p>
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                    ${submission.payout_amount}
                  </p>
                </div>
              </div>
              {submission.status === 'approved' && submission.payout_status === 'paid' && (
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", delay: 0.5 }}
                >
                  <Sparkles className="w-6 h-6 text-green-500" />
                </motion.div>
              )}
            </div>
          </motion.div>

          {/* Action button */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Link
              href={`/marketplace/${submission.test_id}`}
              className="group/btn flex items-center justify-center gap-2 w-full px-4 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl font-semibold shadow-md hover:shadow-xl transition-all duration-300 relative overflow-hidden"
            >
              {/* Button shimmer effect */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                initial={{ x: '-100%' }}
                whileHover={{ x: '100%' }}
                transition={{ duration: 0.6 }}
              />
              
              <Eye className="w-4 h-4 relative z-10" />
              <span className="relative z-10">View Test</span>
              <motion.div
                animate={{ x: [0, 4, 0] }}
                transition={{ 
                  duration: 1.5, 
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="relative z-10"
              >
                <ArrowRight className="w-4 h-4" />
              </motion.div>
            </Link>
          </motion.div>
        </div>

        {/* Decorative corner element */}
        <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${statusConfig.color} opacity-5 rounded-bl-full transform translate-x-16 -translate-y-16 group-hover:scale-150 transition-transform duration-700`}></div>
      </div>
    </motion.div>
  )
}

