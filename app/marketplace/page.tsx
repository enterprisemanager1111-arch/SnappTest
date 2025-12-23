'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase/client'
import { Project } from '@/lib/types/database.types'
import { Navbar } from '@/components/Navbar'
import { TestCard } from '@/components/TestCard'
import { EmptyState } from '@/components/EmptyState'
import { LoadingCardSkeleton } from '@/components/LoadingSkeleton'
import Link from 'next/link'
import { Briefcase, Filter } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export default function Marketplace() {
  const { user, profile } = useAuth()
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'active' | 'collecting' | 'completed'>('active')

  useEffect(() => {
    fetchProjects()
  }, [filter])

  const fetchProjects = async () => {
    try {
      let query = supabase
        .from('tests')
        .select('*')
        .order('created_at', { ascending: false })

      if (filter !== 'all') {
        query = query.eq('status', filter)
      }

      const { data, error } = await query

      if (error) throw error
      setProjects(data || [])
    } catch (error) {
      console.error('Error fetching projects:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Navbar />
      <div className="w-full px-4 sm:px-6 lg:px-8 py-12 pt-24">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-8 max-w-7xl mx-auto"
      >
        <motion.h1 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-4xl font-bold bg-gradient-to-r from-zinc-900 via-indigo-900 to-purple-900 dark:from-white dark:via-indigo-200 dark:to-purple-200 bg-clip-text text-transparent mb-4"
        >
          Project Marketplace
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-lg text-zinc-600 dark:text-zinc-400"
        >
          {profile?.role === 'tester'
            ? 'Browse available projects and start testing to earn money'
            : 'Explore active testing projects'}
        </motion.p>
      </motion.div>

      {/* Filters */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="bg-white dark:bg-zinc-900 rounded-xl shadow-md p-4 mb-6 max-w-7xl mx-auto border border-gray-200 dark:border-gray-800"
      >
        <div className="flex items-center space-x-4">
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ repeat: Infinity, duration: 2, repeatDelay: 3 }}
          >
            <Filter className="w-5 h-5 text-zinc-500" />
          </motion.div>
          <div className="flex space-x-2 flex-wrap gap-2">
            {['all', 'active', 'collecting', 'completed'].map((filterOption, index) => (
              <motion.button
                key={filterOption}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: 0.4 + (index * 0.1) }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setFilter(filterOption as any)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  filter === filterOption
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                }`}
              >
                {filterOption.charAt(0).toUpperCase() + filterOption.slice(1)}
              </motion.button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Projects Grid */}
      <div className="max-w-7xl mx-auto">
      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div 
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <LoadingCardSkeleton count={6} />
          </motion.div>
        ) : projects.length === 0 ? (
          <motion.div 
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <EmptyState
              icon={Briefcase}
              title="No projects found"
              description={
                filter === 'active'
                  ? 'There are no active projects at the moment. Check back later!'
                  : `No ${filter} projects available.`
              }
              actionLabel={profile?.role === 'founder' ? 'Post Your First Project' : undefined}
              actionHref={profile?.role === 'founder' ? '/founder/dashboard' : undefined}
            />
          </motion.div>
        ) : (
          <motion.div 
            key="projects"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {projects.map((project, index) => (
              <TestCard
                key={project.id}
                test={project}
                viewUrl={`/marketplace/${project.id}`}
                index={index}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      </div>
      </div>
    </>
  )
}

