'use client'

import Link from 'next/link'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { ArrowRight, CheckCircle, Zap, Shield, BarChart3, Users, Clock, Target, MessageSquare, TrendingUp, Sparkles, Award, Star, DollarSign, Brain, Rocket, Globe, Lock, Check, X, ChevronDown, Quote, PlayCircle, FileText, Video, Monitor, Smartphone, Palette, Code, TrendingDown, AlertCircle, Calendar, Inbox, Layers, PieChart } from 'lucide-react'
import { motion, useScroll, useSpring } from 'framer-motion'
import { useState } from 'react'

// Note: For page-specific metadata in client components, you would need to:
// 1. Convert to server component, or
// 2. Use next/head in a layout wrapper
// Currently using root layout metadata with template

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5
    }
  }
}

// Animated Counter Component
function AnimatedCounter({ value, suffix = '', prefix = '', delay = 0 }: { value: number; suffix?: string; prefix?: string; delay?: number }) {
  const [count, setCount] = useState(0)
  const [hasAnimated, setHasAnimated] = useState(false)

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.5 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay }}
      onViewportEnter={() => {
        if (!hasAnimated && value > 0) {
          setHasAnimated(true)
          let start = 0
          const duration = 2000
          const increment = value / (duration / 16)
          
          const timer = setInterval(() => {
            start += increment
            if (start >= value) {
              setCount(value)
              clearInterval(timer)
            } else {
              setCount(Math.floor(start))
            }
          }, 16)
          
          return () => clearInterval(timer)
        }
      }}
    >
      {prefix}{count > 0 ? count.toLocaleString() : value}{suffix}
    </motion.div>
  )
}

