'use client'

import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { ArrowRight, CheckCircle, Users, Shield, Zap, Star, TrendingUp, Clock, DollarSign, MessageSquare, BarChart3, Target, Award, Rocket, Brain, Globe, ChevronDown, Check, X } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

// FAQ Item Component
function FAQItem({ faq, index }: { faq: { question: string; answer: string }; index: number }) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-5 text-left flex items-center justify-between gap-4 hover:bg-muted/50 transition-colors"
      >
        <span className="font-semibold text-foreground">
          {faq.question}
        </span>
        <ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      {isOpen && (
        <div className="px-5 pb-5 text-muted-foreground">
          {faq.answer}
        </div>
      )}
    </div>
  )
}

export default function Home() {
  const { user, profile } = useAuth()

  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-16">
        {/* Hero Section */}
        <section className="py-20 lg:py-32">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-4xl mx-auto">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
                <Zap className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-primary">
                  Real Feedback in Minutes
                </span>
              </div>

              {/* Heading */}
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-foreground mb-6">
                Real Human Feedback{' '}
                <span className="gradient-text">in Minutes</span>
              </h1>

              {/* Description */}
              <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
                Get instant UX insights from real users. No scheduling. No delays.
                Just fast, actionable feedback on your prototypes and products.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row justify-center gap-4 mb-12">
                {user ? (
                  <Button size="xl" variant="gradient" asChild>
                    <Link href={profile?.role === 'founder' ? '/founder/dashboard' : '/marketplace'}>
                      {profile?.role === 'founder' ? 'Go to Dashboard' : 'Browse Tests'}
                      <ArrowRight className="w-5 h-5" />
                    </Link>
                  </Button>
                ) : (
                  <>
                    <Button size="xl" variant="gradient" asChild>
                      <Link href="/auth/signup?role=founder">
                        Get Instant Feedback
                        <ArrowRight className="w-5 h-5" />
                      </Link>
                    </Button>
                    <Button size="xl" variant="outline" asChild>
                      <Link href="/auth/signup?role=tester">
                        Earn as a Tester
                        <ArrowRight className="w-5 h-5" />
                      </Link>
                    </Button>
                  </>
                )}
              </div>

              {/* Social Proof */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-2">
                    {[1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-violet-600 border-2 border-background"
                      />
                    ))}
                  </div>
                  <span>
                    <span className="font-semibold text-foreground">2,000+</span> happy users
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  ))}
                  <span className="ml-2">
                    <span className="font-semibold text-foreground">4.9/5</span> rating
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 bg-muted/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                Why Choose <span className="gradient-text">SnappTest</span>?
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Everything you need to get fast, actionable feedback from real users
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  icon: Zap,
                  title: 'Lightning Fast',
                  description: 'Get 5+ real user responses in under 20 minutes. No scheduling, no delays.',
                },
                {
                  icon: Users,
                  title: 'Real Human Insights',
                  description: 'Authentic feedback from vetted testers with quality scores ensuring high-value responses.',
                },
                {
                  icon: Shield,
                  title: 'AI-Powered Summaries',
                  description: 'Get instant insights with AI-generated summaries and actionable recommendations.',
                }
              ].map((feature, index) => (
                <Card key={index} className="p-6 hover:shadow-lg transition-shadow">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                    <feature.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2 text-foreground">
                    {feature.title}
                  </h3>
                  <p className="text-muted-foreground">
                    {feature.description}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {[
                { icon: Clock, value: '< 20 min', label: 'Average Response Time' },
                { icon: DollarSign, value: '$3-60', label: 'Per Test Earnings' },
                { icon: MessageSquare, value: '10,000+', label: 'Tests Completed' },
                { icon: TrendingUp, value: '98%', label: 'Satisfaction Rate' }
              ].map((stat, index) => (
                <div key={index} className="text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 mb-4 rounded-lg bg-primary/10 text-primary">
                    <stat.icon className="w-6 h-6" />
                  </div>
                  <div className="text-2xl md:text-3xl font-bold text-foreground mb-1">
                    {stat.value}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Use Cases Section */}
        <section className="py-20 bg-muted/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                Perfect For <span className="gradient-text">Every Stage</span>
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                From early prototypes to production features, get the feedback you need
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { icon: Rocket, title: 'Early-Stage Startups', description: 'Validate your MVP quickly with real user feedback.' },
                { icon: Brain, title: 'Product Managers', description: 'Test new features with actual users to make data-driven decisions.' },
                { icon: Target, title: 'UX Designers', description: 'Get instant feedback on prototypes and design concepts.' },
                { icon: Globe, title: 'Marketing Teams', description: 'Test landing pages and messaging with real people.' },
                { icon: BarChart3, title: 'Growth Teams', description: 'Run quick experiments to optimize conversion rates.' },
                { icon: Users, title: 'Enterprise Teams', description: 'Scale user research with fast, affordable testing.' }
              ].map((useCase, index) => (
                <Card key={index} className="p-6 hover:shadow-lg transition-shadow">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                    <useCase.icon className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2 text-foreground">
                    {useCase.title}
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    {useCase.description}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                How It <span className="gradient-text">Works</span>
              </h2>
              <p className="text-lg text-muted-foreground">
                Get started in minutes, not hours
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-12 lg:gap-20">
              {/* For Founders */}
              <div>
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
                  <Target className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium text-primary">For Founders</span>
                </div>

                <div className="space-y-6">
                  {[
                    { step: '1', title: 'Create a Test', description: 'Upload your prototype link and add 3-5 questions.' },
                    { step: '2', title: 'Get Instant Responses', description: 'Testers complete your test immediately.' },
                    { step: '3', title: 'Review AI Insights', description: 'Get AI-generated summaries with key findings.' }
                  ].map((item, index) => (
                    <div key={index} className="flex gap-4">
                      <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-bold">
                        {item.step}
                      </div>
                      <div>
                        <h4 className="font-semibold text-foreground mb-1">{item.title}</h4>
                        <p className="text-muted-foreground text-sm">{item.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* For Testers */}
              <div>
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-500/10 border border-violet-500/20 mb-6">
                  <Award className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                  <span className="text-sm font-medium text-violet-600 dark:text-violet-400">For Testers</span>
                </div>

                <div className="space-y-6">
                  {[
                    { step: '1', title: 'Browse Available Tests', description: 'See tests with clear time estimates and payouts.' },
                    { step: '2', title: 'Complete Quick Tasks', description: 'Answer questions or record your screen.' },
                    { step: '3', title: 'Get Paid Instantly', description: 'Earn $3-$60 per test with instant payouts.' }
                  ].map((item, index) => (
                    <div key={index} className="flex gap-4">
                      <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-violet-600 text-white flex items-center justify-center font-bold">
                        {item.step}
                      </div>
                      <div>
                        <h4 className="font-semibold text-foreground mb-1">{item.title}</h4>
                        <p className="text-muted-foreground text-sm">{item.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-20 bg-muted/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                Loved by <span className="gradient-text">Founders & Testers</span>
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                See what our community has to say
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {[
                {
                  name: 'Sarah Chen',
                  role: 'Founder, TechFlow',
                  text: 'SnappTest saved us weeks of scheduling calls. We got actionable feedback on our MVP in under an hour.',
                },
                {
                  name: 'Marcus Johnson',
                  role: 'UX Designer, StartupCo',
                  text: 'The AI summaries are incredible. Instead of watching hours of recordings, I get key insights instantly.',
                },
                {
                  name: 'Emma Rodriguez',
                  role: 'Professional Tester',
                  text: 'I love the flexibility! I earn $200-400 extra per week testing products from home.',
                }
              ].map((testimonial, index) => (
                <Card key={index} className="p-6">
                  <div className="flex gap-1 mb-4">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <p className="text-foreground mb-4">&ldquo;{testimonial.text}&rdquo;</p>
                  <div>
                    <div className="font-semibold text-foreground">{testimonial.name}</div>
                    <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Comparison Table */}
        <section className="py-20">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                Why <span className="gradient-text">SnappTest</span> Wins
              </h2>
              <p className="text-lg text-muted-foreground">
                Compare us with traditional user testing methods
              </p>
            </div>

            <div className="overflow-hidden rounded-xl border border-border">
              <div className="grid grid-cols-3 bg-primary text-primary-foreground">
                <div className="p-4 text-center font-medium">Feature</div>
                <div className="p-4 text-center font-bold border-x border-primary-foreground/20">SnappTest</div>
                <div className="p-4 text-center font-medium">Traditional</div>
              </div>

              {[
                { feature: 'Time to Results', snapptest: '< 20 minutes', traditional: '2-4 weeks' },
                { feature: 'Cost per Test', snapptest: '$30-150', traditional: '$500-2000' },
                { feature: 'Scheduling', snapptest: 'None needed', traditional: 'Hours of coordination' },
                { feature: 'AI Summaries', snapptest: 'Included', traditional: 'Manual analysis' },
                { feature: 'Setup Time', snapptest: '5 minutes', traditional: '1-2 days' }
              ].map((row, index) => (
                <div
                  key={index}
                  className={`grid grid-cols-3 ${index % 2 === 0 ? 'bg-muted/30' : 'bg-background'}`}
                >
                  <div className="p-4 font-medium text-foreground">{row.feature}</div>
                  <div className="p-4 text-center border-x border-border">
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-sm font-medium">
                      <Check className="w-4 h-4" />
                      {row.snapptest}
                    </span>
                  </div>
                  <div className="p-4 text-center">
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 text-sm">
                      <X className="w-4 h-4" />
                      {row.traditional}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-20 bg-muted/30">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                Frequently Asked <span className="gradient-text">Questions</span>
              </h2>
            </div>

            <div className="space-y-3">
              {[
                { question: 'How quickly will I get results?', answer: 'Most tests receive their first responses within 5-10 minutes. Full results typically arrive in under 20 minutes.' },
                { question: 'What types of tests can I run?', answer: 'You can test prototypes, live websites, mobile apps, design mockups, and user flows.' },
                { question: 'How do you ensure quality testers?', answer: 'All testers go through a vetting process and maintain quality scores. Low-performing testers are removed.' },
                { question: 'How much does it cost?', answer: 'Tests start at $30 for 5 testers. Video recordings range from $60-150 depending on complexity.' },
                { question: 'How do testers get paid?', answer: 'Testers earn $3-60 per test. Payouts are processed instantly after approval.' }
              ].map((faq, index) => (
                <FAQItem key={index} faq={faq} index={index} />
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-primary">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-6">
              Ready to Get Instant Feedback?
            </h2>
            <p className="text-xl text-primary-foreground/80 mb-10 max-w-2xl mx-auto">
              Join thousands of founders and teams who ship better products with SnappTest
            </p>

            {!user && (
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="xl" variant="secondary" asChild>
                  <Link href="/auth/signup">
                    Get Started for Free
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                </Button>
                <Button size="xl" variant="outline" className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10" asChild>
                  <Link href="#how-it-works">
                    Learn How It Works
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
