'use client'

import { BarChart3 } from 'lucide-react'

export default function FounderAnalyticsPage() {
  return (
    <div className="w-full">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Analytics</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            View insights and performance metrics
          </p>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md border border-gray-200 dark:border-gray-800 p-12 text-center">
          <BarChart3 className="w-20 h-20 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Analytics Coming Soon
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Detailed analytics and insights will be available here
          </p>
        </div>
      </div>
    </div>
  )
}