// FAQ Item Component
function FAQItem({ faq, index }: { faq: { question: string; answer: string }; index: number }) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-sm hover:shadow-lg transition-shadow"
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-6 text-left flex items-center justify-between gap-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
      >
        <span className="text-lg font-semibold text-gray-900 dark:text-white">
          {faq.question}
        </span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.3 }}
        >
          <ChevronDown className="w-5 h-5 text-gray-600 dark:text-gray-400 flex-shrink-0" />
        </motion.div>
      </button>
      <motion.div
        initial={false}
        animate={{
          height: isOpen ? 'auto' : 0,
          opacity: isOpen ? 1 : 0
        }}
        transition={{ duration: 0.3 }}
        className="overflow-hidden"
      >
        <div className="p-6 pt-0 text-gray-600 dark:text-gray-400 leading-relaxed">
          {faq.answer}
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function ForClients() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  })

  const [selectedTestType, setSelectedTestType] = useState<'quick' | 'video' | 'deep'>('quick')

  return (
    <>
      {/* Scroll Progress Indicator */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-gradient-primary z-50 origin-left"
        style={{ scaleX }}
      />

      <Navbar />
      <div className="min-h-screen pt-16 md:pt-18">
        {/* Hero Section */}
        <section className="relative pt-20 pb-32 overflow-hidden">
          {/* Animated gradient orbs */}
          <motion.div 
            className="absolute top-1/4 -left-20 w-96 h-96 bg-gradient-to-r from-blue-500/20 to-indigo-500/20 dark:from-blue-500/10 dark:to-indigo-500/10 rounded-full filter blur-3xl"
            animate={{ 
              scale: [1, 1.2, 1],
              x: [0, 50, 0],
              y: [0, -30, 0]
            }}
            transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div 
            className="absolute top-1/3 -right-20 w-96 h-96 bg-gradient-to-l from-violet-500/20 to-purple-500/20 dark:from-violet-500/10 dark:to-purple-500/10 rounded-full filter blur-3xl"
            animate={{ 
              scale: [1.2, 1, 1.2],
              x: [0, -50, 0],
              y: [0, 50, 0]
            }}
            transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
          />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial="hidden"
              animate="visible"
              variants={containerVariants}
              className="text-center max-w-4xl mx-auto relative z-10"
            >
              {/* Badge */}
              <motion.div variants={itemVariants} className="flex justify-center mb-6">
                <motion.div 
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/50 shadow-lg"
                  whileHover={{ scale: 1.05 }}
                  animate={{ 
                    boxShadow: [
                      "0 0 0 0 rgba(99, 102, 241, 0.4)",
                      "0 0 0 8px rgba(99, 102, 241, 0)",
                      "0 0 0 0 rgba(99, 102, 241, 0)"
                    ]
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <motion.div
                    animate={{ rotate: [0, 360] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                  >
                    <Target className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  </motion.div>
                  <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                    For Founders & Product Teams
                  </span>
                </motion.div>
              </motion.div>

              {/* Heading */}
              <motion.h1
                variants={itemVariants}
                className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6"
              >
                <motion.span 
                  className="block bg-gradient-to-r from-gray-900 via-indigo-900 to-gray-900 dark:from-white dark:via-indigo-200 dark:to-white bg-clip-text text-transparent"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                >
                  Real User Feedback
                </motion.span>
                <motion.span 
                  className="block gradient-text"
                  initial={{ opacity: 0, y: 20, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.6, delay: 0.4 }}
                >
                  in Under 20 Minutes
                </motion.span>
              </motion.h1>

              {/* Description */}
              <motion.p
                variants={itemVariants}
                className="text-xl md:text-2xl text-gray-600 dark:text-gray-400 mb-10 max-w-3xl mx-auto leading-relaxed"
              >
                Replace slow, expensive user testing tools with <strong className="text-gray-900 dark:text-white">10× faster, 10× cheaper</strong> real-time feedback from vetted testers.
              </motion.p>

              {/* CTA Button */}
              <motion.div
                variants={itemVariants}
                className="flex flex-col sm:flex-row justify-center gap-4 mb-12"
              >
                <motion.div 
                  whileHover={{ scale: 1.05, y: -2 }} 
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 400, damping: 17 }}
                >
                  <Link
                    href="/auth/signup?role=founder"
                    className="group relative inline-flex items-center gap-2 px-8 py-4 text-lg font-semibold text-white bg-gradient-primary rounded-xl shadow-lg hover:shadow-2xl transition-all overflow-hidden"
                  >
                    <motion.div 
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                      initial={{ x: '-100%' }}
                      whileHover={{ x: '100%' }}
                      transition={{ duration: 0.6 }}
                    />
                    <span className="relative z-10">Start Testing for Free</span>
                    <ArrowRight className="relative z-10 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </motion.div>
                <motion.div 
                  whileHover={{ scale: 1.05, y: -2 }} 
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 400, damping: 17 }}
                >
                  <a
                    href="#how-it-works"
                    className="group inline-flex items-center gap-2 px-8 py-4 text-lg font-semibold text-gray-900 dark:text-white bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl hover:border-indigo-600 dark:hover:border-indigo-500 hover:shadow-lg transition-all"
                  >
                    See How It Works
                    <PlayCircle className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  </a>
                </motion.div>
              </motion.div>

              {/* Social Proof */}
              <motion.div
                variants={itemVariants}
                className="flex flex-col sm:flex-row items-center justify-center gap-6 text-sm text-gray-600 dark:text-gray-400"
              >
                <motion.div className="flex items-center gap-1" whileHover={{ scale: 1.05 }}>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <motion.div
                      key={i}
                      initial={{ scale: 0, rotate: -180 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ delay: 0.8 + i * 0.1, type: "spring" }}
                    >
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    </motion.div>
                  ))}
                  <span className="ml-2 font-medium">
                    <span className="text-gray-900 dark:text-white font-semibold">4.9/5</span> from 500+ founders
                  </span>
                </motion.div>
                <div className="h-4 w-px bg-gray-300 dark:bg-gray-700 hidden sm:block" />
                <span className="font-medium">
                  <span className="text-gray-900 dark:text-white font-semibold">10,000+</span> tests completed
                </span>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Problem Statement Section */}
        <section className="py-24 bg-gradient-to-b from-red-50/50 to-white dark:from-red-950/10 dark:to-gray-950 relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <motion.div
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-100 dark:bg-red-900/30 border border-red-200 dark:border-red-800/50 mb-6"
                whileHover={{ scale: 1.05 }}
              >
                <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400" />
                <span className="text-sm font-semibold text-red-600 dark:text-red-400">
                  The Problem
                </span>
              </motion.div>
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6">
                Traditional User Testing is <span className="text-red-600 dark:text-red-400">Broken</span>
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
                Most founders struggle with slow, expensive feedback that arrives too late to guide rapid iteration
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                {
                  icon: TrendingDown,
                  title: 'Too Slow',
                  problem: 'Traditional tools take 2-4 weeks',
                  impact: 'Miss critical launch windows',
                  color: 'from-red-500 to-orange-500'
                },
                {
                  icon: DollarSign,
                  title: 'Too Expensive',
                  problem: 'Enterprise contracts cost $30k+',
                  impact: 'Inaccessible for early-stage startups',
                  color: 'from-orange-500 to-yellow-500'
                },
                {
                  icon: Calendar,
                  title: 'Scheduling Nightmare',
                  problem: 'Hours coordinating calendars',
                  impact: 'Delayed feedback, no-shows',
                  color: 'from-yellow-500 to-red-500'
                },
                {
                  icon: Users,
                  title: 'Limited Access',
                  problem: 'Small respondent panels',
                  impact: 'Hard to find your target audience',
                  color: 'from-purple-500 to-pink-500'
                },
                {
                  icon: FileText,
                  title: 'Manual Analysis',
                  problem: 'Hours reviewing recordings',
                  impact: 'Slow to extract insights',
                  color: 'from-pink-500 to-red-500'
                },
                {
                  icon: Target,
                  title: 'Expertise Required',
                  problem: 'Need UX research knowledge',
                  impact: 'Complex test setup',
                  color: 'from-blue-500 to-purple-500'
                }
              ].map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20, scale: 0.9 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  whileHover={{ y: -5, scale: 1.02 }}
                  className="group bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-sm hover:shadow-xl border border-gray-200 dark:border-gray-800 transition-all"
                >
                  <div className={`w-12 h-12 bg-gradient-to-br ${item.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <item.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-red-600 dark:text-red-400 font-semibold mb-2">
                    {item.problem}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {item.impact}
                  </p>
                </motion.div>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.6 }}
              className="mt-12 text-center"
            >
              <div className="inline-flex items-center gap-3 px-6 py-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 rounded-xl border border-blue-200 dark:border-blue-800/50">
                <Zap className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                <span className="text-lg font-bold text-gray-900 dark:text-white">
                  SnapTest solves all of these problems
                </span>
                <ArrowRight className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              </div>
            </motion.div>
          </div>
        </section>

        {/* Test Types Section */}
        <section className="py-24 bg-white dark:bg-gray-950">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
                Choose Your <span className="gradient-text">Test Type</span>
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                From quick validation to deep user insights, we've got you covered
              </p>
            </motion.div>

            {/* Test Type Selector */}
            <div className="flex flex-wrap justify-center gap-4 mb-12">
              {[
                { id: 'quick' as const, label: 'Basic Survey', icon: FileText },
                { id: 'video' as const, label: 'Video Insights', icon: Video },
                { id: 'deep' as const, label: 'Deep Dive', icon: Sparkles }
              ].map((type) => (
                <motion.button
                  key={type.id}
                  onClick={() => setSelectedTestType(type.id)}
                  className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${
                    selectedTestType === type.id
                      ? 'bg-gradient-primary text-white shadow-lg scale-105'
                      : 'bg-gray-100 dark:bg-gray-900 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-800'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <type.icon className="w-5 h-5" />
                  {type.label}
                </motion.button>
              ))}
            </div>

            {/* Test Type Details */}
            <motion.div
              key={selectedTestType}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="max-w-5xl mx-auto"
            >
              <div className="grid md:grid-cols-2 gap-8">
                {/* Left: Details */}
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-900 dark:to-indigo-950/30 p-8 rounded-2xl border border-indigo-200 dark:border-indigo-800/50">
                  {selectedTestType === 'quick' && (
                    <>
                      <div className="flex items-center gap-4 mb-6">
                        <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                          <FileText className="w-8 h-8 text-white" />
                        </div>
                        <div>
                          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Basic Survey</h3>
                          <p className="text-indigo-600 dark:text-indigo-400 font-semibold">$49 / 10 testers</p>
                        </div>
                      </div>
                      <p className="text-gray-700 dark:text-gray-300 mb-6 leading-relaxed">
                        Simple questionnaire format perfect for quick validation. Get 10 quality text responses in 48 hours.
                      </p>
                      <div className="space-y-4">
                        <div>
                          <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                            <Clock className="w-5 h-5 text-indigo-600" />
                            Duration
                          </h4>
                          <p className="text-gray-600 dark:text-gray-400 ml-7">5-7 minutes per tester</p>
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                            <FileText className="w-5 h-5 text-indigo-600" />
                            Response Type
                          </h4>
                          <p className="text-gray-600 dark:text-gray-400 ml-7">Text-based responses (up to 10 questions)</p>
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                            <Target className="w-5 h-5 text-indigo-600" />
                            Best For
                          </h4>
                          <ul className="text-gray-600 dark:text-gray-400 ml-7 space-y-1">
                            <li>• Quick concept validation</li>
                            <li>• Design preference testing</li>
                            <li>• First impressions</li>
                            <li>• Basic user feedback</li>
                          </ul>
                        </div>
                      </div>
                    </>
                  )}
                  {selectedTestType === 'video' && (
                    <>
                      <div className="flex items-center gap-4 mb-6">
                        <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-xl flex items-center justify-center">
                          <Video className="w-8 h-8 text-white" />
                        </div>
                        <div>
                          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Video Insights</h3>
                          <p className="text-indigo-600 dark:text-indigo-400 font-semibold">$149 / 10 testers</p>
                        </div>
                      </div>
                      <p className="text-gray-700 dark:text-gray-300 mb-6 leading-relaxed">
                        Watch real users navigate your product with screen recordings and audio. Get AI-powered insights identifying friction points and patterns.
                      </p>
                      <div className="space-y-4">
                        <div>
                          <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                            <Clock className="w-5 h-5 text-indigo-600" />
                            Duration
                          </h4>
                          <p className="text-gray-600 dark:text-gray-400 ml-7">10-15 minutes per tester</p>
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                            <Video className="w-5 h-5 text-indigo-600" />
                            Response Type
                          </h4>
                          <p className="text-gray-600 dark:text-gray-400 ml-7">Screen recording + audio narration + AI analysis</p>
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                            <Target className="w-5 h-5 text-indigo-600" />
                            Best For
                          </h4>
                          <ul className="text-gray-600 dark:text-gray-400 ml-7 space-y-1">
                            <li>• Usability testing</li>
                            <li>• User flow analysis</li>
                            <li>• UX friction detection</li>
                            <li>• Sentiment analysis</li>
                          </ul>
                        </div>
                      </div>
                    </>
                  )}
                  {selectedTestType === 'deep' && (
                    <>
                      <div className="flex items-center gap-4 mb-6">
                        <div className="w-16 h-16 bg-gradient-to-br from-pink-500 to-orange-500 rounded-xl flex items-center justify-center">
                          <Sparkles className="w-8 h-8 text-white" />
                        </div>
                        <div>
                          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Deep Dive</h3>
                          <p className="text-indigo-600 dark:text-indigo-400 font-semibold">$299 / 20 testers</p>
                        </div>
                      </div>
                      <p className="text-gray-700 dark:text-gray-300 mb-6 leading-relaxed">
                        Premium comprehensive testing with 20 expert testers. Get advanced analytics, heatmaps, demographic filtering, and priority support.
                      </p>
                      <div className="space-y-4">
                        <div>
                          <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                            <Clock className="w-5 h-5 text-indigo-600" />
                            Duration
                          </h4>
                          <p className="text-gray-600 dark:text-gray-400 ml-7">Express 12-hour delivery</p>
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                            <Sparkles className="w-5 h-5 text-indigo-600" />
                            Response Type
                          </h4>
                          <p className="text-gray-600 dark:text-gray-400 ml-7">Everything in Video Insights + advanced analytics</p>
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                            <Target className="w-5 h-5 text-indigo-600" />
                            Best For
                          </h4>
                          <ul className="text-gray-600 dark:text-gray-400 ml-7 space-y-1">
                            <li>• Comprehensive product testing</li>
                            <li>• Advanced analytics & heatmaps</li>
                            <li>• Demographic targeting</li>
                            <li>• Expert tester pool (4.5+ rating)</li>
                          </ul>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Right: What's Included */}
                <div className="bg-white dark:bg-gray-900 p-8 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-lg">
                  <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                    <CheckCircle className="w-6 h-6 text-green-500" />
                    What's Included
                  </h4>
                  <ul className="space-y-4">
                    {[
                      { icon: Brain, text: 'AI-powered summary & insights', highlight: true },
                      { icon: Users, text: 'Quality-vetted testers only' },
                      { icon: Target, text: 'Demographic targeting options' },
                      { icon: BarChart3, text: 'Real-time response dashboard' },
                      { icon: FileText, text: 'Exportable results (PDF/CSV)' },
                      { icon: Shield, text: 'Quality guarantee' },
                      { icon: Clock, text: selectedTestType === 'deep' ? 'Scheduled or on-demand' : 'Results in < 20 minutes' },
                      { icon: Lock, text: 'Secure & confidential' }
                    ].map((item, i) => (
                      <motion.li
                        key={i}
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.05 }}
                        className={`flex items-start gap-3 ${item.highlight ? 'text-indigo-600 dark:text-indigo-400 font-semibold' : 'text-gray-700 dark:text-gray-300'}`}
                      >
                        <div className={`flex-shrink-0 w-5 h-5 rounded-full ${item.highlight ? 'bg-indigo-100 dark:bg-indigo-900/30' : 'bg-gray-100 dark:bg-gray-800'} flex items-center justify-center mt-0.5`}>
                          <item.icon className={`w-3 h-3 ${item.highlight ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-600 dark:text-gray-400'}`} />
                        </div>
                        <span>{item.text}</span>
                      </motion.li>
                    ))}
                  </ul>
                </div>
              </div>

              <motion.div
                className="mt-8 text-center"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <Link
                  href="/auth/signup?role=founder"
                  className="inline-flex items-center gap-2 px-8 py-4 text-lg font-semibold text-white bg-gradient-primary hover:bg-gradient-primary-hover rounded-xl shadow-lg hover:shadow-xl transition-all"
                >
                  Start with {selectedTestType === 'quick' ? 'Basic Survey' : selectedTestType === 'video' ? 'Video Insights' : 'Deep Dive'}
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-24 bg-gray-50 dark:bg-gray-900/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
                Simple <span className="gradient-text">3-Step Process</span>
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400">
                From prototype to actionable insights in minutes
              </p>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-8 relative">
              {/* Connection Lines */}
              <div className="hidden md:block absolute top-24 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-indigo-200 dark:via-indigo-800 to-transparent" />

              {[
                {
                  step: '1',
                  icon: Target,
                  title: 'Create Your Test',
                  description: 'Share your prototype link, add 3-5 questions, and choose your test type. Takes less than 5 minutes.',
                  details: [
                    'Support for Figma, Webflow, Bubble, any URL',
                    'Upload screenshots or live websites',
                    'Choose demographics & test type',
                    'Set budget and timeline'
                  ],
                  color: 'from-blue-500 to-cyan-500'
                },
                {
                  step: '2',
                  icon: Users,
                  title: 'Get Real Responses',
                  description: 'Our community of vetted testers starts immediately. Watch responses arrive in real-time on your dashboard.',
                  details: [
                    '5+ responses in under 20 minutes',
                    'Quality-scored testers only',
                    'Automatic spam & fraud detection',
                    'Real-time notifications'
                  ],
                  color: 'from-violet-500 to-purple-500'
                },
                {
                  step: '3',
                  icon: Brain,
                  title: 'Review AI Insights',
                  description: 'Get instant AI summaries highlighting key patterns, friction points, and prioritized recommendations.',
                  details: [
                    'Key findings auto-extracted',
                    'Common patterns identified',
                    'Sentiment analysis included',
                    'Export & share results'
                  ],
                  color: 'from-pink-500 to-orange-500'
                }
              ].map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.2 }}
                  whileHover={{ y: -8, scale: 1.02 }}
                  className="relative bg-white dark:bg-gray-900 p-8 rounded-2xl shadow-lg hover:shadow-2xl border border-gray-200 dark:border-gray-800 transition-all"
                >
                  {/* Step number badge */}
                  <motion.div
                    className="absolute -top-6 left-1/2 transform -translate-x-1/2 w-12 h-12 rounded-full bg-gradient-primary flex items-center justify-center text-white font-bold text-xl shadow-lg z-10"
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.2 + 0.3, type: "spring" }}
                  >
                    {item.step}
                  </motion.div>

                  <div className={`w-16 h-16 mx-auto mb-6 mt-4 rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center shadow-lg`}>
                    <item.icon className="w-8 h-8 text-white" />
                  </div>

                  <h3 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white text-center">
                    {item.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6 text-center">
                    {item.description}
                  </p>
                  <ul className="space-y-3">
                    {item.details.map((detail, i) => (
                      <motion.li
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.2 + i * 0.1 }}
                        className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400"
                      >
                        <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                        <span>{detail}</span>
                      </motion.li>
                    ))}
                  </ul>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Marketplace Matching Engine Section */}
        <section className="py-24 relative overflow-hidden">
          {/* Animated background */}
          <motion.div 
            className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 dark:from-indigo-950/20 dark:via-purple-950/20 dark:to-pink-950/20"
            animate={{
              backgroundPosition: ['0% 0%', '100% 100%', '0% 0%'],
            }}
            transition={{ duration: 20, repeat: Infinity }}
            style={{ backgroundSize: '200% 200%' }}
          />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <motion.div
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-100 dark:bg-indigo-900/30 border border-indigo-200 dark:border-indigo-800/50 mb-6"
                whileHover={{ scale: 1.05 }}
                animate={{ 
                  boxShadow: [
                    "0 0 0 0 rgba(99, 102, 241, 0.4)",
                    "0 0 0 10px rgba(99, 102, 241, 0)",
                    "0 0 0 0 rgba(99, 102, 241, 0)"
                  ]
                }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                  Intelligent Matching
                </span>
              </motion.div>
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6">
                Powered by <span className="gradient-text">Smart Marketplace Technology</span>
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
                Our two-sided marketplace instantly connects you with the perfect testers using AI-driven matching, automated distribution, and real-time quality control
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
              {[
                {
                  icon: Target,
                  title: 'Smart Tester Matching',
                  description: 'Our algorithm instantly matches your test with the most relevant testers based on demographics, behavior, and quality scores',
                  features: ['Age, location, profession', 'Device & OS matching', 'Quality score filtering', 'Behavioral targeting'],
                  color: 'from-blue-500 to-cyan-500',
                  stat: '< 2 min matching time'
                },
                {
                  icon: Shield,
                  title: 'Automated Quality Control',
                  description: 'Multi-layer fraud detection and quality assurance ensures every response meets our high standards',
                  features: ['AI spam detection', 'Device fingerprinting', 'IP validation', 'Response depth analysis'],
                  color: 'from-violet-500 to-purple-500',
                  stat: '85%+ completion rate'
                },
                {
                  icon: Zap,
                  title: 'Real-Time Distribution',
                  description: 'Tests are distributed instantly to qualified testers with smart load balancing and priority queuing',
                  features: ['Instant notifications', 'Priority routing', 'Load balancing', 'Time zone optimization'],
                  color: 'from-orange-500 to-pink-500',
                  stat: '< 20 min results'
                }
              ].map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20, scale: 0.9 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.15 }}
                  whileHover={{ y: -8, scale: 1.02 }}
                  className="bg-white dark:bg-gray-900 p-8 rounded-2xl shadow-lg hover:shadow-2xl border border-gray-200 dark:border-gray-800 transition-all group"
                >
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform`}>
                    <feature.icon className="w-8 h-8 text-white" />
                  </div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                      {feature.title}
                    </h3>
                  </div>
                  <motion.div 
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-bold mb-4"
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <TrendingUp className="w-3 h-3" />
                    {feature.stat}
                  </motion.div>
                  <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
                    {feature.description}
                  </p>
                  <div className="space-y-2">
                    {feature.features.map((item, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.15 + i * 0.05 }}
                        className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400"
                      >
                        <CheckCircle className="w-4 h-4 text-indigo-600 dark:text-indigo-400 flex-shrink-0" />
                        <span>{item}</span>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Marketplace Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 p-8 md:p-12 rounded-3xl text-white shadow-2xl"
            >
              <div className="text-center mb-8">
                <h3 className="text-3xl font-bold mb-3">
                  The Power of Our Marketplace
                </h3>
                <p className="text-indigo-100 max-w-2xl mx-auto">
                  Liquidity increases value over time. More testers = faster results. More tests = better earnings.
                </p>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                {[
                  { value: '1,000+', label: 'Vetted Testers', icon: Users },
                  { value: '85%', label: 'Completion Rate', icon: CheckCircle },
                  { value: '40%', label: 'Repeat Rate', icon: TrendingUp },
                  { value: '< 5min', label: 'Avg Response Time', icon: Clock }
                ].map((stat, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0.5 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.5 + i * 0.1, type: "spring" }}
                    className="text-center"
                  >
                    <motion.div
                      className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm mb-4"
                      whileHover={{ scale: 1.1, rotate: 360 }}
                      transition={{ duration: 0.5 }}
                    >
                      <stat.icon className="w-8 h-8" />
                    </motion.div>
                    <div className="text-3xl md:text-4xl font-bold mb-2">
                      {stat.value}
                    </div>
                    <div className="text-indigo-100 text-sm">
                      {stat.label}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Supported Input Types Section */}
        <section className="py-24 bg-white dark:bg-gray-950">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6">
                Test <span className="gradient-text">Anything, Anywhere</span>
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
                We support every major design tool, prototyping platform, and website. If it has a URL or an image, we can test it.
              </p>
            </motion.div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 mb-12">
              {[
                { name: 'Figma Designs', icon: Palette, description: 'Interactive prototypes' },
                { name: 'Webflow Sites', icon: Code, description: 'Live websites' },
                { name: 'Bubble Apps', icon: Layers, description: 'No-code apps' },
                { name: 'Live Websites', icon: Globe, description: 'Any URL' },
                { name: 'Screenshots', icon: FileText, description: 'Static designs' },
                { name: 'Mobile Apps', icon: Smartphone, description: 'iOS & Android' },
                { name: 'InVision', icon: Monitor, description: 'Click-through prototypes' },
                { name: 'PDF Mockups', icon: FileText, description: 'Document flows' },
                { name: 'User Flows', icon: Layers, description: 'Journey maps' },
                { name: 'Landing Pages', icon: Globe, description: 'Marketing sites' }
              ].map((input, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                  whileHover={{ y: -5, scale: 1.05 }}
                  className="group bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-6 rounded-2xl border border-gray-200 dark:border-gray-700 hover:border-indigo-500 dark:hover:border-indigo-500 transition-all cursor-pointer"
                >
                  <motion.div
                    className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center mb-3 group-hover:shadow-lg transition-shadow"
                    whileHover={{ rotate: [0, -10, 10, 0] }}
                    transition={{ duration: 0.5 }}
                  >
                    <input.icon className="w-6 h-6 text-white" />
                  </motion.div>
                  <h3 className="font-bold text-gray-900 dark:text-white mb-1 text-sm">
                    {input.name}
                  </h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    {input.description}
                  </p>
                </motion.div>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-900 dark:to-indigo-950/30 p-8 rounded-2xl border border-blue-200 dark:border-indigo-800/50 text-center"
            >
              <Rocket className="w-12 h-12 text-indigo-600 dark:text-indigo-400 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
                Don't See Your Tool? We Support It.
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-2xl mx-auto">
                Any prototype with a shareable link works with SnapTest. From custom-coded prototypes to design tools we haven't listed—if users can interact with it, we can test it.
              </p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-6 py-3 bg-gradient-primary text-white font-semibold rounded-xl hover:shadow-lg transition-all"
              >
                Ask About Your Tool
              </motion.button>
            </motion.div>
          </div>
        </section>

        {/* AI-Powered Insights Deep Dive */}
        <section className="py-24 bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 dark:from-gray-950 dark:via-purple-950/10 dark:to-orange-950/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <motion.div
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-100 dark:bg-purple-900/30 border border-purple-200 dark:border-purple-800/50 mb-6"
                animate={{ 
                  scale: [1, 1.05, 1],
                }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Brain className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                <span className="text-sm font-semibold text-purple-600 dark:text-purple-400">
                  AI-Powered Analysis
                </span>
              </motion.div>
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6">
                <span className="gradient-text">AI Does the Heavy Lifting</span>
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
                Stop spending hours reviewing responses. Our AI instantly synthesizes feedback, identifies patterns, and delivers actionable insights—saving you 10+ hours per test.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 gap-8 mb-12">
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="space-y-6"
              >
                {[
                  {
                    icon: Target,
                    title: 'Key Findings Extraction',
                    description: 'AI reads all responses and extracts the most important insights, highlighting consensus and outliers.',
                    example: '"4 out of 5 testers struggled with the checkout button placement"'
                  },
                  {
                    icon: AlertCircle,
                    title: 'Friction Point Detection',
                    description: 'Automatically identifies where users get confused, frustrated, or drop off in your flow.',
                    example: '"Navigation menu confused 80% of users in the first 30 seconds"'
                  },
                  {
                    icon: TrendingUp,
                    title: 'Sentiment Analysis',
                    description: 'Gauges emotional reactions and overall satisfaction levels across all feedback.',
                    example: '"Overall sentiment: 62% positive, 38% neutral, 0% negative"'
                  },
                  {
                    icon: PieChart,
                    title: 'Priority Action List',
                    description: 'Ranks recommended changes by impact and frequency, so you know what to fix first.',
                    example: '"Critical: Fix signup flow (mentioned by 5/5 testers)"'
                  }
                ].map((feature, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    whileHover={{ x: 10 }}
                    className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm hover:shadow-lg transition-all"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0">
                        <feature.icon className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                          {feature.title}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 text-sm mb-3">
                          {feature.description}
                        </p>
                        <div className="px-4 py-2 bg-purple-50 dark:bg-purple-950/30 rounded-lg border-l-4 border-purple-500">
                          <p className="text-sm italic text-gray-700 dark:text-gray-300">
                            {feature.example}
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="bg-gradient-to-br from-purple-600 to-pink-600 p-8 md:p-10 rounded-3xl text-white shadow-2xl relative overflow-hidden"
              >
                {/* Floating elements */}
                <motion.div
                  className="absolute top-10 right-10 w-32 h-32 bg-white/10 rounded-full blur-2xl"
                  animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
                  transition={{ duration: 4, repeat: Infinity }}
                />
                <motion.div
                  className="absolute bottom-10 left-10 w-24 h-24 bg-white/10 rounded-full blur-2xl"
                  animate={{ scale: [1.2, 1, 1.2], opacity: [0.5, 0.3, 0.5] }}
                  transition={{ duration: 3, repeat: Infinity }}
                />

                <div className="relative z-10">
                  <Brain className="w-16 h-16 mb-6" />
                  <h3 className="text-3xl font-bold mb-4">
                    What You Get in Every AI Summary
                  </h3>
                  <p className="text-purple-100 mb-8">
                    Every test includes a comprehensive AI-generated report that would take hours to create manually:
                  </p>
                  
                  <div className="space-y-4">
                    {[
                      { icon: CheckCircle, text: 'Executive summary (2-3 key takeaways)', time: 'Saves 1-2 hours' },
                      { icon: Target, text: 'Top 5 friction points ranked by severity', time: 'Saves 2-3 hours' },
                      { icon: MessageSquare, text: 'Best quotes from testers', time: 'Saves 1 hour' },
                      { icon: PieChart, text: 'Sentiment breakdown & metrics', time: 'Saves 30 minutes' },
                      { icon: TrendingUp, text: 'Prioritized action items', time: 'Saves 1-2 hours' },
                      { icon: Brain, text: 'Pattern recognition across responses', time: 'Saves 2-3 hours' }
                    ].map((item, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.1 }}
                        className="flex items-start gap-3 bg-white/10 backdrop-blur-sm p-4 rounded-xl"
                      >
                        <item.icon className="w-5 h-5 flex-shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <div className="font-semibold mb-1">{item.text}</div>
                          <div className="text-sm text-purple-200">{item.time}</div>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.6 }}
                    className="mt-8 p-6 bg-white/20 backdrop-blur-sm rounded-2xl border border-white/30"
                  >
                    <div className="text-4xl font-bold mb-2">10+ Hours Saved</div>
                    <div className="text-purple-100">Per test with AI synthesis vs manual analysis</div>
                  </motion.div>
                </div>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center bg-white dark:bg-gray-900 p-8 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-lg"
            >
              <Sparkles className="w-12 h-12 text-purple-600 dark:text-purple-400 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
                No UX Research Expertise Required
              </h3>
              <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                Our AI does the analysis work that traditionally requires years of UX research experience. You get professional-grade insights without needing to be a UX expert.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Platform Features Section */}
        <section className="py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
                Powerful <span className="gradient-text">Platform Features</span>
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                Everything you need to run professional user research
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  icon: Monitor,
                  title: 'Real-Time Dashboard',
                  description: 'Watch responses arrive live with device, OS, and browser info',
                  color: 'from-blue-500 to-cyan-500'
                },
                {
                  icon: Brain,
                  title: 'AI Summaries',
                  description: 'Auto-generated insights, friction points, and action items',
                  color: 'from-violet-500 to-purple-500'
                },
                {
                  icon: Target,
                  title: 'Smart Targeting',
                  description: 'Filter by demographics, profession, device, and more',
                  color: 'from-pink-500 to-rose-500'
                },
                {
                  icon: Video,
                  title: 'Video Recording',
                  description: 'Screen + audio capture with automatic cloud storage',
                  color: 'from-green-500 to-emerald-500'
                },
                {
                  icon: BarChart3,
                  title: 'Analytics',
                  description: 'Track completion rates, quality scores, and patterns',
                  color: 'from-orange-500 to-red-500'
                },
                {
                  icon: FileText,
                  title: 'Export Results',
                  description: 'Download as PDF, CSV, or shareable link',
                  color: 'from-indigo-500 to-blue-500'
                },
                {
                  icon: Layers,
                  title: 'Test Templates',
                  description: 'Pre-built templates for common use cases',
                  color: 'from-yellow-500 to-orange-500'
                },
                {
                  icon: Shield,
                  title: 'Quality Control',
                  description: 'Automated spam detection and tester scoring',
                  color: 'from-purple-500 to-pink-500'
                }
              ].map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20, scale: 0.9 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.05 }}
                  whileHover={{ y: -8, scale: 1.05 }}
                  className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-sm hover:shadow-xl border border-gray-200 dark:border-gray-800 transition-all group"
                >
                  <div className={`w-12 h-12 bg-gradient-to-br ${feature.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <feature.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-bold mb-2 text-gray-900 dark:text-white">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {feature.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ROI & Metrics Section */}
        <section className="py-24 bg-gradient-to-br from-green-50 via-blue-50 to-indigo-50 dark:from-gray-950 dark:via-green-950/10 dark:to-blue-950/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
                The <span className="gradient-text">Business Impact</span>
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                Real numbers from founders using SnapTest
              </p>
            </motion.div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-16">
              {[
                { 
                  icon: Clock, 
                  value: 20, 
                  suffix: 'min',
                  prefix: '<',
                  label: 'Time to Insights',
                  sublabel: 'vs 2-4 weeks traditional',
                  color: 'from-blue-500 to-cyan-500'
                },
                { 
                  icon: DollarSign, 
                  value: 80, 
                  suffix: '%',
                  label: 'Cost Savings',
                  sublabel: 'vs enterprise tools',
                  color: 'from-green-500 to-emerald-500'
                },
                { 
                  icon: TrendingUp, 
                  value: 40, 
                  suffix: '%',
                  prefix: '>',
                  label: 'Repeat Rate',
                  sublabel: 'Founders come back',
                  color: 'from-violet-500 to-purple-500'
                },
                { 
                  icon: Award, 
                  value: 85, 
                  suffix: '%',
                  prefix: '>',
                  label: 'Completion Rate',
                  sublabel: 'Tests finish fast',
                  color: 'from-orange-500 to-red-500'
                }
              ].map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  whileHover={{ y: -8, scale: 1.05 }}
                  className="text-center group"
                >
                  <motion.div 
                    className={`inline-flex items-center justify-center w-20 h-20 mb-4 rounded-2xl bg-gradient-to-br ${stat.color} text-white shadow-xl group-hover:shadow-2xl transition-shadow`}
                    whileHover={{ 
                      rotate: [0, -10, 10, 0],
                      scale: 1.1
                    }}
                    transition={{ duration: 0.5 }}
                  >
                    <stat.icon className="w-10 h-10" />
                  </motion.div>
                  <div className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-2">
                    {stat.prefix || ''}<AnimatedCounter value={stat.value} suffix={stat.suffix} delay={index * 0.1} />
                  </div>
                  <div className="text-sm font-semibold text-gray-900 dark:text-white mb-1">
                    {stat.label}
                  </div>
                  <div className="text-xs text-gray-600 dark:text-gray-400">
                    {stat.sublabel}
                  </div>
                </motion.div>
              ))}
            </div>

            {/* ROI Calculator Preview */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="max-w-4xl mx-auto bg-white dark:bg-gray-900 p-8 md:p-12 rounded-3xl shadow-2xl border border-gray-200 dark:border-gray-800"
            >
              <div className="text-center mb-8">
                <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">
                  Typical ROI Breakdown
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Based on 5 tests per month vs traditional methods
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                {/* Traditional */}
                <div className="bg-red-50 dark:bg-red-950/20 p-6 rounded-2xl border-2 border-red-200 dark:border-red-800/50">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-xl font-bold text-gray-900 dark:text-white">Traditional Tools</h4>
                    <X className="w-6 h-6 text-red-500" />
                  </div>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Monthly subscription</span>
                      <span className="font-semibold text-gray-900 dark:text-white">$2,500</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Time spent (20hrs @ $100/hr)</span>
                      <span className="font-semibold text-gray-900 dark:text-white">$2,000</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Recruitment costs</span>
                      <span className="font-semibold text-gray-900 dark:text-white">$500</span>
                    </div>
                    <div className="pt-3 border-t border-red-300 dark:border-red-800 flex justify-between">
                      <span className="font-bold text-gray-900 dark:text-white">Total Cost</span>
                      <span className="font-bold text-red-600 dark:text-red-400 text-xl">$5,000</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-600 dark:text-gray-400">Time to results</span>
                      <span className="font-semibold text-red-600 dark:text-red-400">2-4 weeks</span>
                    </div>
                  </div>
                </div>

                {/* SnapTest */}
                <div className="bg-green-50 dark:bg-green-950/20 p-6 rounded-2xl border-2 border-green-200 dark:border-green-800/50">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-xl font-bold text-gray-900 dark:text-white">SnapTest</h4>
                    <Check className="w-6 h-6 text-green-500" />
                  </div>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">5 tests @ $49 each</span>
                      <span className="font-semibold text-gray-900 dark:text-white">$245</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Time spent (2hrs @ $100/hr)</span>
                      <span className="font-semibold text-gray-900 dark:text-white">$200</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Recruitment costs</span>
                      <span className="font-semibold text-gray-900 dark:text-white">$0</span>
                    </div>
                    <div className="pt-3 border-t border-green-300 dark:border-green-800 flex justify-between">
                      <span className="font-bold text-gray-900 dark:text-white">Total Cost</span>
                      <span className="font-bold text-green-600 dark:text-green-400 text-xl">$695</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-600 dark:text-gray-400">Time to results</span>
                      <span className="font-semibold text-green-600 dark:text-green-400">&lt; 20 minutes</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 text-center p-6 bg-gradient-to-r from-green-100 to-blue-100 dark:from-green-950/30 dark:to-blue-950/30 rounded-2xl border border-green-200 dark:border-green-800/50">
                <div className="text-4xl font-bold text-green-600 dark:text-green-400 mb-2">
                  Save $4,305/month
                </div>
                <div className="text-gray-700 dark:text-gray-300 font-semibold">
                  That's <span className="text-green-600 dark:text-green-400">86% cost savings</span> + <span className="text-blue-600 dark:text-blue-400">10× faster results</span>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Comparison Table */}
        <section className="py-24 bg-white dark:bg-gray-950">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
                How We <span className="gradient-text">Compare</span>
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                See why founders choose SnapTest over traditional tools
              </p>
            </motion.div>

            <div className="max-w-6xl mx-auto overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-800 shadow-2xl">
              {/* Table Header */}
              <div className="grid grid-cols-4 bg-gradient-primary text-white">
                <div className="p-3 sm:p-6 text-xs sm:text-base font-semibold">Feature</div>
                <motion.div 
                  className="p-3 sm:p-6 text-center font-bold text-sm sm:text-lg border-x border-white/20"
                  whileHover={{ scale: 1.02 }}
                >
                  ✨ SnapTest
                </motion.div>
                <div className="p-3 sm:p-6 text-center text-xs sm:text-base font-semibold border-r border-white/20">UserTesting</div>
                <div className="p-3 sm:p-6 text-center text-xs sm:text-base font-semibold">Maze/Lyssna</div>
              </div>

              {/* Table Rows */}
              {[
                { 
                  feature: 'Time to Results', 
                  snapptest: '< 20 minutes', 
                  competitor1: '2-4 weeks',
                  competitor2: '1-3 days'
                },
                {
                  feature: 'Cost per Test (10 users)',
                  snapptest: '$49-149',
                  competitor1: '$500-2000',
                  competitor2: '$200-400'
                },
                { 
                  feature: 'Setup Time', 
                  snapptest: '5 minutes', 
                  competitor1: '1-2 days',
                  competitor2: '30-60 minutes'
                },
                { 
                  feature: 'AI Summaries', 
                  snapptest: '✓ Included', 
                  competitor1: '✗ Manual only',
                  competitor2: 'Limited'
                },
                { 
                  feature: 'Video Recording', 
                  snapptest: '✓ Optional', 
                  competitor1: '✓ Yes',
                  competitor2: '✗ No'
                },
                { 
                  feature: 'Scheduling Required', 
                  snapptest: '✗ None', 
                  competitor1: '✓ Yes',
                  competitor2: '✗ No'
                },
                { 
                  feature: 'Minimum Users', 
                  snapptest: '1 tester', 
                  competitor1: '5-10 users',
                  competitor2: '5 users'
                },
                { 
                  feature: 'Monthly Subscription', 
                  snapptest: '✗ Pay per test ($49-299)',
                  competitor1: '$30k+ contract',
                  competitor2: '$99-299/mo'
                },
                { 
                  feature: 'Real-time Dashboard', 
                  snapptest: '✓ Yes', 
                  competitor1: '✓ Yes',
                  competitor2: '✓ Yes'
                },
                { 
                  feature: 'Quality Guarantee', 
                  snapptest: '✓ Yes', 
                  competitor1: '✓ Yes',
                  competitor2: 'Limited'
                }
              ].map((row, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                  className={`grid grid-cols-4 ${index % 2 === 0 ? 'bg-gray-50 dark:bg-gray-900' : 'bg-white dark:bg-gray-950'} hover:bg-blue-50 dark:hover:bg-blue-950/10 transition-colors`}
                >
                  <div className="p-3 sm:p-6 font-medium text-xs sm:text-base text-gray-900 dark:text-white">
                    {row.feature}
                  </div>
                  <div className="p-3 sm:p-6 text-center border-x border-gray-200 dark:border-gray-800">
                    <div className="inline-flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-1 sm:py-2 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 font-semibold text-xs sm:text-sm">
                      <Check className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                      <span className="whitespace-nowrap">{row.snapptest}</span>
                    </div>
                  </div>
                  <div className="p-3 sm:p-6 text-center text-gray-600 dark:text-gray-400 text-xs sm:text-sm border-r border-gray-200 dark:border-gray-800">
                    {row.competitor1.includes('✗') || row.competitor1.includes('Manual') || row.competitor1.includes('weeks') || row.competitor1.includes('days') || row.competitor1.includes('30k') ? (
                      <div className="inline-flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-1 sm:py-2 rounded-full bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400">
                        <X className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                        <span className="whitespace-nowrap">{row.competitor1.replace('✗', '').trim()}</span>
                      </div>
                    ) : (
                      <span className="whitespace-nowrap">{row.competitor1}</span>
                    )}
                  </div>
                  <div className="p-3 sm:p-6 text-center text-gray-600 dark:text-gray-400 text-xs sm:text-sm">
                    {row.competitor2.includes('✗') || row.competitor2.includes('Limited') || row.competitor2.includes('days') ? (
                      <div className="inline-flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-1 sm:py-2 rounded-full bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400">
                        <span className="whitespace-nowrap">{row.competitor2}</span>
                      </div>
                    ) : (
                      <span className="whitespace-nowrap">{row.competitor2}</span>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-24 bg-gray-50 dark:bg-gray-900/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
                Loved by <span className="gradient-text">Founders</span>
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                See what product teams say about their experience
              </p>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  name: 'Sarah Chen',
                  role: 'Founder, TechFlow',
                  company: 'SaaS Startup',
                  avatar: '👩‍💼',
                  rating: 5,
                  text: 'SnapTest saved us weeks of scheduling calls. We got actionable feedback on our MVP in under an hour. The AI summaries are incredibly insightful. This is a game changer for early-stage validation!',
                  highlight: 'under an hour',
                  metric: 'Launched 3 weeks faster'
                },
                {
                  name: 'Marcus Johnson',
                  role: 'Product Manager',
                  company: 'E-commerce Scale-up',
                  avatar: '👨‍💼',
                  rating: 5,
                  text: 'The Video Insights tier showed us exactly where users were getting confused. We fixed 3 critical UX issues before launch. The ROI is insane - $149 for 10 quality tests vs paying $2k+ for traditional testing.',
                  highlight: 'fixed 3 critical issues',
                  metric: '40% better conversion'
                },
                {
                  name: 'Emma Rodriguez',
                  role: 'UX Designer',
                  company: 'Mobile App Startup',
                  avatar: '👩‍🎨',
                  rating: 5,
                  text: 'I run 2-3 tests per week now. Before SnapTest, we did maybe one test per month due to the coordination hassle. The speed lets us iterate so much faster. Our users are happier!',
                  highlight: '2-3 tests per week',
                  metric: '10× more tests'
                }
              ].map((testimonial, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30, rotateY: -10 }}
                  whileInView={{ opacity: 1, y: 0, rotateY: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.15 }}
                  whileHover={{ y: -8, scale: 1.02 }}
                  className="group relative bg-white dark:bg-gray-900 p-8 rounded-2xl shadow-lg hover:shadow-2xl border border-gray-200 dark:border-gray-800 transition-all duration-300"
                >
                  {/* Quote icon */}
                  <Quote className="absolute top-6 right-6 w-10 h-10 text-indigo-200 dark:text-indigo-900/50 opacity-50" />
                  
                  {/* Stars */}
                  <div className="flex gap-1 mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, scale: 0 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.15 + i * 0.1 }}
                      >
                        <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                      </motion.div>
                    ))}
                  </div>

                  {/* Testimonial text */}
                  <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6 text-lg relative z-10">
                    "{testimonial.text}"
                  </p>

                  {/* Metric badge */}
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-sm font-semibold mb-6">
                    <TrendingUp className="w-4 h-4" />
                    {testimonial.metric}
                  </div>

                  {/* Author */}
                  <div className="flex items-center gap-4 pt-6 border-t border-gray-200 dark:border-gray-800">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-2xl shadow-lg">
                      {testimonial.avatar}
                    </div>
                    <div>
                      <div className="font-bold text-gray-900 dark:text-white">
                        {testimonial.name}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        {testimonial.role}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-500">
                        {testimonial.company}
                      </div>
                    </div>
                  </div>

                  {/* Hover gradient */}
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-500/5 to-violet-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10" />
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Use Cases Deep Dive */}
        <section className="py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
                Perfect For <span className="gradient-text">Every Use Case</span>
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                From MVP validation to enterprise optimization
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 gap-8">
              {[
                {
                  icon: Sparkles,
                  title: 'MVP Validation',
                  description: 'Test your concept before writing a single line of code. Validate assumptions and identify must-have features.',
                  useCases: ['Concept testing', 'Feature prioritization', 'Market fit validation', 'Design preference'],
                  color: 'from-yellow-500 to-orange-500',
                  stat: '3 weeks faster to launch'
                },
                {
                  icon: Code,
                  title: 'Pre-Launch Testing',
                  description: 'Catch UX issues before they become expensive bugs. Test onboarding, core flows, and edge cases.',
                  useCases: ['Onboarding flows', 'User journeys', 'Edge case discovery', 'Error handling'],
                  color: 'from-blue-500 to-cyan-500',
                  stat: '70% fewer support tickets'
                },
                {
                  icon: Palette,
                  title: 'Design Optimization',
                  description: 'A/B test designs, validate visual hierarchy, and optimize for conversion before committing to development.',
                  useCases: ['A/B testing', 'Visual hierarchy', 'CTA optimization', 'Color & layout'],
                  color: 'from-pink-500 to-rose-500',
                  stat: '25% better conversions'
                },
                {
                  icon: TrendingUp,
                  title: 'Feature Development',
                  description: 'Get early feedback on new features. Refine before full rollout to reduce churn and increase adoption.',
                  useCases: ['Beta testing', 'Feature feedback', 'Iteration cycles', 'User adoption'],
                  color: 'from-green-500 to-emerald-500',
                  stat: '2× faster iteration'
                },
                {
                  icon: Smartphone,
                  title: 'Mobile App Testing',
                  description: 'Test iOS and Android apps, responsive designs, and mobile-specific interactions before App Store submission.',
                  useCases: ['App usability', 'Touch interactions', 'Platform-specific', 'Responsive design'],
                  color: 'from-violet-500 to-purple-500',
                  stat: '4.8 star avg rating'
                },
                {
                  icon: Globe,
                  title: 'Competitor Analysis',
                  description: 'See how users react to competitor products. Identify opportunities and differentiate your offering.',
                  useCases: ['Market research', 'Competitive gaps', 'Feature comparison', 'Positioning'],
                  color: 'from-indigo-500 to-blue-500',
                  stat: 'Find hidden opportunities'
                }
              ].map((useCase, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  whileHover={{ y: -5 }}
                  className="bg-white dark:bg-gray-900 p-8 rounded-2xl shadow-lg hover:shadow-2xl border border-gray-200 dark:border-gray-800 transition-all group"
                >
                  <div className="flex items-start gap-4 mb-6">
                    <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${useCase.color} flex items-center justify-center flex-shrink-0 shadow-lg group-hover:scale-110 transition-transform`}>
                      <useCase.icon className="w-7 h-7 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">
                        {useCase.title}
                      </h3>
                      <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-xs font-semibold">
                        <TrendingUp className="w-3 h-3" />
                        {useCase.stat}
                      </div>
                    </div>
                  </div>
                  <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
                    {useCase.description}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {useCase.useCases.map((item, i) => (
                      <span
                        key={i}
                        className="px-3 py-1 text-xs font-semibold text-indigo-600 bg-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-400 rounded-full"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-24 bg-gray-50 dark:bg-gray-900/50">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
                Frequently Asked <span className="gradient-text">Questions</span>
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400">
                Everything you need to know about SnapTest
              </p>
            </motion.div>

            <div className="space-y-4">
              {[
                {
                  question: 'How quickly will I get results?',
                  answer: 'Basic Survey tests are delivered within 48 hours. Video Insights tests typically arrive within 24 hours. Deep Dive tests with 20 testers are delivered in 12 hours (express delivery). Rush delivery (6 hours) is available as an add-on for $50.'
                },
                {
                  question: 'What types of prototypes can I test?',
                  answer: 'You can test Figma designs, InVision prototypes, Webflow sites, Bubble apps, live websites, mobile apps, PDF mockups, screenshot flows - basically any URL or visual design. We support all major design and prototyping tools.'
                },
                {
                  question: 'How do you ensure tester quality?',
                  answer: 'All testers go through a vetting process and maintain quality scores based on founder ratings, response depth, completion time, and engagement. Low-performing testers are automatically removed from the platform. We also use AI to detect spam and low-effort responses.'
                },
                {
                  question: 'Can I target specific demographics?',
                  answer: 'Yes! You can target by age range, location, profession, tech experience, industry, device type (iOS/Android), and more. This ensures you get feedback from your actual target audience, not just random users.'
                },
                {
                  question: `What's included in the AI summaries?`,
                  answer: 'Our AI analyzes all responses to identify: (1) Key findings and common themes, (2) Top friction points and usability issues, (3) Sentiment analysis, (4) Prioritized action items, and (5) Specific quotes highlighting important feedback. This saves you hours of manual analysis.'
                },
                {
                  question: 'How is pricing calculated?',
                  answer: 'Pricing is simple and transparent: Basic Survey ($49 for 10 testers), Video Insights ($149 for 10 testers with AI analysis), or Deep Dive ($299 for 20 expert testers with advanced analytics). Add extra testers starting at $4 each. No monthly fees - only pay for tests you run.'
                },
                {
                  question: `What if I'm not satisfied with the responses?`,
                  answer: `We have a quality guarantee. If responses don't meet our quality standards (determined by depth, relevance, and effort), we'll automatically replace them with new testers at no additional cost. Your satisfaction is our priority.`
                },
                {
                  question: 'Can I run tests in different languages?',
                  answer: `Currently we support English, Spanish, French, German, and Portuguese. We're actively expanding to more languages. You can target testers by language preference to ensure they understand your prototype.`
                },
                {
                  question: 'Do you offer team/enterprise plans?',
                  answer: 'Yes! We offer Team plans starting at $199/month for 3-10 seats with collaboration tools, shared test libraries, and team analytics. Enterprise plans with custom contracts, SSO, and dedicated support are available. Contact us for details.'
                },
                {
                  question: 'How is this different from UserTesting or similar tools?',
                  answer: `Three key differences: (1) Speed - we deliver results in 20 minutes vs 2-4 weeks, (2) Cost - we're 80% cheaper with no enterprise contracts required, and (3) AI - we automatically synthesize insights instead of requiring manual analysis. We're built for speed and affordability.`
                }
              ].map((faq, index) => (
                <FAQItem key={index} faq={faq} index={index} />
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="mt-12 text-center"
            >
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Still have questions?
              </p>
              <a 
                href="mailto:support@snapptest.com"
                className="inline-flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-semibold hover:underline"
              >
                <Inbox className="w-5 h-5" />
                Contact our team
              </a>
            </motion.div>
          </div>
        </section>

        {/* Final CTA Section */}
        <section className="relative py-32 overflow-hidden">
          {/* Animated gradient background */}
          <motion.div 
            className="absolute inset-0 bg-gradient-to-br from-blue-500 via-indigo-600 to-violet-600"
            animate={{
              backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
            }}
            transition={{ duration: 10, repeat: Infinity }}
            style={{ backgroundSize: '200% 200%' }}
          />
          
          {/* Animated blobs */}
          <motion.div 
            className="absolute top-0 left-1/4 w-96 h-96 bg-white/10 rounded-full filter blur-3xl"
            animate={{
              scale: [1, 1.2, 1],
              x: [0, 50, 0],
              y: [0, 30, 0],
            }}
            transition={{ duration: 8, repeat: Infinity }}
          />
          <motion.div 
            className="absolute bottom-0 right-1/4 w-96 h-96 bg-white/10 rounded-full filter blur-3xl"
            animate={{
              scale: [1.2, 1, 1.2],
              x: [0, -50, 0],
              y: [0, -30, 0],
            }}
            transition={{ duration: 8, repeat: Infinity }}
          />
          
          {/* Floating particles */}
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 bg-white/20 rounded-full"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
              animate={{
                y: [0, -100, 0],
                opacity: [0, 1, 0],
              }}
              transition={{
                duration: 3 + Math.random() * 2,
                repeat: Infinity,
                delay: Math.random() * 2,
              }}
            />
          ))}
          
          <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <motion.div
                initial={{ scale: 0.9 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
              >
                <h2 className="text-4xl md:text-6xl font-bold text-white mb-6">
                  Ready to Ship Better Products?
                </h2>
              </motion.div>
              
              <motion.p
                className="text-xl md:text-2xl text-blue-100 mb-12 max-w-2xl mx-auto"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
              >
                Join hundreds of founders who validate faster and build with confidence using real user insights
              </motion.p>

              <motion.div
                className="flex flex-col sm:flex-row gap-4 justify-center mb-12"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.4 }}
              >
                <motion.div
                  whileHover={{ scale: 1.05, y: -3 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Link
                    href="/auth/signup?role=founder"
                    className="group relative inline-flex items-center gap-2 px-10 py-5 text-lg font-bold text-indigo-600 bg-white rounded-xl shadow-2xl hover:shadow-3xl transition-all overflow-hidden"
                  >
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-indigo-50 to-transparent"
                      initial={{ x: '-100%' }}
                      whileHover={{ x: '100%' }}
                      transition={{ duration: 0.6 }}
                    />
                    <span className="relative z-10">Start Your First Test Free</span>
                    <ArrowRight className="relative z-10 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </motion.div>

                <motion.div
                  whileHover={{ scale: 1.05, y: -3 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <a
                    href="#how-it-works"
                    className="inline-flex items-center gap-2 px-10 py-5 text-lg font-semibold text-white border-2 border-white/30 rounded-xl hover:bg-white/10 hover:border-white/50 transition-all backdrop-blur-sm"
                  >
                    <PlayCircle className="w-5 h-5" />
                    Watch Demo
                  </a>
                </motion.div>
              </motion.div>

              {/* Trust badges */}
              <motion.div
                className="flex flex-wrap justify-center items-center gap-8 text-white/80"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.6 }}
              >
                <div className="flex items-center gap-2">
                  <Lock className="w-5 h-5" />
                  <span>Secure & Private</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  <span>500+ Founders</span>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 fill-white" />
                  <span>4.9/5 Rating</span>
                </div>
                <div className="flex items-center gap-2">
                  <Zap className="w-5 h-5" />
                  <span>10,000+ Tests</span>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </section>
      </div>
      <Footer />
    </>
  )
}
