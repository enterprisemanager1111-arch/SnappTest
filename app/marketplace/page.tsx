'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase/client'
import { Project } from '@/lib/types/database.types'
import { Navbar } from '@/components/Navbar'
import Link from 'next/link'
import { Briefcase, DollarSign, Calendar, Filter } from 'lucide-react'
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
      case 'draft':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      case 'collecting':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
      case 'completed':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
      case 'cancelled':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
      default:
        return 'bg-zinc-100 text-zinc-800 dark:bg-zinc-900 dark:text-zinc-200'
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
            className="text-center py-12"
          >
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
              className="inline-block rounded-full h-12 w-12 border-4 border-t-indigo-600 border-r-purple-600 border-b-blue-600 border-l-transparent"
            />
            <p className="mt-4 text-zinc-600 dark:text-zinc-400">Loading projects...</p>
          </motion.div>
        ) : projects.length === 0 ? (
          <motion.div 
            key="empty"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="text-center py-12 bg-white dark:bg-zinc-900 rounded-xl shadow-md border border-gray-200 dark:border-gray-800"
          >
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 2 }}
            >
              <Briefcase className="w-16 h-16 text-zinc-400 mx-auto mb-4" />
            </motion.div>
            <h3 className="text-xl font-semibold text-zinc-900 dark:text-white mb-2">
              No projects found
            </h3>
            <p className="text-zinc-600 dark:text-zinc-400">
              {filter === 'active'
                ? 'There are no active projects at the moment. Check back later!'
                : `No ${filter} projects available.`}
            </p>
            {profile?.role === 'founder' && (
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Link
                  href="/founder/dashboard"
                  className="inline-block mt-4 px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 shadow-md hover:shadow-lg transition-all"
                >
                  Post Your First Project
                </Link>
              </motion.div>
            )}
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
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ y: -8, boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.15)' }}
                className="bg-white dark:bg-zinc-900 rounded-xl shadow-md hover:shadow-xl transition-all overflow-hidden border border-gray-200 dark:border-gray-800 group"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="text-xl font-semibold text-zinc-900 dark:text-white line-clamp-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {project.title}
                    </h3>
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
                      className={`ml-2 px-2 py-1 text-xs font-semibold rounded-full whitespace-nowrap ${getStatusColor(
                        project.status
                      )}`}
                    >
                      {project.status}
                    </motion.span>
                  </div>
                  <p className="text-zinc-600 dark:text-zinc-400 mb-4 line-clamp-3">
                    {project.description}
                  </p>
                  <div className="space-y-2 mb-4">
                    <motion.div 
                      whileHover={{ x: 5 }}
                      className="flex items-center text-sm text-zinc-600 dark:text-zinc-400"
                    >
                      <DollarSign className="w-4 h-4 mr-2 text-green-600" />
                      <span className="font-semibold text-green-600 dark:text-green-400">
                        ${project.price_per_tester} per tester
                      </span>
                    </motion.div>
                    <div className="flex items-center text-sm text-zinc-600 dark:text-zinc-400">
                      <Calendar className="w-4 h-4 mr-2" />
                      {new Date(project.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Link
                      href={`/marketplace/${project.id}`}
                      className="block w-full text-center px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all shadow-md hover:shadow-lg"
                    >
                      View Details
                    </Link>
                  </motion.div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      </div>
      </div>
    </>
  )
}

