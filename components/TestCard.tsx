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

interface TestCardProps {
  test: Project
  viewUrl: string
  index?: number
  showFounder?: boolean
}

export function TestCard({ test, viewUrl, index = 0, showFounder = false }: TestCardProps) {
  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'active':
        return {
          color: 'from-emerald-400 via-green-500 to-teal-500',
          glow: 'shadow-emerald-500/25',
          bg: 'bg-gradient-to-r from-emerald-500/15 to-teal-500/15',
          text: 'text-emerald-600 dark:text-emerald-400',
          border: 'border-emerald-500/30',
          icon: Zap,
          label: 'Active',
          pulse: true,
          progressColor: 'bg-emerald-500'
        }
      case 'draft':
        return {
          color: 'from-slate-400 via-zinc-500 to-gray-500',
          glow: 'shadow-slate-500/20',
          bg: 'bg-gradient-to-r from-slate-500/10 to-zinc-500/10',
          text: 'text-slate-600 dark:text-slate-400',
          border: 'border-slate-400/30',
          icon: Clock,
          label: 'Draft',
          pulse: false,
          progressColor: 'bg-slate-400'
        }
      case 'collecting':
        return {
          color: 'from-amber-400 via-orange-500 to-rose-500',
          glow: 'shadow-orange-500/25',
          bg: 'bg-gradient-to-r from-amber-500/15 to-orange-500/15',
          text: 'text-amber-600 dark:text-amber-400',
          border: 'border-amber-500/30',
          icon: TrendingUp,
          label: 'Collecting',
          pulse: true,
          progressColor: 'bg-amber-500'
        }
      case 'completed':
        return {
          color: 'from-blue-400 via-indigo-500 to-purple-500',
          glow: 'shadow-indigo-500/25',
          bg: 'bg-gradient-to-r from-blue-500/15 to-indigo-500/15',
          text: 'text-indigo-600 dark:text-indigo-400',
          border: 'border-indigo-500/30',
          icon: Sparkles,
          label: 'Completed',
          pulse: false,
          progressColor: 'bg-indigo-500'
        }
      default:
        return {
          color: 'from-zinc-400 via-slate-500 to-gray-500',
          glow: 'shadow-zinc-500/20',
          bg: 'bg-gradient-to-r from-zinc-500/10 to-slate-500/10',
          text: 'text-zinc-600 dark:text-zinc-400',
          border: 'border-zinc-400/30',
          icon: Clock,
          label: status,
          pulse: false,
          progressColor: 'bg-zinc-400'
        }
    }
  }

  const getTestTypeConfig = (testType: TestType) => {
    switch (testType) {
      case 'basic_survey':
        return {
          icon: FileText,
          label: 'Survey',
          color: 'text-blue-500',
          bg: 'bg-blue-500/10',
          border: 'border-blue-500/20'
        }
      case 'video_insights':
        return {
          icon: Video,
          label: 'Video',
          color: 'text-rose-500',
          bg: 'bg-rose-500/10',
          border: 'border-rose-500/20'
        }
      case 'deep_dive':
        return {
          icon: Microscope,
          label: 'Deep Dive',
          color: 'text-purple-500',
          bg: 'bg-purple-500/10',
          border: 'border-purple-500/20'
        }
      default:
        return {
          icon: FileText,
          label: 'Test',
          color: 'text-gray-500',
          bg: 'bg-gray-500/10',
          border: 'border-gray-500/20'
        }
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
        className={`absolute -inset-[1px] bg-gradient-to-r ${statusConfig.color} rounded-[26px] opacity-0 group-hover:opacity-40 blur-md transition-all duration-500`}
        initial={false}
      />
      <motion.div 
        className={`absolute -inset-[1px] bg-gradient-to-r ${statusConfig.color} rounded-[26px] opacity-0 group-hover:opacity-30 transition-all duration-500`}
        initial={false}
      />
      
      {/* Main card */}
      <div className={`relative bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xl rounded-3xl overflow-hidden border border-gray-200/80 dark:border-white/10 shadow-lg ${statusConfig.glow} group-hover:shadow-xl transition-all duration-500`}>
        
        {/* Test Case Header - feels like a case file */}
        <div className="relative px-5 pt-4 pb-3 border-b border-gray-100 dark:border-white/5 bg-gradient-to-r from-gray-50/80 to-transparent dark:from-zinc-800/50 dark:to-transparent">
          <div className="flex items-center justify-between gap-3">
            {/* Left: Case ID + Type */}
            <div className="flex items-center gap-3">
              {/* Test Case ID Badge */}
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 border border-zinc-200/60 dark:border-zinc-700/60">
                <ClipboardCheck className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
                <span className="text-xs font-mono font-semibold text-zinc-600 dark:text-zinc-300">{caseId}</span>
              </div>
              
              {/* Test Type Badge */}
              <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg ${testTypeConfig.bg} border ${testTypeConfig.border}`}>
                <TestTypeIcon className={`w-3.5 h-3.5 ${testTypeConfig.color}`} />
                <span className={`text-xs font-semibold ${testTypeConfig.color}`}>{testTypeConfig.label}</span>
              </div>
            </div>
            
            {/* Right: Status Badge */}
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 15, delay: 0.2 }}
              className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-full ${statusConfig.bg} backdrop-blur-md border ${statusConfig.border}`}
            >
              {statusConfig.pulse && (
                <motion.span
                  className={`absolute left-2.5 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full ${statusConfig.progressColor}`}
                  animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                />
              )}
              <StatusIcon className={`w-3.5 h-3.5 ${statusConfig.text} ${statusConfig.pulse ? 'ml-2' : ''}`} />
              <span className={`text-xs font-semibold ${statusConfig.text}`}>{statusConfig.label}</span>
            </motion.div>
          </div>
        </div>
        
        {/* Subtle grid pattern */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAwIDEwIEwgNDAgMTAgTSAxMCAwIEwgMTAgNDAgTSAwIDIwIEwgNDAgMjAgTSAyMCAwIEwgMjAgNDAgTSAwIDMwIEwgNDAgMzAgTSAzMCAwIEwgMzAgNDAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzg4OCIgc3Ryb2tlLXdpZHRoPSIwLjUiIG9wYWNpdHk9IjAuMDUiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-50 dark:opacity-30 pointer-events-none" />

        <div className="relative p-5">
          {/* Title with icon */}
          <div className="flex items-start gap-3 mb-3">
            <div className={`flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br ${statusConfig.color} shadow-lg`}>
              <Target className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-bold text-zinc-800 dark:text-white truncate leading-tight">
                {test.title}
              </h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 line-clamp-2 mt-1 leading-relaxed">
                {test.description || 'No description provided'}
              </p>
            </div>
          </div>

          {/* Progress Section */}
          <div className="mb-4 p-3 rounded-xl bg-gray-50/80 dark:bg-zinc-800/50 border border-gray-100 dark:border-white/5">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-zinc-500" />
                <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Tester Progress</span>
              </div>
              <span className="text-sm font-bold text-zinc-800 dark:text-zinc-200">
                {testersResponded} / {testersNeeded}
              </span>
            </div>
            {/* Progress Bar */}
            <div className="relative h-2.5 bg-gray-200 dark:bg-zinc-700 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
                className={`absolute inset-y-0 left-0 ${statusConfig.progressColor} rounded-full`}
              />
              {/* Animated shimmer on progress */}
              {progressPercent > 0 && progressPercent < 100 && (
                <motion.div
                  className="absolute inset-y-0 w-8 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                  animate={{ x: ['-100%', '400%'] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                />
              )}
            </div>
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
                      <Circle className="w-3.5 h-3.5 text-gray-300 dark:text-zinc-600" />
                    )}
                  </motion.div>
                )
              })}
              {testersNeeded > 10 && (
                <span className="text-xs text-zinc-400 ml-1">+{testersNeeded - 10} more</span>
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
              className={`relative overflow-hidden rounded-xl p-3 border ${
                isOverdue 
                  ? 'bg-gradient-to-br from-red-50 to-rose-50 dark:from-red-950/40 dark:to-rose-950/40 border-red-200/60 dark:border-red-700/30'
                  : isDeadlineClose
                    ? 'bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/40 dark:to-orange-950/40 border-amber-200/60 dark:border-amber-700/30'
                    : 'bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/40 dark:to-indigo-950/40 border-blue-200/60 dark:border-blue-700/30'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div className={`flex items-center justify-center w-9 h-9 rounded-lg shadow-md ${
                  isOverdue 
                    ? 'bg-gradient-to-br from-red-500 to-rose-600 shadow-red-500/20'
                    : isDeadlineClose
                      ? 'bg-gradient-to-br from-amber-500 to-orange-600 shadow-amber-500/20'
                      : 'bg-gradient-to-br from-blue-500 to-indigo-600 shadow-blue-500/20'
                }`}>
                  {isOverdue ? (
                    <AlertCircle className="w-4 h-4 text-white" />
                  ) : (
                    <Timer className="w-4 h-4 text-white" />
                  )}
                </div>
                <div>
                  <p className={`text-[10px] uppercase tracking-wider font-semibold ${
                    isOverdue 
                      ? 'text-red-600/70 dark:text-red-400/70'
                      : isDeadlineClose
                        ? 'text-amber-600/70 dark:text-amber-400/70'
                        : 'text-blue-600/70 dark:text-blue-400/70'
                  }`}>
                    {isOverdue ? 'Overdue' : 'Deadline'}
                  </p>
                  <p className={`text-sm font-bold ${
                    isOverdue 
                      ? 'text-red-600 dark:text-red-400'
                      : isDeadlineClose
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-blue-600 dark:text-blue-400'
                  }`}>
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
                  <div 
                    key={i}
                    className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 border border-zinc-200/60 dark:border-zinc-700/60"
                  >
                    <DeviceIcon className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
                    <span className="text-xs text-zinc-600 dark:text-zinc-400 capitalize">{device}</span>
                  </div>
                )
              })}
              {test.requirements && (
                <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-violet-100 dark:bg-violet-900/30 border border-violet-200/60 dark:border-violet-700/30">
                  <ClipboardCheck className="w-3.5 h-3.5 text-violet-500" />
                  <span className="text-xs text-violet-600 dark:text-violet-400">Has requirements</span>
                </div>
              )}
            </div>
          )}

          {/* Footer row with date and CTA */}
          <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-white/5">
            {/* Date */}
            <div className="flex items-center gap-2 text-xs text-zinc-400 dark:text-zinc-500">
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
              <Link
                href={viewUrl}
                className="group/btn relative inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white rounded-xl font-semibold text-sm shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:shadow-purple-500/40 transition-all duration-300 overflow-hidden"
              >
                {/* Animated shimmer */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-12"
                  initial={{ x: '-200%' }}
                  whileHover={{ x: '200%' }}
                  transition={{ duration: 0.8, ease: "easeInOut" }}
                />
                
                <Eye className="w-4 h-4 relative z-10" />
                <span className="relative z-10">View</span>
                <motion.div
                  className="relative z-10"
                  whileHover={{ x: 3 }}
                  transition={{ type: "spring", stiffness: 400 }}
                >
                  <ArrowRight className="w-4 h-4" />
                </motion.div>
              </Link>
            </motion.div>
          </div>
        </div>

        {/* Corner accent */}
        <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-bl ${statusConfig.color} opacity-[0.08] rounded-bl-[60px] pointer-events-none`} />
      </div>
    </motion.div>
  )
}
