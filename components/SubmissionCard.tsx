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
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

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
          variant: 'active' as const,
          icon: CheckCircle,
          label: 'Approved',
          pulse: false
        }
      case 'completed':
        return {
          color: 'from-green-500 to-teal-500',
          variant: 'active' as const,
          icon: Sparkles,
          label: 'Completed',
          pulse: false
        }
      case 'rejected':
        return {
          color: 'from-red-500 to-rose-500',
          variant: 'destructive' as const,
          icon: XCircle,
          label: 'Rejected',
          pulse: false
        }
      case 'submitted':
        return {
          color: 'from-blue-500 to-indigo-500',
          variant: 'completed' as const,
          icon: TrendingUp,
          label: 'Under Review',
          pulse: true
        }
      case 'revision_requested':
        return {
          color: 'from-orange-500 to-amber-500',
          variant: 'collecting' as const,
          icon: AlertCircle,
          label: 'Revision Requested',
          pulse: true
        }
      case 'in_progress':
        return {
          color: 'from-amber-500 to-orange-500',
          variant: 'collecting' as const,
          icon: Clock,
          label: 'In Progress',
          pulse: true
        }
      default:
        return {
          color: 'from-zinc-500 to-gray-500',
          variant: 'secondary' as const,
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
          variant: 'active' as const,
          icon: CheckCircle,
          label: 'Paid'
        }
      case 'pending':
        return {
          variant: 'collecting' as const,
          icon: Clock,
          label: 'Pending'
        }
      default:
        return {
          variant: 'secondary' as const,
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
      <div className={cn(
        "absolute -inset-0.5 rounded-2xl opacity-0 group-hover:opacity-100 blur transition-opacity duration-500 bg-gradient-to-r",
        statusConfig.color
      )} />
      
      <Card variant="glass" padding="none" className="relative rounded-2xl overflow-hidden group-hover:shadow-2xl transition-all duration-300">
        {/* Top accent bar */}
        <div className={cn("h-1.5 bg-gradient-to-r", statusConfig.color)} />
        
        <CardContent className="p-6">
          {/* Header with status badges */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1 min-w-0 pr-3">
              <motion.h3 
                className="text-xl font-bold text-foreground mb-2 line-clamp-1 group-hover:gradient-text transition-all duration-300"
                whileHover={{ x: 4 }}
              >
                {submission.project?.title || 'Test Project'}
              </motion.h3>
            </div>
            
            {/* Status badges */}
            <div className="flex flex-col gap-2">
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 200, delay: 0.2 + (index * 0.05) }}
              >
                <Badge variant={statusConfig.variant} className="gap-1.5">
                  {statusConfig.pulse && (
                    <motion.span
                      className="w-1.5 h-1.5 rounded-full bg-current"
                      animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    />
                  )}
                  <StatusIcon className="w-3.5 h-3.5" />
                  {statusConfig.label}
                </Badge>
              </motion.div>

              <motion.div
                initial={{ scale: 0, rotate: 180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 200, delay: 0.3 + (index * 0.05) }}
              >
                <Badge variant={payoutConfig.variant} className="gap-1.5">
                  <PayoutIcon className="w-3 h-3" />
                  {payoutConfig.label}
                </Badge>
              </motion.div>
            </div>
          </div>

          {/* Submission date */}
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
            <Calendar className="w-3.5 h-3.5" />
            <span>Submitted {new Date(submission.created_at).toLocaleDateString('en-US', { 
              month: 'short', 
              day: 'numeric',
              year: 'numeric'
            })}</span>
          </div>

          {/* Test results preview */}
          {submission.test_results && (
            <div className="mb-5 p-4 rounded-xl bg-muted/50 border border-border">
              <p className="text-sm text-foreground/80 line-clamp-3 leading-relaxed">
                {submission.test_results}
              </p>
            </div>
          )}

          {/* Payout amount - large display */}
          <motion.div 
            whileHover={{ scale: 1.02 }}
            className="mb-5 px-4 py-4 rounded-xl bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-950/30 dark:to-green-950/30 border border-emerald-200/60 dark:border-emerald-700/30"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-emerald-500/20">
                  <DollarSign className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-medium mb-0.5">Payout Amount</p>
                  <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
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
                  <Sparkles className="w-6 h-6 text-emerald-500" />
                </motion.div>
              )}
            </div>
          </motion.div>

          {/* Action button */}
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button variant="gradient" size="lg" className="w-full" asChild>
              <Link href={`/tester/tests/${submission.test_id}`}>
                <Eye className="w-4 h-4" />
                View Details
                <motion.div
                  animate={{ x: [0, 4, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                >
                  <ArrowRight className="w-4 h-4" />
                </motion.div>
              </Link>
            </Button>
          </motion.div>
        </CardContent>

        {/* Decorative corner element */}
        <div className={cn(
          "absolute top-0 right-0 w-32 h-32 opacity-5 rounded-bl-full transform translate-x-16 -translate-y-16 group-hover:scale-150 transition-transform duration-700 bg-gradient-to-br",
          statusConfig.color
        )} />
      </Card>
    </motion.div>
  )
}
