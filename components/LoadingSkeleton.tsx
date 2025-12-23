'use client'

import { motion } from 'framer-motion'

interface LoadingCardSkeletonProps {
  count?: number
}

export function LoadingCardSkeleton({ count = 3 }: LoadingCardSkeletonProps) {
  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: index * 0.1 }}
          className="relative bg-white dark:bg-zinc-900 rounded-2xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-800"
        >
          {/* Top accent bar */}
          <div className="h-1.5 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600"></div>
          
          <div className="p-6">
            {/* Header skeleton */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <motion.div
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className="h-6 bg-gray-200 dark:bg-gray-800 rounded-lg mb-2 w-3/4"
                />
              </div>
              <motion.div
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }}
                className="ml-3 h-8 w-20 bg-gray-200 dark:bg-gray-800 rounded-full"
              />
            </div>

            {/* Description skeleton */}
            <div className="space-y-2 mb-5">
              <motion.div
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
                className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-full"
              />
              <motion.div
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: 0.4 }}
                className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-5/6"
              />
            </div>

            {/* Stats grid skeleton */}
            <div className="grid grid-cols-2 gap-3 mb-5">
              <motion.div
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: 0.5 }}
                className="h-20 bg-gray-200 dark:bg-gray-800 rounded-xl"
              />
              <motion.div
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: 0.6 }}
                className="h-20 bg-gray-200 dark:bg-gray-800 rounded-xl"
              />
            </div>

            {/* Date skeleton */}
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.7 }}
              className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-32 mb-5"
            />

            {/* Button skeleton */}
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.8 }}
              className="h-12 bg-gradient-to-r from-gray-300 to-gray-400 dark:from-gray-700 dark:to-gray-600 rounded-xl"
            />
          </div>
        </motion.div>
      ))}
    </div>
  )
}

export function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center py-12">
      <motion.div 
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
        className="rounded-full h-12 w-12 border-4 border-t-indigo-600 border-r-purple-600 border-b-blue-600 border-l-transparent"
      />
    </div>
  )
}

