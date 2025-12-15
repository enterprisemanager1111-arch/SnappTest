'use client'

import Link from 'next/link'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { ArrowRight, CheckCircle, DollarSign, Clock, Shield, Sparkles, Award, TrendingUp, Users, Zap, Star, Target, BarChart3, Smartphone, CreditCard, Video, MessageSquare, Trophy, ChevronDown, Play, Lock, Unlock, Globe, Wallet, CheckCheck, AlertCircle } from 'lucide-react'
import { motion } from 'framer-motion'
import { useState } from 'react'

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

const scaleIn = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.6,
      ease: "easeOut"
    }
  }
}

const slideInLeft = {
  hidden: { opacity: 0, x: -50 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.6
    }
  }
}

const slideInRight = {
  hidden: { opacity: 0, x: 50 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.6
    }
  }
}

export default function ForTesters() {
  const [openFaq, setOpenFaq] = useState<number | null>(null)

  const faqs = [
    {
      question: "How quickly do I get paid?",
      answer: "You receive payment instantly after your test is approved, typically within a few hours. We support multiple payout methods including Stripe Connect, PayPal, CashApp, and Venmo for your convenience."
    },
    {
      question: "Do I need any special equipment?",
      answer: "Most tests just require a smartphone or computer with internet access. For video tests, you'll need a microphone. Our platform is mobile-first, so you can complete most tests right from your phone."
    },
    {
      question: "How many tests can I do per day?",
      answer: "There's no limit! The number of tests available depends on your quality score, demographics, and test availability. Top-rated testers get priority access to new tests and higher-paying opportunities."
    },
    {
      question: "What happens if my test is rejected?",
      answer: "If a test doesn't meet quality standards, you'll receive feedback explaining why. Low-quality submissions may affect your quality score. We provide clear guidelines to help you succeed on future tests."
    },
    {
      question: "Can I test on my phone?",
      answer: "Absolutely! Our platform is designed mobile-first. Most Quick Pulse tests are perfect for mobile, and you can even record video walkthroughs directly from your smartphone."
    },
    {
      question: "How is my quality score calculated?",
      answer: "Your score is based on thoroughness, honesty, clarity of feedback, response time, and founder ratings. Higher scores unlock premium tests with better pay and give you priority access to new opportunities."
    }
  ]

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
                Earn <span className="font-bold text-violet-600 dark:text-violet-400">$3-$60 per test</span> by helping founders improve their products. 
                Most tests take just <span className="font-bold text-violet-600 dark:text-violet-400">1-10 minutes</span>. No experience needed.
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
                  description: 'Create your free account and complete a quick demographic questionnaire. Takes less than 2 minutes.',
                  details: [
                    'Quick 2-minute signup',
                    'Add your demographics',
                    'Set your availability',
                    'No screener competition'
                  ]
                },
                {
                  step: '2',
                  icon: Target,
                  title: 'Browse & Choose Tests',
                  description: 'Check your task feed for available tests. See clear time estimates and payouts before you start.',
                  details: [
                    'Clear payout amounts upfront',
                    'Estimated time shown',
                    'Pick tests you like',
                    'Mobile-friendly interface'
                  ]
                },
                {
                  step: '3',
                  icon: DollarSign,
                  title: 'Complete & Get Paid',
                  description: 'Answer questions, record feedback, or complete tasks. Get paid instantly after approval.',
                  details: [
                    'Fast approval process',
                    'Instant payouts',
                    'Build your quality rating',
                    'Multiple payment methods'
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
                  {index < 2 && (
                    <div className="hidden md:block absolute top-1/2 -right-4 transform -translate-y-1/2">
                      <ArrowRight className="w-8 h-8 text-violet-300 dark:text-violet-700" />
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Test Types - Detailed */}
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
                Three Types of <span className="gradient-text">Tests</span>
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400">
                Choose tests that fit your schedule and skills
              </p>
            </motion.div>

            <div className="grid lg:grid-cols-3 gap-8">
              {[
                {
                  type: 'Quick Pulse Test',
                  icon: Zap,
                  time: '1-3 minutes',
                  payout: '$3-$5',
                  description: 'Fast and simple surveys with 3-5 questions',
                  features: [
                    'Answer quick questions',
                    'First impressions',
                    'No video required',
                    'Perfect for mobile',
                    'Complete anywhere',
                    'Instant submission'
                  ],
                  color: 'from-yellow-500 to-orange-500',
                  badge: 'Fastest'
                },
                {
                  type: 'Video Walkthrough Test',
                  icon: Video,
                  time: '8-12 minutes',
                  payout: '$12-$15',
                  description: 'Record your screen and voice while testing',
                  features: [
                    'Screen recording',
                    'Think-aloud protocol',
                    'Navigate prototypes',
                    'Share detailed feedback',
                    'Audio commentary',
                    'Higher engagement'
                  ],
                  color: 'from-violet-500 to-purple-500',
                  badge: 'Most Popular',
                  popular: true
                },
                {
                  type: 'Deep-Dive Session',
                  icon: MessageSquare,
                  time: '30 minutes',
                  payout: '$40-$60',
                  description: 'One-on-one live session with founders',
                  features: [
                    'Live moderated call',
                    'Real-time discussion',
                    'Detailed Q&A',
                    'Scheduled or on-demand',
                    'Direct interaction',
                    'Premium payout'
                  ],
                  color: 'from-green-500 to-emerald-500',
                  badge: 'Highest Pay'
                }
              ].map((test, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  whileHover={{ y: -8, scale: 1.02 }}
                  className="relative"
                >
                  {test.badge && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10">
                      <span className={`px-4 py-1 text-xs font-bold text-white bg-gradient-to-r ${test.color} rounded-full shadow-lg`}>
                        {test.badge}
                      </span>
                    </div>
                  )}
                  <div className={`bg-white dark:bg-gray-900 p-8 rounded-2xl shadow-sm hover:shadow-2xl border transition-all duration-300 h-full ${
                    test.popular ? 'border-violet-500 dark:border-violet-500 ring-2 ring-violet-500/20' : 'border-gray-200 dark:border-gray-800'
                  }`}>
                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${test.color} flex items-center justify-center mb-6 shadow-lg`}>
                      <test.icon className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">
                      {test.type}
                    </h3>
                    <div className="flex items-baseline gap-2 mb-3">
                      <span className="text-4xl font-bold gradient-text">
                        {test.payout}
                      </span>
                      <span className="text-gray-600 dark:text-gray-400">per test</span>
                    </div>
                    <div className="flex items-center gap-2 mb-4 px-3 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg w-fit">
                      <Clock className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                      <span className="text-sm font-medium text-gray-900 dark:text-white">{test.time}</span>
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 mb-6 leading-relaxed">
                      {test.description}
                    </p>
                    <div className="space-y-3 pt-6 border-t border-gray-200 dark:border-gray-800">
                      <div className="font-semibold text-gray-900 dark:text-white text-sm mb-3">What you'll do:</div>
                      {test.features.map((feature, i) => (
                        <div key={i} className="flex items-start gap-3">
                          <CheckCheck className="w-5 h-5 text-violet-600 dark:text-violet-400 flex-shrink-0 mt-0.5" />
                          <span className="text-sm text-gray-600 dark:text-gray-400">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Earnings Calculation */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mt-12 bg-gradient-to-br from-violet-50 to-purple-50 dark:from-gray-900 dark:to-violet-950/30 p-8 md:p-12 rounded-3xl border border-violet-200 dark:border-violet-800/50"
            >
              <div className="grid md:grid-cols-2 gap-8 items-center">
                <div>
                  <BarChart3 className="w-12 h-12 text-violet-600 dark:text-violet-400 mb-4" />
                  <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                    Example Monthly Earnings
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">
                    Complete just a few tests per day and earn consistent income. 
                    Top performers earn even more with premium tests.
                  </p>
                </div>
                <div className="space-y-4">
                  {[
                    { label: '5 Quick Tests/day', value: '$75-$125/week', total: '$300-$500/mo' },
                    { label: '3 Video Tests/day', value: '$250-$315/week', total: '$1,000-$1,260/mo' },
                    { label: '1 Deep-Dive/day', value: '$280-$420/week', total: '$1,120-$1,680/mo' }
                  ].map((earning, i) => (
                    <div key={i} className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-violet-200 dark:border-violet-800/50">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-semibold text-gray-900 dark:text-white">{earning.label}</span>
                        <span className="text-sm text-violet-600 dark:text-violet-400 font-medium">{earning.value}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-2xl font-bold gradient-text">{earning.total}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Quality Score System */}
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
                Quality Score <span className="gradient-text">System</span>
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400">
                Higher quality = More opportunities + Better pay
              </p>
            </motion.div>

            <div className="grid lg:grid-cols-2 gap-12 items-center mb-16">
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={slideInLeft}
              >
                <div className="space-y-6">
                  {[
                    {
                      icon: Trophy,
                      title: 'What Affects Your Score',
                      items: [
                        'Thoroughness of feedback',
                        'Response clarity and honesty',
                        'Completion rate',
                        'Founder ratings',
                        'Response time'
                      ]
                    },
                    {
                      icon: Unlock,
                      title: 'Benefits of High Scores',
                      items: [
                        'Priority access to new tests',
                        'Higher-paying premium tests',
                        'More test opportunities',
                        'Featured tester badge',
                        'Faster approval times'
                      ]
                    }
                  ].map((section, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: index * 0.2 }}
                      className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-200 dark:border-gray-800"
                    >
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center">
                          <section.icon className="w-5 h-5 text-white" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                          {section.title}
                        </h3>
                      </div>
                      <ul className="space-y-3">
                        {section.items.map((item, i) => (
                          <li key={i} className="flex items-start gap-3">
                            <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                            <span className="text-gray-600 dark:text-gray-400">{item}</span>
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={slideInRight}
                className="relative"
              >
                <div className="bg-gradient-to-br from-violet-50 to-purple-50 dark:from-gray-900 dark:to-violet-950/30 p-8 rounded-3xl border border-violet-200 dark:border-violet-800/50">
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-8 text-center">
                    Score Tiers
                  </h3>
                  <div className="space-y-4">
                    {[
                      {
                        tier: 'Elite',
                        range: '95-100',
                        color: 'from-yellow-400 to-orange-500',
                        perks: ['Premium tests', 'Priority queue', 'Bonus opportunities'],
                        icon: Trophy
                      },
                      {
                        tier: 'Expert',
                        range: '85-94',
                        color: 'from-violet-500 to-purple-500',
                        perks: ['Advanced tests', 'Fast approval', 'Featured badge'],
                        icon: Star
                      },
                      {
                        tier: 'Pro',
                        range: '75-84',
                        color: 'from-blue-500 to-cyan-500',
                        perks: ['Standard tests', 'Regular access', 'Good standing'],
                        icon: Award
                      },
                      {
                        tier: 'Starter',
                        range: '0-74',
                        color: 'from-gray-400 to-gray-500',
                        perks: ['Basic tests', 'Building reputation', 'Learning phase'],
                        icon: Target
                      }
                    ].map((tier, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.4, delay: index * 0.1 }}
                        whileHover={{ scale: 1.02 }}
                        className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-800 hover:border-violet-300 dark:hover:border-violet-700 transition-all"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${tier.color} flex items-center justify-center`}>
                              <tier.icon className="w-5 h-5 text-white" />
                            </div>
                            <div>
                              <div className="font-bold text-gray-900 dark:text-white">{tier.tier}</div>
                              <div className="text-sm text-gray-600 dark:text-gray-400">Score: {tier.range}</div>
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {tier.perks.map((perk, i) => (
                            <span key={i} className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded-full text-gray-700 dark:text-gray-300">
                              {perk}
                            </span>
                          ))}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="bg-gradient-to-br from-violet-600 to-purple-600 p-8 rounded-2xl text-white text-center"
            >
              <TrendingUp className="w-12 h-12 mx-auto mb-4" />
              <h3 className="text-2xl font-bold mb-3">
                Improve Your Score Over Time
              </h3>
              <p className="text-violet-100 max-w-2xl mx-auto">
                Every high-quality test you complete boosts your score. Maintain excellence to unlock 
                premium opportunities with higher payouts. Most testers reach Pro tier within their first 10 tests!
              </p>
            </motion.div>
          </div>
        </section>

        {/* Payout Methods */}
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
                Fast & <span className="gradient-text">Flexible Payouts</span>
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400">
                Choose your preferred payment method and get paid instantly
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
              {[
                {
                  name: 'Stripe Connect',
                  icon: CreditCard,
                  description: 'Direct to bank account',
                  features: ['Instant transfer', 'Secure', 'Global'],
                  color: 'from-blue-500 to-blue-600'
                },
                {
                  name: 'PayPal',
                  icon: Wallet,
                  description: 'Easy and reliable',
                  features: ['Fast payout', 'Trusted', 'Worldwide'],
                  color: 'from-indigo-500 to-indigo-600'
                },
                {
                  name: 'CashApp',
                  icon: DollarSign,
                  description: 'Quick mobile payments',
                  features: ['Mobile-first', 'Instant', 'US only'],
                  color: 'from-green-500 to-green-600'
                },
                {
                  name: 'Venmo',
                  icon: Zap,
                  description: 'Social payments',
                  features: ['Popular', 'Fast', 'US only'],
                  color: 'from-cyan-500 to-cyan-600'
                }
              ].map((method, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  whileHover={{ y: -5, scale: 1.02 }}
                  className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 hover:border-violet-300 dark:hover:border-violet-700 hover:shadow-xl transition-all"
                >
                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${method.color} flex items-center justify-center mb-4 shadow-lg`}>
                    <method.icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                    {method.name}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
                    {method.description}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {method.features.map((feature, i) => (
                      <span key={i} className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded-full text-gray-700 dark:text-gray-300">
                        {feature}
                      </span>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-gray-900 dark:to-emerald-950/30 p-8 rounded-2xl border border-green-200 dark:border-emerald-800/50"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center flex-shrink-0">
                  <Clock className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    Instant Availability After Approval
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                    Once your test is approved (typically within a few hours), your earnings are instantly 
                    available for withdrawal. No waiting weeks for payment cycles. Your money, your schedule.
                  </p>
                </div>
              </div>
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
                Why Testers <span className="gradient-text">Love Us</span>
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
                  description: 'Get paid immediately after your test is approved. No waiting weeks for payment cycles.',
                  gradient: 'from-green-500 to-emerald-500'
                },
                {
                  icon: Clock,
                  title: 'Flexible Schedule',
                  description: 'Work whenever you want. Complete tests on your schedule, from anywhere in the world.',
                  gradient: 'from-blue-500 to-cyan-500'
                },
                {
                  icon: Shield,
                  title: 'Fair & Transparent',
                  description: 'Clear payouts shown upfront. Quality-based rating system. No hidden fees or surprises.',
                  gradient: 'from-violet-500 to-purple-500'
                },
                {
                  icon: Smartphone,
                  title: 'Mobile-First Design',
                  description: 'Complete most tests right from your phone. Our platform is optimized for mobile testing.',
                  gradient: 'from-pink-500 to-rose-500'
                },
                {
                  icon: Sparkles,
                  title: 'No Experience Needed',
                  description: 'No special skills required. Just share your honest opinions about products and apps.',
                  gradient: 'from-yellow-500 to-orange-500'
                },
                {
                  icon: TrendingUp,
                  title: 'Grow Your Earnings',
                  description: 'Higher quality scores unlock better-paying tests and priority access to new opportunities.',
                  gradient: 'from-indigo-500 to-purple-500'
                },
                {
                  icon: Users,
                  title: 'No Screener Competition',
                  description: 'Unlike other platforms, we match you directly with relevant tests. No competing for slots.',
                  gradient: 'from-cyan-500 to-blue-500'
                },
                {
                  icon: Award,
                  title: 'Make Real Impact',
                  description: 'Your feedback directly influences real products. See your suggestions implemented.',
                  gradient: 'from-violet-500 to-indigo-500'
                },
                {
                  icon: Globe,
                  title: 'Global Community',
                  description: 'Join testers from around the world. Test products from diverse industries and startups.',
                  gradient: 'from-teal-500 to-green-500'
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
                  { text: 'Computer or smartphone', icon: Smartphone },
                  { text: 'Stable internet connection', icon: Globe },
                  { text: 'Ability to communicate in English', icon: MessageSquare },
                  { text: 'Microphone (for video tests)', icon: Video },
                  { text: '18+ years old', icon: Shield },
                  { text: 'Honest, thoughtful feedback', icon: Star }
                ].map((req, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: i * 0.1 }}
                    className="flex items-start gap-3 p-4 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center flex-shrink-0">
                      <req.icon className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-lg text-gray-700 dark:text-gray-300 mt-2">{req.text}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Testimonials */}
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
                What Testers <span className="gradient-text">Say</span>
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400">
                Real feedback from our tester community
              </p>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  name: 'Sarah M.',
                  role: 'College Student',
                  avatar: '👩‍🎓',
                  rating: 5,
                  text: 'Perfect for earning coffee money between classes! The quick tests are so easy to do on my phone, and I love getting paid instantly.',
                  earnings: '$450/mo average'
                },
                {
                  name: 'James K.',
                  role: 'Remote Worker',
                  avatar: '👨‍💻',
                  rating: 5,
                  text: 'Way better than other testing platforms. No competing for screeners, clear payouts, and the quality system actually rewards good work.',
                  earnings: '$800/mo average'
                },
                {
                  name: 'Maria R.',
                  role: 'Stay-at-Home Parent',
                  avatar: '👩‍👧',
                  rating: 5,
                  text: 'I can do this while my kids nap or after bedtime. The flexibility is amazing and the extra income really helps our family budget.',
                  earnings: '$600/mo average'
                }
              ].map((testimonial, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  whileHover={{ y: -5 }}
                  className="bg-white dark:bg-gray-900 p-8 rounded-2xl shadow-sm hover:shadow-xl border border-gray-200 dark:border-gray-800 transition-all"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-violet-400 to-purple-600 flex items-center justify-center text-3xl">
                      {testimonial.avatar}
                    </div>
                    <div>
                      <div className="font-bold text-gray-900 dark:text-white">{testimonial.name}</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">{testimonial.role}</div>
                    </div>
                  </div>
                  <div className="flex gap-1 mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                    "{testimonial.text}"
                  </p>
                  <div className="pt-4 border-t border-gray-200 dark:border-gray-800">
                    <span className="text-sm font-semibold text-violet-600 dark:text-violet-400">
                      {testimonial.earnings}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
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
                Everything you need to know about testing
              </p>
            </motion.div>

            <div className="space-y-4">
              {faqs.map((faq, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.05 }}
                  className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden"
                >
                  <button
                    onClick={() => setOpenFaq(openFaq === index ? null : index)}
                    className="w-full px-8 py-6 text-left flex items-center justify-between gap-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    <span className="font-semibold text-lg text-gray-900 dark:text-white">
                      {faq.question}
                    </span>
                    <motion.div
                      animate={{ rotate: openFaq === index ? 180 : 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <ChevronDown className="w-6 h-6 text-violet-600 dark:text-violet-400 flex-shrink-0" />
                    </motion.div>
                  </button>
                  <motion.div
                    initial={false}
                    animate={{
                      height: openFaq === index ? 'auto' : 0,
                      opacity: openFaq === index ? 1 : 0
                    }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="px-8 pb-6 text-gray-600 dark:text-gray-400 leading-relaxed">
                      {faq.answer}
                    </div>
                  </motion.div>
                </motion.div>
              ))}
            </div>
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
                  whileHover={{ scale: 1.05 }}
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
                Ready to Start Earning?
              </h2>
              <p className="text-xl text-violet-100 mb-10 max-w-2xl mx-auto">
                Join thousands of testers already earning money for their opinions. 
                Sign up free in 2 minutes and start your first test today.
              </p>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="mb-8"
              >
                <Link
                  href="/auth/signup?role=tester"
                  className="inline-flex items-center gap-2 px-8 py-4 text-lg font-semibold text-violet-600 bg-white rounded-xl hover:bg-gray-50 shadow-xl hover:shadow-2xl transition-all"
                >
                  Create Free Account
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </motion.div>
              <p className="text-violet-200 text-sm">
                No credit card required • Get started in 2 minutes • Cancel anytime
              </p>
            </motion.div>
          </div>
        </section>
      </div>
      <Footer />
    </>
  )
}
