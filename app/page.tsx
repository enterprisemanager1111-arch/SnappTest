'use client'

import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { ArrowRight, CheckCircle, Users, Shield, Zap, Sparkles, Star, TrendingUp, Clock, DollarSign, MessageSquare, BarChart3, Target, Award, Rocket, Brain, Globe, Lock, ChevronDown, Check, X, Quote } from 'lucide-react'
import { motion, useScroll, useTransform, useSpring } from 'framer-motion'
import { useState, useEffect } from 'react'

// Note: Metadata is handled by the root layout.tsx for this page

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

const scaleOnHover = {
  rest: { scale: 1 },
  hover: { scale: 1.05, transition: { duration: 0.3 } }
}

const floatingVariants = {
  initial: { y: 0 },
  animate: {
    y: [-10, 10, -10],
    transition: {
      duration: 6,
      repeat: Infinity,
      ease: "easeInOut"
    }
  }
}

// Floating Particles Component with modern animations
function FloatingParticles({ count = 6, variant = 'indigo' }: { count?: number; variant?: 'indigo' | 'white' }) {
  const [particles, setParticles] = useState<Array<{
    id: number;
    left: number;
    top: number;
    duration: number;
    delay: number;
    size: number;
    moveX: number;
    moveY: number;
    blur: number;
    rotate: number;
  }>>([])

  useEffect(() => {
    // Generate particles only on client side
    setParticles(
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        top: Math.random() * 100,
        duration: 5 + Math.random() * 5,
        delay: Math.random() * 4,
        size: 3 + Math.random() * 10,
        moveX: (Math.random() - 0.5) * 60,
        moveY: -40 - Math.random() * 60,
        blur: 0.5 + Math.random() * 2,
        rotate: Math.random() * 360,
      }))
    )
  }, [count])

  if (particles.length === 0) return null

  const colorClasses = variant === 'white' 
    ? 'bg-white/40' 
    : 'bg-gradient-to-br from-indigo-400/40 to-violet-400/40'

  return (
    <>
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute pointer-events-none"
          style={{
            left: `${particle.left}%`,
            top: `${particle.top}%`,
          }}
          animate={{
            y: [0, particle.moveY, 0],
            x: [0, particle.moveX, 0],
            rotate: [particle.rotate, particle.rotate + 360, particle.rotate],
          }}
          transition={{
            duration: particle.duration,
            repeat: Infinity,
            delay: particle.delay,
            ease: "easeInOut",
          }}
        >
          <motion.div
            className={`rounded-full ${colorClasses} backdrop-blur-sm`}
            style={{
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              filter: `blur(${particle.blur}px)`,
              boxShadow: variant === 'white' 
                ? '0 0 20px rgba(255, 255, 255, 0.3)' 
                : '0 0 20px rgba(99, 102, 241, 0.4)',
            }}
            animate={{
              opacity: [0, 0.9, 0],
              scale: [0.3, 1.8, 0.3],
            }}
            transition={{
              duration: particle.duration,
              repeat: Infinity,
              delay: particle.delay,
              ease: "easeInOut",
            }}
          />
        </motion.div>
      ))}
    </>
  )
}

// Animated Counter Component
function AnimatedCounter({ value, suffix = '', delay = 0 }: { value: string; suffix?: string; delay?: number }) {
  const [count, setCount] = useState(0)
  const [hasAnimated, setHasAnimated] = useState(false)

  // Extract numeric value
  const numericValue = parseInt(value.replace(/[^0-9]/g, '')) || 0
  const prefix = value.match(/[<>]/)?.[0] || ''
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.5 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay }}
      onViewportEnter={() => {
        if (!hasAnimated && numericValue > 0) {
          setHasAnimated(true)
          let start = 0
          const duration = 2000
          const increment = numericValue / (duration / 16)
          
          const timer = setInterval(() => {
            start += increment
            if (start >= numericValue) {
              setCount(numericValue)
              clearInterval(timer)
            } else {
              setCount(Math.floor(start))
            }
          }, 16)
          
          return () => clearInterval(timer)
        }
      }}
    >
      {prefix} {count > 0 ? count.toLocaleString() : value}{suffix}
    </motion.div>
  )
}

// FAQ Item Component with accordion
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
          <ChevronDown className="w-5 h-5 text-gray-600 dark:text-gray-400" />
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

