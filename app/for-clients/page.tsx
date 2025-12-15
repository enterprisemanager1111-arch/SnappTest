'use client'

import Link from 'next/link'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { ArrowRight, CheckCircle, Zap, Shield, BarChart3, Users, Clock, Target, MessageSquare, TrendingUp, Sparkles, Award, Star, DollarSign } from 'lucide-react'
import { motion } from 'framer-motion'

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

export default function ForClients() {
  return (
    <>
      <Navbar />
      <div className="min-h-screen pt-16 md:pt-18">
        {/* Hero Section */}
        <section className="relative pt-20 pb-32 overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial="hidden"
              animate="visible"
              variants={containerVariants}
              className="text-center max-w-4xl mx-auto"
            >
              {/* Badge */}
              <motion.div variants={itemVariants} className="flex justify-center mb-6">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/50">
                  <Target className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                    For Founders & Product Teams
                  </span>
                </div>
              </motion.div>

              {/* Heading */}
              <motion.h1
                variants={itemVariants}
                className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6"
              >
                <span className="bg-gradient-to-r from-gray-900 via-indigo-900 to-gray-900 dark:from-white dark:via-indigo-200 dark:to-white bg-clip-text text-transparent">
                  Get User Feedback
                </span>
                <br />
                <span className="gradient-text">
                  In Minutes, Not Days
                </span>
              </motion.h1>

              {/* Description */}
              <motion.p
                variants={itemVariants}
                className="text-xl md:text-2xl text-gray-600 dark:text-gray-400 mb-10 max-w-3xl mx-auto leading-relaxed"
              >
                Stop waiting for user research. Get instant, actionable insights from real users 
                to validate your ideas, fix UX issues, and ship better products.
              </motion.p>

              {/* CTA Button */}
              <motion.div
                variants={itemVariants}
                className="flex justify-center mb-12"
              >
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Link
                    href="/auth/signup?role=founder"
                    className="group inline-flex items-center gap-2 px-8 py-4 text-lg font-semibold text-white bg-gradient-primary hover:bg-gradient-primary-hover rounded-xl shadow-lg hover:shadow-xl transition-all"
                  >
                    Start Testing for Free
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </motion.div>
              </motion.div>

              {/* Social Proof */}
              <motion.div
                variants={itemVariants}
                className="flex items-center justify-center gap-6 text-sm text-gray-600 dark:text-gray-400"
              >
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  ))}
                  <span className="ml-2 font-medium">
                    <span className="text-gray-900 dark:text-white font-semibold">4.9/5</span> average rating
                  </span>
                </div>
              </motion.div>
            </motion.div>
          </div>

          {/* Decorative elements */}
          <div className="absolute top-1/2 left-10 w-72 h-72 bg-indigo-500/10 dark:bg-indigo-500/5 rounded-full filter blur-3xl -z-10" />
          <div className="absolute bottom-0 right-10 w-72 h-72 bg-violet-500/10 dark:bg-violet-500/5 rounded-full filter blur-3xl -z-10" />
        </section>

        {/* How It Works */}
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
                Simple <span className="gradient-text">3-Step Process</span>
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400">
                From idea to insights in under 30 minutes
              </p>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  step: '1',
                  icon: Target,
                  title: 'Create Your Test',
                  description: 'Share your prototype link, define 3-5 key questions, and set your budget. Takes less than 5 minutes to set up.',
                  details: [
                    'Figma, InVision, live website - any link works',
                    'Choose between video or written feedback',
                    'Target specific demographics if needed'
                  ]
                },
                {
                  step: '2',
                  icon: Users,
                  title: 'Get Real Responses',
                  description: 'Our community of vetted testers starts testing immediately. Watch responses come in real-time.',
                  details: [
                    '5+ responses in under 20 minutes',
                    'Quality-scored testers only',
                    'Automatic spam detection'
                  ]
                },
                {
                  step: '3',
                  icon: BarChart3,
                  title: 'Review AI Insights',
                  description: 'Get instant AI-powered summaries highlighting key patterns, friction points, and actionable recommendations.',
                  details: [
                    'Key findings auto-extracted',
                    'Common patterns identified',
                    'Prioritized action items'
                  ]
                }
              ].map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="relative"
                >
                  <div className="bg-white dark:bg-gray-900 p-8 rounded-2xl shadow-sm hover:shadow-xl border border-gray-200 dark:border-gray-800 transition-all duration-300 h-full">
                    <div className="flex items-center gap-4 mb-6">
                      <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center text-white font-bold shadow-lg text-xl">
                        {item.step}
                      </div>
                      <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500 to-violet-500 flex items-center justify-center shadow-lg">
                        <item.icon className="w-7 h-7 text-white" />
                      </div>
                    </div>
                    <h3 className="text-2xl font-bold mb-3 text-gray-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
                      {item.description}
                    </p>
                    <ul className="space-y-2">
                      {item.details.map((detail, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                          <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                          <span>{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Key Benefits */}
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
                Why Founders <span className="gradient-text">Love Us</span>
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400">
                Everything you need to validate and improve your product
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                {
                  icon: Zap,
                  title: 'Lightning Fast',
                  description: 'Get feedback in 20 minutes instead of 2 weeks. Perfect for agile teams and rapid iteration.',
                  gradient: 'from-yellow-500 to-orange-500'
                },
                {
                  icon: DollarSign,
                  title: 'Affordable Pricing',
                  description: 'Start at $15 per test. No monthly fees, no subscriptions. Only pay for the tests you run.',
                  gradient: 'from-green-500 to-emerald-500'
                },
                {
                  icon: Shield,
                  title: 'Quality Guaranteed',
                  description: 'All testers are vetted and quality-scored. Get meaningful feedback from engaged users.',
                  gradient: 'from-blue-500 to-cyan-500'
                },
                {
                  icon: MessageSquare,
                  title: 'Rich Feedback',
                  description: 'Video recordings, written responses, and screenshots. See exactly how users interact.',
                  gradient: 'from-violet-500 to-purple-500'
                },
                {
                  icon: BarChart3,
                  title: 'AI-Powered Insights',
                  description: 'Automatic summaries identify patterns and prioritize issues. Save hours of analysis time.',
                  gradient: 'from-pink-500 to-rose-500'
                },
                {
                  icon: Clock,
                  title: 'No Scheduling Hassle',
                  description: 'No calendar invites, no no-shows. Tests get completed automatically, on your timeline.',
                  gradient: 'from-indigo-500 to-blue-500'
                }
              ].map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  whileHover={{ y: -5 }}
                  className="group relative bg-white dark:bg-gray-900 p-8 rounded-2xl shadow-sm hover:shadow-xl border border-gray-200 dark:border-gray-800 transition-all duration-300"
                >
                  <div className={`w-14 h-14 bg-gradient-to-br ${feature.gradient} rounded-xl flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                    <feature.icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                    {feature.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Use Cases */}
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
                Perfect For <span className="gradient-text">Every Stage</span>
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400">
                From MVP to scale, get the feedback you need
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 gap-8">
              {[
                {
                  icon: Sparkles,
                  title: 'Pre-Launch Validation',
                  description: 'Test your MVP or prototype before investing in development. Validate core concepts and identify deal-breakers early.',
                  useCases: ['Concept validation', 'Feature prioritization', 'User flow testing']
                },
                {
                  icon: Target,
                  title: 'UX Optimization',
                  description: 'Find and fix friction points in your user experience. Identify confusing elements and improve conversion.',
                  useCases: ['Usability testing', 'Navigation issues', 'Conversion optimization']
                },
                {
                  icon: TrendingUp,
                  title: 'Feature Development',
                  description: 'Test new features before launch. Get early feedback to refine and improve before full rollout.',
                  useCases: ['New feature testing', 'A/B test validation', 'Beta feedback']
                },
                {
                  icon: Award,
                  title: 'Competitor Analysis',
                  description: 'See how users react to competitor products. Identify opportunities and validate your positioning.',
                  useCases: ['Market research', 'Competitive positioning', 'Feature comparison']
                }
              ].map((useCase, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="bg-white dark:bg-gray-900 p-8 rounded-2xl shadow-sm hover:shadow-xl border border-gray-200 dark:border-gray-800 transition-all duration-300"
                >
                  <div className="flex items-start gap-4 mb-6">
                    <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center flex-shrink-0">
                      <useCase.icon className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">
                        {useCase.title}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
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
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Preview */}
        <section className="py-24">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center mb-12"
            >
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
                Simple, <span className="gradient-text">Transparent Pricing</span>
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400">
                No subscriptions. Only pay for the tests you run.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-900 dark:to-indigo-950/30 p-8 md:p-12 rounded-3xl border border-indigo-200 dark:border-indigo-800/50"
            >
              <div className="text-center mb-8">
                <div className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white mb-2">
                  $3-$15<span className="text-2xl text-gray-600 dark:text-gray-400">/tester</span>
                </div>
                <p className="text-gray-600 dark:text-gray-400">
                  Choose how many testers you need (minimum 5)
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-6 mb-8">
                <div className="bg-white dark:bg-gray-900 p-6 rounded-xl">
                  <h4 className="font-bold text-gray-900 dark:text-white mb-3">Quick Tests</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Simple questions, 1-3 minutes</p>
                  <div className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">$3/tester</div>
                </div>
                <div className="bg-white dark:bg-gray-900 p-6 rounded-xl">
                  <h4 className="font-bold text-gray-900 dark:text-white mb-3">In-Depth Tests</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Video + detailed feedback, 10+ min</p>
                  <div className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">$15/tester</div>
                </div>
              </div>

              <ul className="space-y-3 mb-8">
                {[
                  'No monthly fees or subscriptions',
                  'AI-powered insights included',
                  'Unlimited revisions to tests',
                  'Quality guarantee on all responses',
                  'Export and share results'
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
                    <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="text-center">
                <Link
                  href="/auth/signup?role=founder"
                  className="inline-flex items-center gap-2 px-8 py-4 text-lg font-semibold text-white bg-gradient-primary hover:bg-gradient-primary-hover rounded-xl shadow-lg hover:shadow-xl transition-all"
                >
                  Start Your First Test
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </div>
            </motion.div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="relative py-24 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500 via-indigo-600 to-violet-600 opacity-90" />
          <div className="absolute inset-0">
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-white/10 rounded-full filter blur-3xl" />
            <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-white/10 rounded-full filter blur-3xl" />
          </div>
          
          <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
                Ready to Build Better Products?
              </h2>
              <p className="text-xl text-blue-100 mb-10 max-w-2xl mx-auto">
                Join hundreds of founders who ship faster with real user insights.
              </p>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Link
                  href="/auth/signup?role=founder"
                  className="inline-flex items-center gap-2 px-8 py-4 text-lg font-semibold text-indigo-600 bg-white rounded-xl hover:bg-gray-50 shadow-xl hover:shadow-2xl transition-all"
                >
                  Get Started for Free
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </motion.div>
            </motion.div>
          </div>
        </section>
      </div>
      <Footer />
    </>
  )
}
