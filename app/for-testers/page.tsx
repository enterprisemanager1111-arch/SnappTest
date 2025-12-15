'use client'

import Link from 'next/link'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { ArrowRight, CheckCircle, DollarSign, Clock, Shield, Sparkles, Award, TrendingUp, Users, Zap, Star, Target, BarChart3 } from 'lucide-react'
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

export default function ForTesters() {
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
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-50 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800/50">
                  <Award className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                  <span className="text-sm font-semibold text-violet-600 dark:text-violet-400">
                    For User Testers
                  </span>
                </div>
              </motion.div>

              {/* Heading */}
              <motion.h1
                variants={itemVariants}
                className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6"
              >
                <span className="bg-gradient-to-r from-gray-900 via-violet-900 to-gray-900 dark:from-white dark:via-violet-200 dark:to-white bg-clip-text text-transparent">
                  Get Paid to Share
                </span>
                <br />
                <span className="gradient-text">
                  Your Honest Opinion
                </span>
              </motion.h1>

              {/* Description */}
              <motion.p
                variants={itemVariants}
                className="text-xl md:text-2xl text-gray-600 dark:text-gray-400 mb-10 max-w-3xl mx-auto leading-relaxed"
              >
                Earn $3-$60 per test by helping founders improve their products. 
                Most tests take just 1-10 minutes. No experience needed.
              </motion.p>

              {/* CTA Button */}
              <motion.div
                variants={itemVariants}
                className="flex justify-center mb-12"
              >
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Link
                    href="/auth/signup?role=tester"
                    className="group inline-flex items-center gap-2 px-8 py-4 text-lg font-semibold text-white bg-gradient-to-br from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 rounded-xl shadow-lg hover:shadow-xl transition-all"
                  >
                    Start Earning Today
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </motion.div>
              </motion.div>

              {/* Social Proof */}
              <motion.div
                variants={itemVariants}
                className="flex flex-col sm:flex-row items-center justify-center gap-6 text-sm text-gray-600 dark:text-gray-400"
              >
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-2">
                    {[1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-400 to-purple-600 border-2 border-white dark:border-gray-950"
                      />
                    ))}
                  </div>
                  <span className="font-medium">
                    <span className="text-gray-900 dark:text-white font-semibold">1,000+</span> active testers
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  ))}
                  <span className="ml-2 font-medium">
                    <span className="text-gray-900 dark:text-white font-semibold">4.8/5</span> tester rating
                  </span>
                </div>
              </motion.div>
            </motion.div>
          </div>

          {/* Decorative elements */}
          <div className="absolute top-1/2 left-10 w-72 h-72 bg-violet-500/10 dark:bg-violet-500/5 rounded-full filter blur-3xl -z-10" />
          <div className="absolute bottom-0 right-10 w-72 h-72 bg-purple-500/10 dark:bg-purple-500/5 rounded-full filter blur-3xl -z-10" />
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
                How It <span className="gradient-text">Works</span>
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400">
                Start earning in three simple steps
              </p>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  step: '1',
                  icon: Users,
                  title: 'Sign Up & Complete Profile',
                  description: 'Create your free account and tell us about yourself. Takes less than 2 minutes to get started.',
                  details: [
                    'Quick 2-minute signup',
                    'Add your demographics',
                    'Set your availability'
                  ]
                },
                {
                  step: '2',
                  icon: Target,
                  title: 'Browse & Choose Tests',
                  description: 'See available tests with clear time estimates and payouts. Pick the ones that interest you.',
                  details: [
                    'Clear payout amounts',
                    'Estimated time shown',
                    'Pick tests you like'
                  ]
                },
                {
                  step: '3',
                  icon: DollarSign,
                  title: 'Complete & Get Paid',
                  description: 'Answer questions or record your feedback. Get paid instantly after approval.',
                  details: [
                    'Fast approval process',
                    'Instant payouts',
                    'Build your rating'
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
                      <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center text-white font-bold shadow-lg text-xl">
                        {item.step}
                      </div>
                      <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center shadow-lg">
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

        {/* Earning Potential */}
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
                Your <span className="gradient-text">Earning Potential</span>
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400">
                Flexible earnings based on test complexity
              </p>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-8 mb-12">
              {[
                {
                  type: 'Quick Tests',
                  time: '1-3 minutes',
                  payout: '$3-$5',
                  description: 'Simple surveys and first impressions',
                  icon: Zap
                },
                {
                  type: 'Standard Tests',
                  time: '5-10 minutes',
                  payout: '$10-$20',
                  description: 'Task completion with written feedback',
                  icon: Target,
                  popular: true
                },
                {
                  type: 'In-Depth Tests',
                  time: '15-30 minutes',
                  payout: '$30-$60',
                  description: 'Video recording and detailed responses',
                  icon: Award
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
                  {item.popular && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10">
                      <span className="px-4 py-1 text-xs font-bold text-white bg-gradient-to-r from-violet-600 to-purple-600 rounded-full shadow-lg">
                        Most Popular
                      </span>
                    </div>
                  )}
                  <div className={`bg-white dark:bg-gray-900 p-8 rounded-2xl shadow-sm hover:shadow-xl border transition-all duration-300 h-full ${
                    item.popular ? 'border-violet-500 dark:border-violet-500 ring-2 ring-violet-500/20' : 'border-gray-200 dark:border-gray-800'
                  }`}>
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center mb-6 shadow-lg">
                      <item.icon className="w-7 h-7 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">
                      {item.type}
                    </h3>
                    <div className="flex items-baseline gap-2 mb-3">
                      <span className="text-3xl font-bold text-violet-600 dark:text-violet-400">
                        {item.payout}
                      </span>
                      <span className="text-gray-600 dark:text-gray-400">per test</span>
                    </div>
                    <div className="flex items-center gap-2 mb-4 text-sm text-gray-600 dark:text-gray-400">
                      <Clock className="w-4 h-4" />
                      <span>{item.time}</span>
                    </div>
                    <p className="text-gray-600 dark:text-gray-400">
                      {item.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="bg-gradient-to-br from-violet-50 to-purple-50 dark:from-gray-900 dark:to-violet-950/30 p-8 md:p-12 rounded-3xl border border-violet-200 dark:border-violet-800/50 text-center"
            >
              <TrendingUp className="w-12 h-12 text-violet-600 dark:text-violet-400 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
                Earn More with Higher Quality Scores
              </h3>
              <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                Provide high-quality feedback to build your rating. Top-rated testers get 
                access to premium tests with higher payouts and priority access to new tests.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Key Benefits */}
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
                Why Testers <span className="gradient-text">Choose Us</span>
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400">
                The best platform for earning money with user testing
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                {
                  icon: DollarSign,
                  title: 'Instant Payouts',
                  description: 'Get paid immediately after your test is approved. No waiting weeks for payment.',
                  gradient: 'from-green-500 to-emerald-500'
                },
                {
                  icon: Clock,
                  title: 'Flexible Schedule',
                  description: 'Work whenever you want. Complete tests on your schedule, from anywhere.',
                  gradient: 'from-blue-500 to-cyan-500'
                },
                {
                  icon: Shield,
                  title: 'Fair & Transparent',
                  description: 'Clear payouts shown upfront. Quality-based rating system. No hidden fees.',
                  gradient: 'from-violet-500 to-purple-500'
                },
                {
                  icon: Sparkles,
                  title: 'Easy Tasks',
                  description: 'No special skills required. Just share your honest opinions about products.',
                  gradient: 'from-yellow-500 to-orange-500'
                },
                {
                  icon: TrendingUp,
                  title: 'Build Your Rating',
                  description: 'Higher quality scores unlock better-paying tests and priority access.',
                  gradient: 'from-pink-500 to-rose-500'
                },
                {
                  icon: Award,
                  title: 'Help Build Products',
                  description: 'Your feedback directly impacts real products. See your influence in action.',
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

        {/* Requirements */}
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
                What You <span className="gradient-text">Need</span>
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400">
                Simple requirements to get started
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-white dark:bg-gray-900 p-8 md:p-12 rounded-3xl shadow-sm border border-gray-200 dark:border-gray-800"
            >
              <div className="grid md:grid-cols-2 gap-6">
                {[
                  'Computer or smartphone',
                  'Stable internet connection',
                  'Ability to communicate in English',
                  'Microphone (for video tests)',
                  '18+ years old',
                  'Honest, thoughtful feedback'
                ].map((req, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <CheckCircle className="w-6 h-6 text-violet-500 flex-shrink-0 mt-0.5" />
                    <span className="text-lg text-gray-700 dark:text-gray-300">{req}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Stats */}
        <section className="py-20 bg-white/50 dark:bg-gray-900/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {[
                { icon: Users, value: '1,000+', label: 'Active Testers' },
                { icon: Target, value: '10,000+', label: 'Tests Completed' },
                { icon: DollarSign, value: '$500K+', label: 'Paid to Testers' },
                { icon: Clock, value: '< 24h', label: 'Average Payout Time' }
              ].map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="text-center"
                >
                  <div className="inline-flex items-center justify-center w-12 h-12 mb-4 rounded-xl bg-gradient-to-br from-violet-600 to-purple-600 text-white">
                    <stat.icon className="w-6 h-6" />
                  </div>
                  <div className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-2">
                    {stat.value}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    {stat.label}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="relative py-24 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-violet-500 via-purple-600 to-indigo-600 opacity-90" />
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
                Start Earning Today
              </h2>
              <p className="text-xl text-violet-100 mb-10 max-w-2xl mx-auto">
                Join our community of testers and start earning money for your opinions. Sign up free in 2 minutes.
              </p>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Link
                  href="/auth/signup?role=tester"
                  className="inline-flex items-center gap-2 px-8 py-4 text-lg font-semibold text-violet-600 bg-white rounded-xl hover:bg-gray-50 shadow-xl hover:shadow-2xl transition-all"
                >
                  Create Free Account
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