export default function Home() {
  const { user, profile } = useAuth()
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  })

  return (
    <>
      {/* Scroll Progress Indicator */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-gradient-primary z-50 origin-left z-60"
        style={{ scaleX }}
      />
      
      <Navbar />
      <div className="min-h-screen pt-16 md:pt-18">
        {/* Hero Section */}
      <section className="relative min-h-[calc(100vh-64px)] pt-20 pb-32 overflow-hidden flex items-center justify-center">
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
        <motion.div 
          className="absolute bottom-1/4 left-1/3 w-72 h-72 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 dark:from-cyan-500/10 dark:to-blue-500/10 rounded-full filter blur-3xl"
          animate={{ 
            scale: [1, 1.3, 1],
            rotate: [0, 180, 360]
          }}
          transition={{ duration: 30, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Floating particles in hero */}
        <FloatingParticles count={12} variant="indigo" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="text-center max-w-4xl mx-auto relative z-10"
          >
            {/* Badge with animation */}
            <motion.div 
              variants={itemVariants} 
              className="flex justify-center mb-6"
            >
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
                  <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                </motion.div>
                <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                  Real Feedback in Minutes
                </span>
              </motion.div>
            </motion.div>

            {/* Heading with staggered animation */}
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
                Real Human Feedback
              </motion.span>
              <motion.span 
                className="block gradient-text"
                initial={{ opacity: 0, y: 20, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.4 }}
              >
                in Minutes
              </motion.span>
            </motion.h1>

            {/* Description with fade in */}
            <motion.p
              variants={itemVariants}
              className="text-xl md:text-2xl text-gray-600 dark:text-gray-400 mb-10 max-w-3xl mx-auto leading-relaxed"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.6 }}
            >
              Get instant UX insights from real users. No scheduling. No delays.
              Just fast, actionable feedback on your prototypes and products.
            </motion.p>

            {/* CTA Buttons with enhanced animations */}
            <motion.div
              variants={itemVariants}
              className="flex flex-col sm:flex-row justify-center gap-4 mb-12"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.8 }}
            >
              {user ? (
                <motion.div 
                  whileHover={{ scale: 1.05, y: -2 }} 
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 400, damping: 17 }}
                >
                  <Link
                    href={profile?.role === 'founder' ? '/founder/dashboard' : '/marketplace'}
                    className="group relative inline-flex items-center gap-2 px-8 py-4 text-lg font-semibold text-white bg-gradient-primary rounded-xl shadow-lg hover:shadow-2xl transition-all overflow-hidden"
                  >
                    <motion.div 
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                      initial={{ x: '-100%' }}
                      whileHover={{ x: '100%' }}
                      transition={{ duration: 0.6 }}
                    />
                    <span className="relative z-10">{profile?.role === 'founder' ? 'Go to Dashboard' : 'Browse Tests'}</span>
                    <ArrowRight className="relative z-10 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </motion.div>
              ) : (
                <>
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
                      <span className="relative z-10">Get Instant Feedback</span>
                      <ArrowRight className="relative z-10 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </motion.div>
                  <motion.div 
                    whileHover={{ scale: 1.05, y: -2 }} 
                    whileTap={{ scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 400, damping: 17 }}
                  >
                    <Link
                      href="/auth/signup?role=tester"
                      className="group inline-flex items-center gap-2 px-8 py-4 text-lg font-semibold text-gray-900 dark:text-white bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl hover:border-indigo-600 dark:hover:border-indigo-500 hover:shadow-lg transition-all"
                    >
                      Earn as a Tester
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </motion.div>
                </>
              )}
            </motion.div>

            {/* Enhanced Social Proof */}
            <motion.div
              variants={itemVariants}
              className="flex flex-col sm:flex-row items-center justify-center gap-6 text-sm text-gray-600 dark:text-gray-400"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 1 }}
            >
              <motion.div 
                className="flex items-center gap-2"
                whileHover={{ scale: 1.05 }}
              >
                <div className="flex -space-x-2">
                  {[1, 2, 3, 4].map((i) => (
                    <motion.div
                      key={i}
                      className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-violet-600 border-2 border-white dark:border-gray-950"
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 1 + i * 0.1, type: "spring" }}
                      whileHover={{ scale: 1.2, zIndex: 10 }}
                    />
                  ))}
                </div>
                <span className="font-medium">
                  <span className="text-gray-900 dark:text-white font-semibold">2,000+</span> happy users
                </span>
              </motion.div>
              <motion.div 
                className="flex items-center gap-1"
                whileHover={{ scale: 1.05 }}
              >
                {[1, 2, 3, 4, 5].map((i) => (
                  <motion.div
                    key={i}
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ delay: 1.4 + i * 0.1, type: "spring" }}
                  >
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  </motion.div>
                ))}
                <span className="ml-2 font-medium">
                  <span className="text-gray-900 dark:text-white font-semibold">4.9/5</span> rating
                </span>
              </motion.div>
            </motion.div>
          </motion.div>

          {/* Scroll Indicator */}
          <motion.div 
            className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, y: [0, 10, 0] }}
            transition={{ 
              opacity: { delay: 1.5, duration: 0.5 },
              y: { delay: 2, duration: 2, repeat: Infinity }
            }}
          >
            <div className="flex flex-col items-center gap-2 text-gray-400 dark:text-gray-600">
              <span className="text-xs font-medium">Scroll to explore</span>
              <ChevronDown className="w-5 h-5" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section with enhanced 3D cards */}
      <section className="py-24 bg-white/50 dark:bg-gray-900/50 relative overflow-hidden">
        {/* Animated background grid */}
        <div className="absolute inset-0 bg-grid-pattern opacity-[0.02] dark:opacity-[0.05]" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
                Why Choose <span className="gradient-text">SnappTest</span>?
              </h2>
            </motion.div>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Everything you need to get fast, actionable feedback from real users
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Zap,
                title: 'Lightning Fast',
                description: 'Get 5+ real user responses in under 20 minutes. No scheduling, no delays. Just instant feedback when you need it.',
                gradient: 'from-yellow-500 to-orange-500',
                particles: '⚡'
              },
              {
                icon: Users,
                title: 'Real Human Insights',
                description: 'Get authentic feedback from real users, not bots. Vetted testers with quality scores ensure high-value responses.',
                gradient: 'from-blue-500 to-cyan-500',
                particles: '👥'
              },
              {
                icon: Shield,
                title: 'AI-Powered Summaries',
                description: 'Get instant insights with AI-generated summaries. Key findings, friction points, and actionable recommendations.',
                gradient: 'from-violet-500 to-purple-500',
                particles: '🤖'
              }
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30, rotateX: -15 }}
                whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                viewport={{ once: true }}
                transition={{ 
                  duration: 0.6, 
                  delay: index * 0.15,
                  type: "spring",
                  stiffness: 100
                }}
                whileHover={{ 
                  y: -10,
                  rotateX: 5,
                  scale: 1.02,
                  transition: { duration: 0.3 }
                }}
                className="group relative bg-white dark:bg-gray-900 p-8 rounded-2xl shadow-sm hover:shadow-2xl border border-gray-200 dark:border-gray-800 transition-all duration-300 perspective-1000"
              >
                {/* Floating particle effect */}
                <motion.div
                  className="absolute top-4 right-4 text-4xl opacity-10 group-hover:opacity-30"
                  animate={{ 
                    y: [0, -20, 0],
                    rotate: [0, 10, -10, 0]
                  }}
                  transition={{ duration: 5, repeat: Infinity }}
                >
                  {feature.particles}
                </motion.div>

                <motion.div 
                  className={`w-14 h-14 bg-gradient-to-br ${feature.gradient} rounded-xl flex items-center justify-center mb-6 shadow-lg relative`}
                  whileHover={{ 
                    scale: 1.15,
                    rotate: [0, -10, 10, 0],
                    transition: { duration: 0.4 }
                  }}
                >
                  <feature.icon className="w-7 h-7 text-white" />
                  {/* Glow effect */}
                  <motion.div 
                    className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} rounded-xl blur-xl opacity-0 group-hover:opacity-50`}
                    transition={{ duration: 0.3 }}
                  />
                </motion.div>

                <h3 className="text-2xl font-bold mb-3 text-gray-900 dark:text-white group-hover:gradient-text transition-all duration-300">
                  {feature.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                  {feature.description}
                </p>

                {/* Gradient overlay */}
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-500/0 via-violet-500/0 to-purple-500/0 group-hover:from-blue-500/5 group-hover:via-violet-500/5 group-hover:to-purple-500/5 opacity-0 group-hover:opacity-100 transition-all duration-500" />
                
                {/* Shine effect on hover */}
                <motion.div
                  className="absolute inset-0 rounded-2xl overflow-hidden opacity-0 group-hover:opacity-100"
                  initial={false}
                >
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
                    initial={{ x: '-100%' }}
                    whileHover={{ x: '100%' }}
                    transition={{ duration: 0.8, ease: "easeInOut" }}
                  />
                </motion.div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section with animated counters */}
      <section className="py-20 relative overflow-hidden">
        {/* Gradient background */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-indigo-50/30 to-transparent dark:via-indigo-950/20" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { icon: Clock, value: '< 20', suffix: ' min', label: 'Average Response Time', color: 'from-blue-500 to-cyan-500' },
              { icon: DollarSign, value: '$3-60', label: 'Per Test Earnings', color: 'from-green-500 to-emerald-500' },
              { icon: MessageSquare, value: '10000', suffix: '+', label: 'Tests Completed', color: 'from-violet-500 to-purple-500' },
              { icon: TrendingUp, value: '98', suffix: '%', label: 'Satisfaction Rate', color: 'from-orange-500 to-red-500' }
            ].map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                whileHover={{ y: -5, scale: 1.05 }}
                className="text-center group"
              >
                <motion.div 
                  className={`inline-flex items-center justify-center w-16 h-16 mb-4 rounded-2xl bg-gradient-to-br ${stat.color} text-white shadow-lg`}
                  whileHover={{ 
                    rotate: [0, -10, 10, 0],
                    scale: 1.1
                  }}
                  transition={{ duration: 0.5 }}
                >
                  <stat.icon className="w-8 h-8" />
                </motion.div>
                <div className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-2">
                  {stat.value.includes('<') || stat.value.includes('$') || stat.value.includes('-') ? (
                    stat.value
                  ) : (
                    <AnimatedCounter value={stat.value} suffix={stat.suffix} delay={index * 0.1} />
                  )}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                  {stat.label}
                </div>
                
                {/* Animated underline on hover */}
                <motion.div
                  className={`h-1 bg-gradient-to-r ${stat.color} rounded-full mt-3 mx-auto`}
                  initial={{ width: 0 }}
                  whileInView={{ width: '60%' }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1 + 0.3 }}
                />
              </motion.div>
            ))}
          </div>
        </div>

        {/* Floating particles */}
        <FloatingParticles count={8} variant="indigo" />
      </section>

      {/* Use Cases Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
              Perfect For <span className="gradient-text">Every Stage</span>
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              From early prototypes to production features, get the feedback you need
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: Rocket,
                title: 'Early-Stage Startups',
                description: 'Validate your MVP quickly with real user feedback before investing months in development.',
                color: 'from-orange-500 to-red-500',
                delay: 0
              },
              {
                icon: Brain,
                title: 'Product Managers',
                description: 'Test new features and improvements with actual users to make data-driven decisions.',
                color: 'from-blue-500 to-cyan-500',
                delay: 0.1
              },
              {
                icon: Target,
                title: 'UX Designers',
                description: 'Get instant feedback on prototypes, wireframes, and design concepts from your target audience.',
                color: 'from-violet-500 to-purple-500',
                delay: 0.2
              },
              {
                icon: Globe,
                title: 'Marketing Teams',
                description: 'Test landing pages, ad creatives, and messaging with real people before launch.',
                color: 'from-green-500 to-emerald-500',
                delay: 0.3
              },
              {
                icon: BarChart3,
                title: 'Growth Teams',
                description: 'Run quick experiments and A/B tests to optimize conversion rates and user experience.',
                color: 'from-pink-500 to-rose-500',
                delay: 0.4
              },
              {
                icon: Users,
                title: 'Enterprise Teams',
                description: 'Scale user research with fast, affordable testing for multiple products and features.',
                color: 'from-indigo-500 to-blue-500',
                delay: 0.5
              }
            ].map((useCase, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: useCase.delay }}
                whileHover={{ y: -8, transition: { duration: 0.2 } }}
                className="group relative bg-white dark:bg-gray-900 p-8 rounded-2xl shadow-sm hover:shadow-2xl border border-gray-200 dark:border-gray-800 transition-all duration-300 overflow-hidden"
              >
                {/* Gradient overlay on hover */}
                <div className={`absolute inset-0 bg-gradient-to-br ${useCase.color} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />
                
                <motion.div 
                  className={`w-14 h-14 bg-gradient-to-br ${useCase.color} rounded-xl flex items-center justify-center mb-6 shadow-lg`}
                  whileHover={{ rotate: 360, scale: 1.1 }}
                  transition={{ duration: 0.6 }}
                >
                  <useCase.icon className="w-7 h-7 text-white" />
                </motion.div>
                <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white group-hover:gradient-text transition-all">
                  {useCase.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                  {useCase.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Animated background elements */}
        <motion.div 
          className="absolute top-20 right-20 w-64 h-64 bg-indigo-500/10 dark:bg-indigo-500/5 rounded-full filter blur-3xl"
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 8, repeat: Infinity }}
        />
        <motion.div 
          className="absolute bottom-20 left-20 w-64 h-64 bg-violet-500/10 dark:bg-violet-500/5 rounded-full filter blur-3xl"
          animate={{ scale: [1.2, 1, 1.2], opacity: [0.5, 0.3, 0.5] }}
          transition={{ duration: 8, repeat: Infinity }}
        />
        
        {/* Floating particles */}
        <FloatingParticles count={6} variant="indigo" />
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-24 bg-white/50 dark:bg-gray-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
              How It <span className="gradient-text">Works</span>
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400">
              Get started in minutes, not hours
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-12 lg:gap-20">
            {/* For Founders */}
            <motion.div
              id="for-founders"
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative"
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-100 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/50 mb-6">
                <Target className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                  For Founders
                </span>
              </div>

              <div className="space-y-6">
                {[
                  {
                    step: '1',
                    title: 'Create a Test',
                    description: 'Upload your prototype link, add 3-5 questions, and choose your test type.'
                  },
                  {
                    step: '2',
                    title: 'Get Instant Responses',
                    description: 'Testers complete your test immediately. Watch responses arrive in real-time.'
                  },
                  {
                    step: '3',
                    title: 'Review AI Insights',
                    description: 'Get AI-generated summaries with key findings and actionable recommendations.'
                  }
                ].map((item, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    className="flex gap-4"
                  >
                    <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center text-white font-bold shadow-lg">
                      {item.step}
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                        {item.title}
                      </h4>
                      <p className="text-gray-600 dark:text-gray-400">
                        {item.description}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* For Testers */}
            <motion.div
              id="for-testers"
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative"
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-100 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800/50 mb-6">
                <Award className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                <span className="text-sm font-semibold text-violet-600 dark:text-violet-400">
                  For Testers
                </span>
              </div>

              <div className="space-y-6">
                {[
                  {
                    step: '1',
                    title: 'Browse Available Tests',
                    description: 'See available tests with clear time estimates and payouts.'
                  },
                  {
                    step: '2',
                    title: 'Complete Quick Tasks',
                    description: 'Answer questions or record your screen. Most tests take 1-10 minutes.'
                  },
                  {
                    step: '3',
                    title: 'Get Paid Instantly',
                    description: 'Earn $3-$60 per test. Payouts are instant after approval.'
                  }
                ].map((item, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    className="flex gap-4"
                  >
                    <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center text-white font-bold shadow-lg">
                      {item.step}
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                        {item.title}
                      </h4>
                      <p className="text-gray-600 dark:text-gray-400">
                        {item.description}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
              Loved by <span className="gradient-text">Founders & Testers</span>
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              See what our community has to say about their experience
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: 'Sarah Chen',
                role: 'Founder, TechFlow',
                avatar: '👩‍💼',
                rating: 5,
                text: 'SnappTest saved us weeks of scheduling calls. We got actionable feedback on our MVP in under an hour. Game changer for early-stage validation!',
                highlight: 'under an hour'
              },
              {
                name: 'Marcus Johnson',
                role: 'UX Designer, StartupCo',
                avatar: '👨‍🎨',
                rating: 5,
                text: 'The AI summaries are incredible. Instead of watching hours of recordings, I get key insights instantly. This is how user testing should be.',
                highlight: 'AI summaries'
              },
              {
                name: 'Emma Rodriguez',
                role: 'Professional Tester',
                avatar: '👩‍💻',
                rating: 5,
                text: 'I love the flexibility! I earn $200-400 extra per week testing products from home. The platform is super easy to use and payouts are instant.',
                highlight: '$200-400 extra'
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
                <Quote className="absolute top-6 right-6 w-8 h-8 text-indigo-200 dark:text-indigo-900/50 opacity-50" />
                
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
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6 text-lg">
                  "{testimonial.text}"
                </p>

                {/* Author */}
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-2xl shadow-lg">
                    {testimonial.avatar}
                  </div>
                  <div>
                    <div className="font-bold text-gray-900 dark:text-white">
                      {testimonial.name}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      {testimonial.role}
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

      {/* Comparison Section */}
      <section className="py-24 bg-white/50 dark:bg-gray-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
              Why <span className="gradient-text">SnappTest</span> Wins
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Compare us with traditional user testing methods
            </p>
          </motion.div>

          <div className="max-w-5xl mx-auto">
            <div className="overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-800 shadow-xl">
              {/* Table Header */}
              <div className="grid grid-cols-3 bg-gradient-primary text-white">
                <div className="p-3 sm:p-6 text-center text-xs sm:text-base font-semibold">Feature</div>
                <motion.div 
                  className="p-3 sm:p-6 text-center font-bold text-sm sm:text-lg border-x border-white/20"
                  whileHover={{ scale: 1.05 }}
                >
                  ✨ SnappTest
                </motion.div>
                <div className="p-3 sm:p-6 text-center text-xs sm:text-base font-semibold">Traditional Testing</div>
              </div>

              {/* Table Rows */}
              {[
                { feature: 'Time to Results', snapptest: '< 20 minutes', traditional: '2-4 weeks', winner: 'snapptest' },
                { feature: 'Cost per Test', snapptest: '$30-150', traditional: '$500-2000', winner: 'snapptest' },
                { feature: 'Scheduling', snapptest: 'None needed', traditional: 'Hours of coordination', winner: 'snapptest' },
                { feature: 'AI Summaries', snapptest: 'Included', traditional: 'Manual analysis', winner: 'snapptest' },
                { feature: 'Minimum Users', snapptest: '1 tester', traditional: '5-10 users', winner: 'snapptest' },
                { feature: 'Setup Time', snapptest: '5 minutes', traditional: '1-2 days', winner: 'snapptest' }
              ].map((row, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                  className={`grid grid-cols-3 ${index % 2 === 0 ? 'bg-gray-50 dark:bg-gray-900' : 'bg-white dark:bg-gray-950'}`}
                >
                  <div className="p-3 sm:p-6 font-medium text-sm sm:text-base text-gray-900 dark:text-white">
                    {row.feature}
                  </div>
                  <div className="p-3 sm:p-6 text-center border-x border-gray-200 dark:border-gray-800">
                    <div className="inline-flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-1 sm:py-2 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs sm:text-base font-semibold">
                      <Check className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                      <span className="whitespace-nowrap">{row.snapptest}</span>
                    </div>
                  </div>
                  <div className="p-3 sm:p-6 text-center text-gray-600 dark:text-gray-400">
                    <div className="inline-flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-1 sm:py-2 rounded-full bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 text-xs sm:text-base">
                      <X className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                      <span className="whitespace-nowrap">{row.traditional}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-24">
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
              Everything you need to know about SnappTest
            </p>
          </motion.div>

          <div className="space-y-4">
            {[
              {
                question: 'How quickly will I get results?',
                answer: 'Most tests receive their first responses within 5-10 minutes. Full results (5+ testers) typically arrive in under 20 minutes during business hours.'
              },
              {
                question: 'What types of tests can I run?',
                answer: 'You can test prototypes, live websites, mobile apps, design mockups, user flows, and more. Both moderated (with questions) and unmoderated tests are supported.'
              },
              {
                question: 'How do you ensure quality testers?',
                answer: 'All testers go through a vetting process and maintain quality scores. Low-performing testers are automatically removed from the platform.'
              },
              {
                question: 'How much does it cost?',
                answer: 'Tests start at $30 for 5 testers with text responses. Video screen recordings range from $60-150 depending on test length and complexity.'
              },
              {
                question: 'Can I target specific demographics?',
                answer: 'Yes! You can target by age, location, profession, tech experience, and more. This ensures you get feedback from your actual target audience.'
              },
              {
                question: 'How do testers get paid?',
                answer: 'Testers earn $3-60 per test depending on complexity and length. Payouts are processed instantly after the founder approves the submission.'
              }
            ].map((faq, index) => (
              <FAQItem key={index} faq={faq} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Highlight Section */}
      <section className="py-24 bg-gradient-to-br from-indigo-50 via-violet-50 to-blue-50 dark:from-gray-950 dark:via-indigo-950/20 dark:to-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6">
                Everything You Need to <span className="gradient-text">Validate Fast</span>
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400 mb-8">
                Stop wasting weeks on user research. Get the insights you need to build better products, faster.
              </p>

              <div className="space-y-4">
                {[
                  'No scheduling calls or coordinating calendars',
                  'Results in under 20 minutes, not weeks',
                  'AI-powered insights save hours of analysis',
                  'Pay per test - no subscriptions or commitments',
                  'Quality-vetted testers from your target audience',
                  'Video recordings with voice narration included'
                ].map((benefit, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                    className="flex items-start gap-3 group"
                  >
                    <motion.div
                      className="flex-shrink-0 w-6 h-6 rounded-full bg-gradient-primary flex items-center justify-center mt-0.5"
                      whileHover={{ scale: 1.2, rotate: 360 }}
                      transition={{ duration: 0.5 }}
                    >
                      <Check className="w-4 h-4 text-white" />
                    </motion.div>
                    <span className="text-gray-700 dark:text-gray-300 text-lg group-hover:text-gray-900 dark:group-hover:text-white transition-colors">
                      {benefit}
                    </span>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative"
            >
              {/* Decorative card stack effect */}
              <div className="relative">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className="absolute inset-0 bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-800"
                    style={{
                      zIndex: 3 - i,
                    }}
                    initial={{ rotate: 0, scale: 1 }}
                    whileInView={{ 
                      rotate: i * -3,
                      scale: 1 - i * 0.05,
                      y: i * 10,
                      x: i * 10
                    }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: i * 0.1 }}
                  />
                ))}
                
                <motion.div
                  className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 p-8 z-10"
                  whileHover={{ y: -5 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-16 h-16 rounded-full bg-gradient-primary flex items-center justify-center">
                      <Rocket className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-gray-900 dark:text-white">
                        Launch Faster
                      </div>
                      <div className="text-gray-600 dark:text-gray-400">
                        Ship with confidence
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 dark:text-gray-400">Time Saved</span>
                      <span className="font-bold text-green-600 dark:text-green-400">2-4 weeks</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 dark:text-gray-400">Cost Savings</span>
                      <span className="font-bold text-green-600 dark:text-green-400">80%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 dark:text-gray-400">Quality Score</span>
                      <span className="font-bold text-green-600 dark:text-green-400">4.9/5</span>
                    </div>
                  </div>

                  <motion.div 
                    className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-800"
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.6 }}
                  >
                    <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
                      <Sparkles className="w-5 h-5" />
                      <span className="font-semibold">AI-Powered Insights Included</span>
                    </div>
                  </motion.div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section with enhanced animations */}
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
        <FloatingParticles count={25} variant="white" />
        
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
                Ready to Get Instant Feedback?
              </h2>
            </motion.div>
            
            <motion.p
              className="text-xl md:text-2xl text-blue-100 mb-12 max-w-2xl mx-auto"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
            >
              Join thousands of founders and teams who ship better products with SnappTest
            </motion.p>

            {!user && (
              <motion.div
                className="flex flex-col sm:flex-row gap-4 justify-center"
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
                    href="/auth/signup"
                    className="group relative inline-flex items-center gap-2 px-10 py-5 text-lg font-bold text-indigo-600 bg-white rounded-xl shadow-2xl hover:shadow-3xl transition-all overflow-hidden"
                  >
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-indigo-50 to-transparent"
                      initial={{ x: '-100%' }}
                      whileHover={{ x: '100%' }}
                      transition={{ duration: 0.6 }}
                    />
                    <span className="relative z-10">Get Started for Free</span>
                    <ArrowRight className="relative z-10 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </motion.div>

                <motion.div
                  whileHover={{ scale: 1.05, y: -3 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Link
                    href="#how-it-works"
                    className="inline-flex items-center gap-2 px-10 py-5 text-lg font-semibold text-white border-2 border-white/30 rounded-xl hover:bg-white/10 hover:border-white/50 transition-all backdrop-blur-sm"
                  >
                    Learn How It Works
                  </Link>
                </motion.div>
              </motion.div>
            )}

            {/* Trust badges */}
            <motion.div
              className="mt-12 flex flex-wrap justify-center items-center gap-8 text-white/80"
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
                <span>2,000+ Users</span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 fill-white" />
                <span>4.9/5 Rating</span>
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
