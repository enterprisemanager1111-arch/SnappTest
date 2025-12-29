'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase/client'
import { Project, TestType } from '@/lib/types/database.types'
import { Navbar } from '@/components/Navbar'
import { TestCard } from '@/components/TestCard'
import Link from 'next/link'
import {
  Search,
  SlidersHorizontal,
  Grid3X3,
  LayoutList,
  X,
  ChevronDown,
  TrendingUp,
  Clock,
  DollarSign,
  Zap,
  Target,
  FileText,
  Video,
  Microscope,
  Smartphone,
  Monitor,
  Tablet,
  Users,
  ArrowUpDown,
  RefreshCw,
  Gift,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Timer,
  Layers,
  ArrowRight
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

type SortOption = 'newest' | 'oldest' | 'price_high' | 'price_low' | 'deadline' | 'most_needed'
type ViewMode = 'grid' | 'list'

interface FilterState {
  status: string[]
  testType: string[]
  priceRange: [number, number]
  devices: string[]
  deadlineStatus: string[]
}

const defaultFilters: FilterState = {
  status: [],
  testType: [],
  priceRange: [0, 500],
  devices: [],
  deadlineStatus: []
}

export default function Marketplace() {
  const { user, profile } = useAuth()
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [viewMode, setViewMode] = useState<ViewMode>('list')
  const [sortBy, setSortBy] = useState<SortOption>('newest')
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState<FilterState>(defaultFilters)
  const [showSortDropdown, setShowSortDropdown] = useState(false)

  useEffect(() => {
    fetchProjects()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const fetchProjects = async () => {
    try {
      // Fetch all non-draft projects
      const { data, error } = await supabase
        .from('tests')
        .select('*')
        .neq('status', 'draft') // Exclude drafts
        .order('created_at', { ascending: false })

      if (error) throw error
      setProjects(data || [])
    } catch (error) {
      console.error('Error fetching projects:', error)
    } finally {
      setLoading(false)
    }
  }

  // Filter and sort projects
  const filteredProjects = useMemo(() => {
    let result = [...projects]

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      result = result.filter(p =>
        p.title.toLowerCase().includes(query) ||
        (p.description?.toLowerCase().includes(query)) ||
        (p.requirements?.toLowerCase().includes(query))
      )
    }

    // Status filter
    if (filters.status.length > 0) {
      result = result.filter(p => filters.status.includes(p.status))
    }

    // Test type filter
    if (filters.testType.length > 0) {
      result = result.filter(p => filters.testType.includes(p.test_type))
    }

    // Price range filter
    result = result.filter(p => {
      const price = p.price_per_tester || 0
      return price >= filters.priceRange[0] && price <= filters.priceRange[1]
    })

    // Device filter
    if (filters.devices.length > 0) {
      result = result.filter(p => {
        if (!p.required_devices || p.required_devices.length === 0) return true
        return p.required_devices.some(d => filters.devices.includes(d.toLowerCase()))
      })
    }

    // Deadline status filter
    if (filters.deadlineStatus.length > 0) {
      const now = new Date()
      result = result.filter(p => {
        if (!p.deadline) return filters.deadlineStatus.includes('no_deadline')
        const deadline = new Date(p.deadline)
        const daysUntil = (deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)

        if (deadline < now && filters.deadlineStatus.includes('overdue')) return true
        if (daysUntil <= 3 && daysUntil > 0 && filters.deadlineStatus.includes('urgent')) return true
        if (daysUntil > 3 && filters.deadlineStatus.includes('plenty_time')) return true
        return false
      })
    }

    // Sorting
    switch (sortBy) {
      case 'newest':
        result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        break
      case 'oldest':
        result.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
        break
      case 'price_high':
        result.sort((a, b) => (b.price_per_tester || 0) - (a.price_per_tester || 0))
        break
      case 'price_low':
        result.sort((a, b) => (a.price_per_tester || 0) - (b.price_per_tester || 0))
        break
      case 'deadline':
        result.sort((a, b) => {
          if (!a.deadline) return 1
          if (!b.deadline) return -1
          return new Date(a.deadline).getTime() - new Date(b.deadline).getTime()
        })
        break
      case 'most_needed':
        result.sort((a, b) => {
          const aSlots = (a.num_testers_needed || 0) - (a.num_testers_responded || 0)
          const bSlots = (b.num_testers_needed || 0) - (b.num_testers_responded || 0)
          return bSlots - aSlots
        })
        break
    }

    return result
  }, [projects, searchQuery, filters, sortBy])

  // Stats
  const stats = useMemo(() => {
    return {
      total: projects.length,
      active: projects.filter(p => p.status === 'active').length,
      collecting: projects.filter(p => p.status === 'collecting').length,
      totalRewards: projects.reduce((sum, p) => sum + (p.price_per_tester || 0), 0),
      avgReward: projects.length > 0
        ? Math.round(projects.reduce((sum, p) => sum + (p.price_per_tester || 0), 0) / projects.length)
        : 0,
      slotsAvailable: projects.reduce((sum, p) =>
        sum + Math.max(0, (p.num_testers_needed || 0) - (p.num_testers_responded || 0)), 0
      )
    }
  }, [projects])

  const activeFiltersCount = useMemo(() => {
    let count = 0
    if (filters.status.length > 0) count++
    if (filters.testType.length > 0) count++
    if (filters.devices.length > 0) count++
    if (filters.deadlineStatus.length > 0) count++
    if (filters.priceRange[0] > 0 || filters.priceRange[1] < 500) count++
    return count
  }, [filters])

  const clearFilters = useCallback(() => {
    setFilters(defaultFilters)
    setSearchQuery('')
  }, [])

  const toggleFilter = (category: keyof FilterState, value: string) => {
    setFilters(prev => {
      const current = prev[category] as string[]
      const updated = current.includes(value)
        ? current.filter(v => v !== value)
        : [...current, value]
      return { ...prev, [category]: updated }
    })
  }

  const sortOptions = [
    { value: 'newest', label: 'Newest First', icon: Clock },
    { value: 'oldest', label: 'Oldest First', icon: Clock },
    { value: 'price_high', label: 'Highest Pay', icon: DollarSign },
    { value: 'price_low', label: 'Lowest Pay', icon: DollarSign },
    { value: 'deadline', label: 'Deadline Soon', icon: Timer },
    { value: 'most_needed', label: 'Most Testers Needed', icon: Users }
  ]

  const statusOptions = [
    { value: 'active', label: 'Active', icon: Zap, activeClass: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-700' },
    { value: 'collecting', label: 'Collecting', icon: TrendingUp, activeClass: 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 border border-amber-300 dark:border-amber-700' },
    { value: 'completed', label: 'Completed', icon: CheckCircle2, activeClass: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 border border-indigo-300 dark:border-indigo-700' }
  ]

  const testTypeOptions = [
    { value: 'basic_survey', label: 'Survey', icon: FileText, activeClass: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border border-blue-300 dark:border-blue-700' },
    { value: 'video_insights', label: 'Video', icon: Video, activeClass: 'bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 border border-rose-300 dark:border-rose-700' },
    { value: 'deep_dive', label: 'Deep Dive', icon: Microscope, activeClass: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 border border-purple-300 dark:border-purple-700' }
  ]

  const deviceOptions = [
    { value: 'ios', label: 'iOS', icon: Smartphone },
    { value: 'android', label: 'Android', icon: Smartphone },
    { value: 'desktop', label: 'Desktop', icon: Monitor },
    { value: 'tablet', label: 'Tablet', icon: Tablet }
  ]

  const deadlineOptions = [
    { value: 'urgent', label: 'Urgent (≤3 days)', icon: AlertCircle, activeClass: 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 border border-red-300 dark:border-red-700' },
    { value: 'plenty_time', label: 'Plenty of Time', icon: Clock, activeClass: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 border border-green-300 dark:border-green-700' },
    { value: 'no_deadline', label: 'No Deadline', icon: Timer, activeClass: 'bg-gray-200 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-300 dark:border-gray-600' }
  ]

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-purple-50/40 dark:from-zinc-950 dark:via-indigo-950/20 dark:to-purple-950/20">
        {/* Ambient background effects */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-gradient-radial from-indigo-400/20 to-transparent rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-gradient-radial from-purple-400/15 to-transparent rounded-full blur-3xl" />
          <div className="absolute top-1/2 right-0 w-[400px] h-[400px] bg-gradient-radial from-pink-400/10 to-transparent rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 w-full px-4 sm:px-6 lg:px-8 py-8 pt-24">
          {/* Hero Section */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-7xl mx-auto mb-8"
          >
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-8">
              <div>
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 }}
                  className="flex items-center gap-3 mb-3"
                >
                  <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 shadow-lg shadow-indigo-500/30">
                    <Layers className="w-6 h-6 text-white" />
                  </div>
                  <motion.h1
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="text-4xl md:text-5xl font-bold  bg-gradient-to-r from-zinc-900 via-indigo-900 to-purple-900 dark:from-white dark:via-indigo-200 dark:to-purple-200 bg-clip-text text-transparent"
                  >
                    Marketplace
                  </motion.h1>
                </motion.div>

                <motion.p
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-lg text-zinc-600 dark:text-zinc-400 mt-2 max-w-xl"
                >
                  {profile?.role === 'tester'
                    ? 'Discover testing opportunities and earn rewards for your valuable feedback'
                    : 'Explore active testing projects from innovative founders'}
                </motion.p>
              </div>

              {/* Quick Stats */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="flex items-center gap-3 flex-wrap"
              >
                <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/80 dark:bg-zinc-800/80 backdrop-blur-xl border border-gray-200/60 dark:border-white/10 shadow-sm">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-green-500 flex items-center justify-center">
                    <Zap className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">Active</p>
                    <p className="text-lg font-bold text-zinc-800 dark:text-white">{stats.active}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/80 dark:bg-zinc-800/80 backdrop-blur-xl border border-gray-200/60 dark:border-white/10 shadow-sm">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
                    <Users className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">Open Slots</p>
                    <p className="text-lg font-bold text-zinc-800 dark:text-white">{stats.slotsAvailable}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/80 dark:bg-zinc-800/80 backdrop-blur-xl border border-gray-200/60 dark:border-white/10 shadow-sm">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center">
                    <Gift className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">Avg Reward</p>
                    <p className="text-lg font-bold text-zinc-800 dark:text-white">${stats.avgReward}</p>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Search and Filter Bar */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl rounded-2xl shadow-xl shadow-indigo-500/5 border border-gray-200/60 dark:border-white/10 p-4"
            >
              <div className="flex flex-col lg:flex-row gap-4">
                {/* Search Input */}
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
                  <input
                    type="text"
                    placeholder="Search tests by title, description, or requirements..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-zinc-800 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-4 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-gray-200 dark:hover:bg-zinc-700 transition-colors"
                    >
                      <X className="w-4 h-4 text-zinc-400" />
                    </button>
                  )}
                </div>

                {/* Filter Controls */}
                <div className="flex items-center gap-3">
                  {/* Filter Toggle */}
                  <button
                    onClick={() => setShowFilters(!showFilters)}
                    className={`flex items-center gap-2 px-4 py-3 rounded-xl font-medium transition-all ${showFilters || activeFiltersCount > 0
                        ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg shadow-indigo-500/30'
                        : 'bg-gray-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-gray-200 dark:hover:bg-zinc-700'
                      }`}
                  >
                    <SlidersHorizontal className="w-4 h-4" />
                    <span>Filters</span>
                    {activeFiltersCount > 0 && (
                      <span className="flex items-center justify-center w-5 h-5 text-xs font-bold rounded-full bg-white/20">
                        {activeFiltersCount}
                      </span>
                    )}
                  </button>

                  {/* Sort Dropdown */}
                  <div className="relative">
                    <button
                      onClick={() => setShowSortDropdown(!showSortDropdown)}
                      className="flex items-center gap-2 px-4 py-3 rounded-xl bg-gray-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-gray-200 dark:hover:bg-zinc-700 font-medium transition-all"
                    >
                      <ArrowUpDown className="w-4 h-4" />
                      <span className="hidden sm:inline">Sort</span>
                      <ChevronDown className={`w-4 h-4 transition-transform ${showSortDropdown ? 'rotate-180' : ''}`} />
                    </button>

                    <AnimatePresence>
                      {showSortDropdown && (
                        <motion.div
                          initial={{ opacity: 0, y: 10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 10, scale: 0.95 }}
                          className="absolute right-0 mt-2 w-56 py-2 bg-white dark:bg-zinc-800 rounded-xl shadow-xl border border-gray-200 dark:border-zinc-700 z-50"
                        >
                          {sortOptions.map(option => {
                            const Icon = option.icon
                            return (
                              <button
                                key={option.value}
                                onClick={() => {
                                  setSortBy(option.value as SortOption)
                                  setShowSortDropdown(false)
                                }}
                                className={`w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-gray-100 dark:hover:bg-zinc-700 transition-colors ${sortBy === option.value ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20' : 'text-zinc-700 dark:text-zinc-300'
                                  }`}
                              >
                                <Icon className="w-4 h-4" />
                                <span className="font-medium">{option.label}</span>
                                {sortBy === option.value && (
                                  <CheckCircle2 className="w-4 h-4 ml-auto" />
                                )}
                              </button>
                            )
                          })}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* View Mode Toggle */}
                  <div className="hidden sm:flex items-center bg-gray-100 dark:bg-zinc-800 rounded-xl p-1">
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

                  {/* Refresh */}
                  <button
                    onClick={fetchProjects}
                    className="p-3 rounded-xl bg-gray-100 dark:bg-zinc-800 text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 hover:bg-gray-200 dark:hover:bg-zinc-700 transition-all"
                  >
                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                  </button>
                </div>
              </div>

              {/* Filter Panel */}
              <AnimatePresence>
                {showFilters && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="pt-4 mt-4 border-t border-gray-200 dark:border-zinc-700">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {/* Status Filter */}
                        <div>
                          <h4 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-3 flex items-center gap-2">
                            <Zap className="w-4 h-4 text-indigo-500" />
                            Status
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {statusOptions.map(option => {
                              const Icon = option.icon
                              const isActive = filters.status.includes(option.value)
                              return (
                                <button
                                  key={option.value}
                                  onClick={() => toggleFilter('status', option.value)}
                                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${isActive
                                      ? option.activeClass
                                      : 'bg-gray-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-gray-200 dark:hover:bg-zinc-700'
                                    }`}
                                >
                                  <Icon className="w-3.5 h-3.5" />
                                  {option.label}
                                </button>
                              )
                            })}
                          </div>
                        </div>

                        {/* Test Type Filter */}
                        <div>
                          <h4 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-3 flex items-center gap-2">
                            <Target className="w-4 h-4 text-indigo-500" />
                            Test Type
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {testTypeOptions.map(option => {
                              const Icon = option.icon
                              const isActive = filters.testType.includes(option.value)
                              return (
                                <button
                                  key={option.value}
                                  onClick={() => toggleFilter('testType', option.value)}
                                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${isActive
                                      ? option.activeClass
                                      : 'bg-gray-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-gray-200 dark:hover:bg-zinc-700'
                                    }`}
                                >
                                  <Icon className="w-3.5 h-3.5" />
                                  {option.label}
                                </button>
                              )
                            })}
                          </div>
                        </div>

                        {/* Device Filter */}
                        <div>
                          <h4 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-3 flex items-center gap-2">
                            <Smartphone className="w-4 h-4 text-indigo-500" />
                            Devices
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {deviceOptions.map(option => {
                              const Icon = option.icon
                              const isActive = filters.devices.includes(option.value)
                              return (
                                <button
                                  key={option.value}
                                  onClick={() => toggleFilter('devices', option.value)}
                                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${isActive
                                      ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 border border-indigo-300 dark:border-indigo-700'
                                      : 'bg-gray-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-gray-200 dark:hover:bg-zinc-700'
                                    }`}
                                >
                                  <Icon className="w-3.5 h-3.5" />
                                  {option.label}
                                </button>
                              )
                            })}
                          </div>
                        </div>

                        {/* Deadline Filter */}
                        <div>
                          <h4 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-3 flex items-center gap-2">
                            <Timer className="w-4 h-4 text-indigo-500" />
                            Deadline
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {deadlineOptions.map(option => {
                              const Icon = option.icon
                              const isActive = filters.deadlineStatus.includes(option.value)
                              return (
                                <button
                                  key={option.value}
                                  onClick={() => toggleFilter('deadlineStatus', option.value)}
                                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${isActive
                                      ? option.activeClass
                                      : 'bg-gray-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-gray-200 dark:hover:bg-zinc-700'
                                    }`}
                                >
                                  <Icon className="w-3.5 h-3.5" />
                                  {option.label}
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      </div>

                      {/* Price Range Slider */}
                      <div className="mt-6 pt-4 border-t border-gray-100 dark:border-zinc-800">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-2">
                            <DollarSign className="w-4 h-4 text-indigo-500" />
                            Price Range
                          </h4>
                          <span className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
                            ${filters.priceRange[0]} - ${filters.priceRange[1]}+
                          </span>
                        </div>
                        <div className="flex items-center gap-4">
                          <input
                            type="range"
                            min="0"
                            max="500"
                            step="10"
                            value={filters.priceRange[0]}
                            onChange={(e) => setFilters(prev => ({
                              ...prev,
                              priceRange: [parseInt(e.target.value), prev.priceRange[1]]
                            }))}
                            className="flex-1 h-2 bg-gray-200 dark:bg-zinc-700 rounded-full appearance-none cursor-pointer accent-indigo-500"
                          />
                          <input
                            type="range"
                            min="0"
                            max="500"
                            step="10"
                            value={filters.priceRange[1]}
                            onChange={(e) => setFilters(prev => ({
                              ...prev,
                              priceRange: [prev.priceRange[0], parseInt(e.target.value)]
                            }))}
                            className="flex-1 h-2 bg-gray-200 dark:bg-zinc-700 rounded-full appearance-none cursor-pointer accent-indigo-500"
                          />
                        </div>
                      </div>

                      {/* Clear Filters */}
                      {activeFiltersCount > 0 && (
                        <div className="mt-4 flex justify-end">
                          <button
                            onClick={clearFilters}
                            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                          >
                            <XCircle className="w-4 h-4" />
                            Clear All Filters
                          </button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>

          {/* Results Header */}
          <div className="max-w-7xl mx-auto mb-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Showing <span className="font-semibold text-zinc-700 dark:text-zinc-300">{filteredProjects.length}</span> of {projects.length} tests
                {searchQuery && (
                  <span> matching "<span className="font-medium text-indigo-600 dark:text-indigo-400">{searchQuery}</span>"</span>
                )}
              </p>
            </div>
          </div>

          {/* Projects Grid */}
          <div className="max-w-7xl mx-auto">
            <AnimatePresence mode="wait">
              {loading ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className={viewMode === 'grid'
                    ? 'grid md:grid-cols-2 lg:grid-cols-3 gap-6'
                    : 'space-y-4'
                  }
                >
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="bg-white/80 dark:bg-zinc-900/80 rounded-3xl p-6 animate-pulse">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-16 h-6 bg-gray-200 dark:bg-zinc-700 rounded-lg" />
                        <div className="w-20 h-6 bg-gray-200 dark:bg-zinc-700 rounded-lg" />
                      </div>
                      <div className="w-full h-6 bg-gray-200 dark:bg-zinc-700 rounded-lg mb-3" />
                      <div className="w-3/4 h-4 bg-gray-200 dark:bg-zinc-700 rounded-lg mb-4" />
                      <div className="h-16 bg-gray-100 dark:bg-zinc-800 rounded-xl mb-4" />
                      <div className="flex gap-3">
                        <div className="flex-1 h-20 bg-gray-100 dark:bg-zinc-800 rounded-xl" />
                        <div className="flex-1 h-20 bg-gray-100 dark:bg-zinc-800 rounded-xl" />
                      </div>
                    </div>
                  ))}
                </motion.div>
              ) : filteredProjects.length === 0 ? (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="flex flex-col items-center justify-center py-20"
                >
                  <div className="relative mb-6">
                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full blur-2xl opacity-20" />
                    <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900/50 dark:to-purple-900/50 flex items-center justify-center">
                      <Search className="w-10 h-10 text-indigo-500" />
                    </div>
                  </div>
                  <h3 className="text-2xl font-bold text-zinc-800 dark:text-white mb-2">No Tests Found</h3>
                  <p className="text-zinc-500 dark:text-zinc-400 text-center max-w-md mb-6">
                    {searchQuery
                      ? `No tests match your search for "${searchQuery}". Try adjusting your filters or search terms.`
                      : activeFiltersCount > 0
                        ? 'No tests match your current filters. Try removing some filters.'
                        : 'There are no active tests at the moment. Check back later!'}
                  </p>
                  {(searchQuery || activeFiltersCount > 0) && (
                    <button
                      onClick={clearFilters}
                      className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-xl font-semibold shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:shadow-purple-500/30 transition-all"
                    >
                      <RefreshCw className="w-4 h-4" />
                      Clear Filters
                    </button>
                  )}
                </motion.div>
              ) : viewMode === 'grid' ? (
                <motion.div
                  key="grid"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
                >
                  {filteredProjects.map((project, index) => (
                    <TestCard
                      key={project.id}
                      test={project}
                      viewUrl={`/marketplace/${project.id}`}
                      index={index}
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
                  {filteredProjects.map((project, index) => (
                    <ListViewCard key={project.id} project={project} index={index} />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Click outside to close dropdowns */}
      {showSortDropdown && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowSortDropdown(false)}
        />
      )}
    </>
  )
}

// List View Card Component - Upwork Style
function ListViewCard({ project, index }: { project: Project; index: number }) {
  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'active':
        return {
          icon: Zap,
          label: 'Active',
          iconBg: 'bg-gradient-to-br from-emerald-400 to-emerald-600',
          badgeClass: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400',
          progressColor: 'bg-emerald-500'
        }
      case 'collecting':
        return {
          icon: TrendingUp,
          label: 'Collecting',
          iconBg: 'bg-gradient-to-br from-amber-400 to-amber-600',
          badgeClass: 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400',
          progressColor: 'bg-amber-500'
        }
      case 'completed':
        return {
          icon: CheckCircle2,
          label: 'Completed',
          iconBg: 'bg-gradient-to-br from-indigo-400 to-indigo-600',
          badgeClass: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400',
          progressColor: 'bg-indigo-500'
        }
      default:
        return {
          icon: Clock,
          label: status,
          iconBg: 'bg-gradient-to-br from-zinc-400 to-zinc-600',
          badgeClass: 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400',
          progressColor: 'bg-zinc-500'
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

  const statusConfig = getStatusConfig(project.status)
  const testTypeConfig = getTestTypeConfig(project.test_type)
  const StatusIcon = statusConfig.icon
  const TestTypeIcon = testTypeConfig.icon

  const testersResponded = project.num_testers_responded || 0
  const testersNeeded = project.num_testers_needed || 1
  const progressPercent = Math.min((testersResponded / testersNeeded) * 100, 100)
  const deadlineDate = project.deadline ? new Date(project.deadline) : null
  const caseId = `TC-${project.id.slice(0, 6).toUpperCase()}`
  
  // Calculate time posted
  const timePosted = () => {
    const now = new Date()
    const created = new Date(project.created_at)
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
      <Link href={`/marketplace/${project.id}`}>
        <div className="relative bg-white dark:bg-[#1e293b] rounded-lg p-6 border border-gray-200 dark:border-zinc-800 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-lg transition-all duration-200">
          {/* Top section */}
          <div className="flex items-start justify-between gap-4 mb-3">
            <div className="flex-1 min-w-0">
              {/* Title */}
              <h3 className="text-xl font-semibold text-zinc-900 dark:text-white mb-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-1">
                {project.title}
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
                  Posted {timePosted()}
                </span>
              </div>
            </div>
          </div>

          {/* Description */}
          <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2 mb-4 leading-relaxed">
            {project.description || 'No description provided'}
          </p>

          {/* Requirements/Tags */}
          {project.required_devices && project.required_devices.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {project.required_devices.slice(0, 5).map((device, i) => (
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
            {/* Reward */}
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Reward:</span>
              <span className="text-base font-bold text-emerald-600 dark:text-emerald-400">
                ${project.price_per_tester || project.total_price}
              </span>
            </div>

            {/* Separator */}
            <div className="w-px h-4 bg-gray-200 dark:bg-zinc-700" />

            {/* Experience level (placeholder - you can add this field to your schema) */}
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-zinc-400" />
              <span className="text-sm text-zinc-600 dark:text-zinc-400">
                {project.test_type === 'deep_dive' ? 'Expert' : project.test_type === 'video_insights' ? 'Intermediate' : 'Entry Level'}
              </span>
            </div>

            {/* Separator */}
            <div className="w-px h-4 bg-gray-200 dark:bg-zinc-700" />

            {/* Time commitment */}
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-zinc-400" />
              <span className="text-sm text-zinc-600 dark:text-zinc-400">
                {project.test_type === 'deep_dive' ? 'Less than 1 hour' : project.test_type === 'video_insights' ? 'Less than 30 minutes' : 'Less than 15 minutes'}
              </span>
            </div>

            {/* Progress - on the right */}
            <div className="ml-auto flex items-center gap-2">
              <Users className="w-4 h-4 text-zinc-400" />
              <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                {testersResponded}/{testersNeeded} testers
              </span>
            </div>
          </div>

          {/* Deadline badge if urgent */}
          {deadlineDate && (deadlineDate.getTime() - Date.now()) < 3 * 24 * 60 * 60 * 1000 && deadlineDate > new Date() && (
            <div className="absolute top-4 right-4">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400">
                <AlertCircle className="w-3.5 h-3.5" />
                Urgent - {deadlineDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </span>
            </div>
          )}
        </div>
      </Link>
    </motion.div>
  )
}
