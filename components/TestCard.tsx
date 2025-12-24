'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { 
  Calendar, 
  Eye, 
  Clock, 
  TrendingUp, 
  Users,
  Sparkles,
  ArrowRight,
  Zap,
  Target,
  Gift,
  ClipboardCheck,
  FileText,
  Video,
  Microscope,
  Smartphone,
  Monitor,
  Tablet,
  Timer,
  CheckCircle2,
  Circle,
  AlertCircle
} from 'lucide-react'
import { Project, TestType } from '@/lib/types/database.types'
import { Card, CardContent, CardHeader, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'

interface TestCardProps {
  test: Project
  viewUrl: string
  index?: number
  showFounder?: boolean
}

export function TestCard({ test, viewUrl, index = 0 }: TestCardProps) {
  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'active':
        return {
          color: 'from-emerald-400 via-green-500 to-teal-500',
          glow: 'shadow-emerald-500/25',
          variant: 'active' as const,
          icon: Zap,
          label: 'Active',
          pulse: true,
          progressVariant: 'success' as const
        }
      case 'draft':
        return {
          color: 'from-slate-400 via-zinc-500 to-gray-500',
          glow: 'shadow-slate-500/20',
          variant: 'draft' as const,
          icon: Clock,
          label: 'Draft',
          pulse: false,
          progressVariant: 'default' as const
        }
      case 'collecting':
        return {
          color: 'from-amber-400 via-orange-500 to-rose-500',
          glow: 'shadow-orange-500/25',
          variant: 'collecting' as const,
          icon: TrendingUp,
          label: 'Collecting',
          pulse: true,
          progressVariant: 'warning' as const
        }
      case 'completed':
        return {
          color: 'from-blue-400 via-indigo-500 to-purple-500',
          glow: 'shadow-indigo-500/25',
          variant: 'completed' as const,
          icon: Sparkles,
          label: 'Completed',
          pulse: false,
          progressVariant: 'gradient' as const
        }
      default:
        return {
          color: 'from-zinc-400 via-slate-500 to-gray-500',
          glow: 'shadow-zinc-500/20',
          variant: 'secondary' as const,
          icon: Clock,
          label: status,
          pulse: false,
          progressVariant: 'default' as const
        }
    }
  }

  const getTestTypeConfig = (testType: TestType) => {
    switch (testType) {
      case 'basic_survey':
        return { icon: FileText, label: 'Survey', variant: 'survey' as const }
      case 'video_insights':
        return { icon: Video, label: 'Video', variant: 'video' as const }
      case 'deep_dive':
        return { icon: Microscope, label: 'Deep Dive', variant: 'deepdive' as const }
      default:
        return { icon: FileText, label: 'Test', variant: 'secondary' as const }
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

  const statusConfig = getStatusConfig(test.status)
  const testTypeConfig = getTestTypeConfig(test.test_type)
  const StatusIcon = statusConfig.icon
  const TestTypeIcon = testTypeConfig.icon
  
  // Calculate progress
  const testersResponded = test.num_testers_responded || 0
  const testersNeeded = test.num_testers_needed || 1
  const progressPercent = Math.min((testersResponded / testersNeeded) * 100, 100)
  
  // Generate a test case ID from the test id
  const caseId = `TC-${test.id.slice(0, 6).toUpperCase()}`
  
  // Check if deadline is approaching (within 3 days)
  const deadlineDate = test.deadline ? new Date(test.deadline) : null
  const isDeadlineClose = deadlineDate && (deadlineDate.getTime() - Date.now()) < 3 * 24 * 60 * 60 * 1000 && deadlineDate > new Date()
  const isOverdue = deadlineDate && deadlineDate < new Date()

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ 
        duration: 0.6, 
        delay: index * 0.08,
        ease: [0.21, 1.11, 0.81, 0.99]
      }}
      whileHover={{ y: -4, scale: 1.01 }}
      className="group relative"
    >
      {/* Animated gradient glow on hover */}
      <motion.div 
        className={cn(
          "absolute -inset-[1px] bg-gradient-to-r rounded-[26px] opacity-0 group-hover:opacity-40 blur-md transition-all duration-500",
          statusConfig.color
        )}
        initial={false}
      />
      <motion.div 
        className={cn(
          "absolute -inset-[1px] bg-gradient-to-r rounded-[26px] opacity-0 group-hover:opacity-30 transition-all duration-500",
          statusConfig.color
        )}
        initial={false}
      />
      
      {/* Main card */}
      <Card 
        variant="glass" 
        padding="none"
        className={cn(
          "rounded-3xl overflow-hidden",
          statusConfig.glow,
          "group-hover:shadow-xl transition-all duration-500"
        )}
      >
        {/* Test Case Header */}
        <CardHeader className="px-5 pt-4 pb-3 border-b border-border bg-gradient-to-r from-muted/80 to-transparent">
          <div className="flex items-center justify-between gap-3">
            {/* Left: Case ID + Type */}
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="font-mono gap-1.5">
                <ClipboardCheck className="w-3.5 h-3.5" />
                {caseId}
              </Badge>
              
              <Badge variant={testTypeConfig.variant}>
                <TestTypeIcon className="w-3.5 h-3.5 mr-1" />
                {testTypeConfig.label}
              </Badge>
            </div>
            
            {/* Right: Status Badge */}
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 15, delay: 0.2 }}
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
          </div>
        </CardHeader>
        
        {/* Subtle grid pattern */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAwIDEwIEwgNDAgMTAgTSAxMCAwIEwgMTAgNDAgTSAwIDIwIEwgNDAgMjAgTSAyMCAwIEwgMjAgNDAgTSAwIDMwIEwgNDAgMzAgTSAzMCAwIEwgMzAgNDAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzg4OCIgc3Ryb2tlLXdpZHRoPSIwLjUiIG9wYWNpdHk9IjAuMDUiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-50 dark:opacity-30 pointer-events-none" />

        <CardContent className="p-5">
          {/* Title with icon */}
          <div className="flex items-start gap-3 mb-3">
            <div className={cn(
              "flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br shadow-lg",
              statusConfig.color
            )}>
              <Target className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-bold text-foreground truncate leading-tight">
                {test.title}
              </h3>
              <p className="text-sm text-muted-foreground line-clamp-2 mt-1 leading-relaxed">
                {test.description || 'No description provided'}
              </p>
            </div>
          </div>

          {/* Progress Section */}
          <div className="mb-4 p-3 rounded-xl bg-muted/50 border border-border">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm font-medium text-foreground">Tester Progress</span>
              </div>
              <span className="text-sm font-bold text-foreground">
                {testersResponded} / {testersNeeded}
              </span>
            </div>
            
            <Progress value={progressPercent} variant={statusConfig.progressVariant} className="mb-2" />
            
            {/* Completion indicators */}
            <div className="flex items-center gap-1.5 mt-2">
              {Array.from({ length: Math.min(testersNeeded, 10) }).map((_, i) => {
                const isComplete = i < testersResponded
                return (
                  <motion.div
                    key={i}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.4 + i * 0.05 }}
                  >
                    {isComplete ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Circle className="w-3.5 h-3.5 text-muted-foreground/40" />
                    )}
                  </motion.div>
                )
              })}
              {testersNeeded > 10 && (
                <span className="text-xs text-muted-foreground ml-1">+{testersNeeded - 10} more</span>
              )}
            </div>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            {/* Reward Card */}
            <motion.div 
              whileHover={{ scale: 1.02 }}
              className="relative overflow-hidden rounded-xl bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-950/40 dark:to-green-950/40 p-3 border border-emerald-200/60 dark:border-emerald-700/30"
            >
              <div className="flex items-center gap-2.5">
                <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-gradient-to-br from-emerald-500 to-green-600 shadow-md shadow-emerald-500/20">
                  <Gift className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-emerald-600/70 dark:text-emerald-400/70 font-semibold">Reward</p>
                  <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                    ${test.price_per_tester || test.total_price}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Deadline/Time Card */}
            <motion.div 
              whileHover={{ scale: 1.02 }}
              className={cn(
                "relative overflow-hidden rounded-xl p-3 border",
                isOverdue 
                  ? 'bg-gradient-to-br from-red-50 to-rose-50 dark:from-red-950/40 dark:to-rose-950/40 border-red-200/60 dark:border-red-700/30'
                  : isDeadlineClose
                    ? 'bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/40 dark:to-orange-950/40 border-amber-200/60 dark:border-amber-700/30'
                    : 'bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/40 dark:to-indigo-950/40 border-blue-200/60 dark:border-blue-700/30'
              )}
            >
              <div className="flex items-center gap-2.5">
                <div className={cn(
                  "flex items-center justify-center w-9 h-9 rounded-lg shadow-md",
                  isOverdue 
                    ? 'bg-gradient-to-br from-red-500 to-rose-600 shadow-red-500/20'
                    : isDeadlineClose
                      ? 'bg-gradient-to-br from-amber-500 to-orange-600 shadow-amber-500/20'
                      : 'bg-gradient-to-br from-blue-500 to-indigo-600 shadow-blue-500/20'
                )}>
                  {isOverdue ? (
                    <AlertCircle className="w-4 h-4 text-white" />
                  ) : (
                    <Timer className="w-4 h-4 text-white" />
                  )}
                </div>
                <div>
                  <p className={cn(
                    "text-[10px] uppercase tracking-wider font-semibold",
                    isOverdue 
                      ? 'text-red-600/70 dark:text-red-400/70'
                      : isDeadlineClose
                        ? 'text-amber-600/70 dark:text-amber-400/70'
                        : 'text-blue-600/70 dark:text-blue-400/70'
                  )}>
                    {isOverdue ? 'Overdue' : 'Deadline'}
                  </p>
                  <p className={cn(
                    "text-sm font-bold",
                    isOverdue 
                      ? 'text-red-600 dark:text-red-400'
                      : isDeadlineClose
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-blue-600 dark:text-blue-400'
                  )}>
                    {deadlineDate 
                      ? deadlineDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                      : 'No deadline'
                    }
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Requirements/Devices Row */}
          {(test.required_devices?.length > 0 || test.requirements) && (
            <div className="flex items-center gap-2 mb-4 flex-wrap">
              {test.required_devices?.slice(0, 3).map((device, i) => {
                const DeviceIcon = getDeviceIcon(device)
                return (
                  <Badge key={i} variant="outline" className="gap-1.5 capitalize">
                    <DeviceIcon className="w-3.5 h-3.5" />
                    {device}
                  </Badge>
                )
              })}
              {test.requirements && (
                <Badge variant="deepdive" className="gap-1.5">
                  <ClipboardCheck className="w-3.5 h-3.5" />
                  Has requirements
                </Badge>
              )}
            </div>
          )}
        </CardContent>

        {/* Footer */}
        <CardFooter className="px-5 py-3 border-t border-border flex items-center justify-between">
          {/* Date */}
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Calendar className="w-3.5 h-3.5" />
            <span>{new Date(test.created_at).toLocaleDateString('en-US', { 
              month: 'short', 
              day: 'numeric',
              year: 'numeric'
            })}</span>
          </div>

          {/* CTA Button */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button variant="gradient" size="sm" asChild className="rounded-xl">
              <Link href={viewUrl} className="gap-2">
                <Eye className="w-4 h-4" />
                View
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </motion.div>
        </CardFooter>

        {/* Corner accent */}
        <div className={cn(
          "group-hover:scale-150 transition-all duration-500 scale-100 absolute top-0 right-0 w-20 h-20 bg-gradient-to-bl opacity-[0.08] rounded-bl-[60px] pointer-events-none",
          statusConfig.color
        )} />
      </Card>
    </motion.div>
  )
}
