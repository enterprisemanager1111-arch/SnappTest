'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { 
  DollarSign, 
  Calendar, 
  Eye, 
  Clock, 
  TrendingUp, 
  Users,
  Sparkles,
  ArrowRight,
  Activity
} from 'lucide-react'
import { Project } from '@/lib/types/database.types'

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
          color: 'from-emerald-500 to-green-500',
          bg: 'bg-emerald-500/10',
          text: 'text-emerald-600 dark:text-emerald-400',
          icon: Activity,
          label: 'Active',
          pulse: true
        }
      case 'draft':
        return {
          color: 'from-gray-500 to-slate-500',
          bg: 'bg-gray-500/10',
          text: 'text-gray-600 dark:text-gray-400',
          icon: Clock,
          label: 'Draft',
          pulse: false
        }
      case 'collecting':
        return {
          color: 'from-amber-500 to-orange-500',
          bg: 'bg-amber-500/10',
          text: 'text-amber-600 dark:text-amber-400',
          icon: TrendingUp,
          label: 'Collecting',
          pulse: true
        }
      case 'completed':
        return {
          color: 'from-blue-500 to-indigo-500',
          bg: 'bg-blue-500/10',
          text: 'text-blue-600 dark:text-blue-400',
          icon: Sparkles,
          label: 'Completed',
          pulse: false
        }
      default:
        return {
          color: 'from-zinc-500 to-gray-500',
          bg: 'bg-zinc-500/10',
          text: 'text-zinc-600 dark:text-zinc-400',
          icon: Clock,
          label: status,
          pulse: false
        }
    }
  }

  const statusConfig = getStatusConfig(test.status)
  const StatusIcon = statusConfig.icon

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      whileHover={{ y: -8 }}
      className="group relative"
    >
      {/* Gradient border effect */}
      <div className={`absolute -inset-0.5 bg-gradient-to-r ${statusConfig.color} rounded-2xl opacity-0 group-hover:opacity-100 blur transition-opacity duration-500`}></div>
      
      {/* Main card */}
      <div className="relative bg-white dark:bg-zinc-900 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-200 dark:border-gray-800">
        {/* Top accent bar */}
        <div className={`h-1.5 bg-gradient-to-r ${statusConfig.color}`}></div>
        
        <div className="p-6">
          {/* Header with status */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <motion.h3 
                className="text-xl font-bold text-zinc-900 dark:text-white mb-2 line-clamp-2 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-indigo-600 group-hover:to-purple-600 dark:group-hover:from-indigo-400 dark:group-hover:to-purple-400 transition-all duration-300"
                whileHover={{ x: 4 }}
              >
                {test.title}
              </motion.h3>
            </div>
            
            {/* Animated status badge */}
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 200, delay: 0.2 + (index * 0.05) }}
              className={`relative ml-3 flex items-center gap-1.5 px-3 py-1.5 rounded-full ${statusConfig.bg} backdrop-blur-sm border border-white/20`}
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
              <span className={`text-xs font-semibold ${statusConfig.text} relative z-10`}>
                {statusConfig.label}
              </span>
            </motion.div>
          </div>

          {/* Description */}
          <p className="text-zinc-600 dark:text-zinc-400 mb-5 line-clamp-2 leading-relaxed text-sm">
            {test.description}
          </p>

          {/* Stats grid */}
          <div className="grid grid-cols-2 gap-3 mb-5">
            {/* Price */}
            <motion.div 
              whileHover={{ scale: 1.05, x: 4 }}
              className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30 border border-green-200 dark:border-green-800/30"
            >
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-green-500/20">
                <DollarSign className="w-4 h-4 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">Reward</p>
                <p className="text-sm font-bold text-green-600 dark:text-green-400">
                  ${test.price_per_tester || test.total_price}
                </p>
              </div>
            </motion.div>

            {/* Test type or testers needed */}
            <motion.div 
              whileHover={{ scale: 1.05, x: 4 }}
              className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/30 dark:to-purple-950/30 border border-indigo-200 dark:border-indigo-800/30"
            >
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-500/20">
                {test.num_testers_needed ? (
                  <Users className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                ) : (
                  <Activity className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                )}
              </div>
              <div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                  {test.num_testers_needed ? 'Testers' : 'Type'}
                </p>
                <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400 truncate">
                  {test.num_testers_needed || test.test_type || 'General'}
                </p>
              </div>
            </motion.div>
          </div>

          {/* Date */}
          <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400 mb-5">
            <Calendar className="w-3.5 h-3.5" />
            <span>Created {new Date(test.created_at).toLocaleDateString('en-US', { 
              month: 'short', 
              day: 'numeric',
              year: 'numeric'
            })}</span>
          </div>

          {/* Action button */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Link
              href={viewUrl}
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
              <span className="relative z-10">View Details</span>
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
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 rounded-bl-full transform translate-x-16 -translate-y-16 group-hover:scale-150 transition-transform duration-700"></div>
      </div>
    </motion.div>
  )
}

