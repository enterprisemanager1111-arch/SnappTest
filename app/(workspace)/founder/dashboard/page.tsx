'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase/client'
import { Project } from '@/lib/types/database.types'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { PlusCircle, TestTube, Clock, CheckCircle, TrendingUp, DollarSign, BarChart3, Eye, Activity, ArrowUpRight, Calendar, FileText, ChevronRight, Sparkles, Rocket } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { PageLoadingSkeleton } from '@/components/LoadingSkeleton'
import { cn } from '@/lib/utils'

export default function FounderDashboard() {
  const { user, profile, loading: authLoading } = useAuth()
  const router = useRouter()
  const [tests, setTests] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    active: 0,
    collecting: 0,
    completed: 0,
    draft: 0,
  })

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/auth/signin')
        return
      }
      if (profile && profile.role !== 'founder') {
        router.push('/')
        return
      }
      fetchTests()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading])

  const fetchTests = async () => {
    if (!user) return

    try {
      const { data, error } = await supabase
        .from('tests')
        .select('*')
        .eq('founder_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      
      const testsData = data || []
      setTests(testsData)

      setStats({
        active: testsData.filter(t => t.status === 'active').length,
        collecting: testsData.filter(t => t.status === 'collecting').length,
        completed: testsData.filter(t => t.status === 'completed').length,
        draft: testsData.filter(t => t.status === 'draft').length,
      })
    } catch (error) {
      console.error('Error fetching tests:', error)
    } finally {
      setLoading(false)
    }
  }

  if (authLoading || loading) {
    return <PageLoadingSkeleton />
  }

  if (!user || profile?.role !== 'founder') {
    return null
  }

  const statCards = [
    { 
      label: 'Active Tests', 
      value: stats.active, 
      icon: TestTube, 
      gradient: 'from-emerald-400 to-teal-500',
      bgGradient: 'from-emerald-500/5 to-teal-500/5',
      shadowColor: 'shadow-emerald-500/5',
      badgeVariant: 'active' as const,
      showLive: stats.active > 0
    },
    { 
      label: 'Collecting', 
      value: stats.collecting, 
      icon: Clock, 
      gradient: 'from-amber-400 to-orange-500',
      bgGradient: 'from-amber-500/5 to-orange-500/5',
      shadowColor: 'shadow-amber-500/5',
      badgeVariant: 'collecting' as const,
      showLive: stats.collecting > 0
    },
    { 
      label: 'Completed', 
      value: stats.completed, 
      icon: CheckCircle, 
      gradient: 'from-indigo-400 to-violet-500',
      bgGradient: 'from-indigo-500/5 to-violet-500/5',
      shadowColor: 'shadow-indigo-500/5',
      badgeVariant: 'completed' as const,
      showLive: false
    },
    { 
      label: 'Drafts', 
      value: stats.draft, 
      icon: FileText, 
      gradient: 'from-violet-400 to-purple-500',
      bgGradient: 'from-violet-500/5 to-purple-500/5',
      shadowColor: 'shadow-violet-500/5',
      badgeVariant: 'draft' as const,
      showLive: false
    },
  ]

  return (
    <div className="w-full relative">
      {/* Decorative background elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-full blur-3xl animate-float-slow" />
        <div className="absolute top-1/2 -left-40 w-80 h-80 bg-gradient-to-br from-secondary/10 to-blue-400/10 rounded-full blur-3xl animate-float-slow animation-delay-4000" />
      </div>

      {/* Header */}
      <div className="mb-8 relative animate-fade-in-up">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 rounded-xl bg-gradient-to-r from-primary via-secondary to-pink-500 animate-pulse-ring">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-2xl font-bold gradient-text">
                Welcome back, {profile.full_name}
              </h1>
            </div>
            <p className="text-muted-foreground ml-12">
              Create tests and get instant UX feedback from real users
            </p>
          </div>
          <Button variant="gradient" size="lg" asChild className="group">
            <Link href="/founder/tests/create">
              <PlusCircle className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
              Create New Test
              <Rocket className="w-4 h-4 opacity-0 -ml-2 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300" />
            </Link>
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {statCards.map((stat, index) => (
          <Card 
            key={stat.label}
            variant="glass" 
            className={cn(
              "group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 animate-fade-in-up overflow-hidden",
              stat.shadowColor
            )}
            style={{ animationDelay: `${(index + 1) * 100}ms` }}
          >
            <div className={cn("absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-300", stat.bgGradient)} />
            <CardContent className="relative p-5">
              <div className="flex items-center justify-between mb-3">
                <div className={cn("p-2.5 rounded-xl shadow-lg bg-gradient-to-br", stat.gradient)}>
                  <stat.icon className="w-5 h-5 text-white" />
                </div>
                {stat.showLive && (
                  <Badge variant={stat.badgeVariant} className="gap-1.5">
                    <span className="w-1.5 h-1.5 bg-current rounded-full animate-pulse" />
                    {stat.label === 'Active Tests' ? 'Live' : 'Collecting'}
                  </Badge>
                )}
              </div>
              <p className="text-3xl font-bold text-foreground">{stat.value}</p>
              <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
              <Progress 
                value={tests.length > 0 ? (stat.value / tests.length) * 100 : 0}
                variant={stat.badgeVariant === 'active' ? 'success' : stat.badgeVariant === 'collecting' ? 'warning' : 'gradient'}
                className="mt-3"
              />
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Secondary Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        {/* Subscription Info */}
        <Card variant="gradient" className="animate-fade-in-up overflow-hidden" style={{ animationDelay: '500ms' }}>
          <div className="absolute -top-20 -right-20 w-40 h-40 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-full blur-3xl" />
          <CardContent className="relative p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-gradient-to-br from-primary to-secondary rounded-xl shadow-lg">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <span className="text-sm font-semibold text-foreground">Subscription</span>
            </div>
            <div className="flex items-baseline gap-3 mb-4">
              <p className="text-2xl font-bold gradient-text">
                {profile.subscription_tier?.toUpperCase() || 'FREE'}
              </p>
              <Badge variant="active">Active</Badge>
            </div>
            <div className="space-y-3 mb-5">
              <div className="flex items-center justify-between p-3 bg-muted/50 rounded-xl">
                <span className="text-sm text-muted-foreground">Tests Created</span>
                <span className="text-sm font-bold text-foreground">{tests.length}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-muted/50 rounded-xl">
                <span className="text-sm text-muted-foreground">Active + Collecting</span>
                <span className="text-sm font-bold text-foreground">{stats.active + stats.collecting}</span>
              </div>
            </div>
            <Button variant="gradient" className="w-full" asChild>
              <Link href="/founder/subscription">
                Manage Subscription
                <ChevronRight className="w-4 h-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        {/* Progress & Analytics */}
        <Card variant="gradient" className="animate-fade-in-up overflow-hidden" style={{ animationDelay: '600ms' }}>
          <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-gradient-to-br from-blue-400/20 to-primary/20 rounded-full blur-3xl" />
          <CardContent className="relative p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-gradient-to-br from-blue-400 to-primary rounded-xl shadow-lg">
                <BarChart3 className="w-5 h-5 text-white" />
              </div>
              <span className="text-sm font-semibold text-foreground">Testing Progress</span>
            </div>
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Completion Rate</span>
                <span className="text-2xl font-bold text-emerald-500">
                  {tests.length > 0 ? Math.round((stats.completed / tests.length) * 100) : 0}%
                </span>
              </div>
              <Progress 
                value={tests.length > 0 ? (stats.completed / tests.length) * 100 : 0}
                variant="success"
                className="h-3"
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="text-center p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
                <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{stats.active}</div>
                <div className="text-xs text-emerald-600/70 dark:text-emerald-400/70 mt-0.5 font-medium">Active</div>
              </div>
              <div className="text-center p-3 bg-amber-500/10 rounded-xl border border-amber-500/20">
                <div className="text-xl font-bold text-amber-600 dark:text-amber-400">{stats.collecting}</div>
                <div className="text-xs text-amber-600/70 dark:text-amber-400/70 mt-0.5 font-medium">Collecting</div>
              </div>
              <div className="text-center p-3 bg-primary/10 rounded-xl border border-primary/20">
                <div className="text-xl font-bold text-primary">{stats.completed}</div>
                <div className="text-xs text-primary/70 mt-0.5 font-medium">Done</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Test Status Distribution */}
      <Card variant="glass" className="mb-6 animate-fade-in-up overflow-hidden" style={{ animationDelay: '700ms' }}>
        <CardHeader className="border-b border-border bg-muted/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-secondary to-pink-500 rounded-xl shadow-lg">
                <Activity className="w-4 h-4 text-white" />
              </div>
              <CardTitle className="text-sm">Test Status Distribution</CardTitle>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Total</p>
              <p className="text-2xl font-bold gradient-text">{tests.length}</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {statCards.map((item, index) => (
              <div 
                key={item.label}
                className={cn(
                  "group text-center p-4 rounded-xl border hover:scale-105 transition-all duration-300",
                  item.label === 'Active Tests' && "bg-emerald-500/5 border-emerald-500/20",
                  item.label === 'Collecting' && "bg-amber-500/5 border-amber-500/20",
                  item.label === 'Completed' && "bg-primary/5 border-primary/20",
                  item.label === 'Drafts' && "bg-secondary/5 border-secondary/20"
                )}
              >
                <div className="flex items-center justify-center mb-3">
                  <div className={cn("p-2.5 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300 bg-gradient-to-br", item.gradient)}>
                    <item.icon className="w-5 h-5 text-white" />
                  </div>
                </div>
                <div className="text-2xl font-bold text-foreground mb-1">{item.value}</div>
                <div className="text-xs text-muted-foreground mb-2 font-medium">{item.label}</div>
                <Progress 
                  value={tests.length > 0 ? (item.value / tests.length) * 100 : 0}
                  variant={item.badgeVariant === 'active' ? 'success' : item.badgeVariant === 'collecting' ? 'warning' : 'gradient'}
                  className="h-2"
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Tests */}
      <Card variant="glass" className="animate-fade-in-up overflow-hidden" style={{ animationDelay: '900ms' }}>
        <CardHeader className="border-b border-border bg-muted/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-blue-400 to-primary rounded-lg shadow-lg">
                <TestTube className="w-4 h-4 text-white" />
              </div>
              <CardTitle className="text-sm">Your Tests</CardTitle>
            </div>
            {tests.length > 0 && (
              <Button variant="ghost" size="sm" asChild className="group">
                <Link href="/founder/tests">
                  View All
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
            )}
          </div>
        </CardHeader>
        
        {tests.length === 0 ? (
          <CardContent className="p-12 text-center relative">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-secondary/5 to-pink-500/5" />
            <div className="relative">
              <div className="p-4 bg-gradient-to-br from-primary via-secondary to-pink-500 rounded-2xl inline-block mb-4 shadow-lg animate-bounce-slow">
                <TestTube className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-xl font-bold gradient-text mb-2">Ready to Get Started?</h3>
              <CardDescription className="mb-6 max-w-sm mx-auto">
                Create your first test and receive instant feedback from real users around the world
              </CardDescription>
              <Button variant="gradient" size="lg" asChild>
                <Link href="/founder/tests/create">
                  <PlusCircle className="w-5 h-5" />
                  Create Your First Test
                </Link>
              </Button>
            </div>
          </CardContent>
        ) : (
          <div className="divide-y divide-border">
            {tests.slice(0, 5).map((test) => (
              <div key={test.id} className="group px-6 py-4 hover:bg-muted/30 transition-all duration-300">
                <div className="flex flex-col lg:flex-row justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-sm font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                        {test.title}
                      </h3>
                      <Badge 
                        variant={
                          test.status === 'active' ? 'active' :
                          test.status === 'collecting' ? 'collecting' :
                          test.status === 'completed' ? 'completed' :
                          test.status === 'draft' ? 'draft' : 'secondary'
                        }
                      >
                        {test.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2 line-clamp-1">
                      {test.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline" className="gap-1.5">
                        <DollarSign className="w-3.5 h-3.5 text-emerald-500" />
                        ${test.total_price}
                      </Badge>
                      <Badge variant="outline" className="gap-1.5">
                        <BarChart3 className="w-3.5 h-3.5 text-primary" />
                        {test.test_type}
                      </Badge>
                      <Badge variant="outline" className="gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-secondary" />
                        {new Date(test.created_at).toLocaleDateString()}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <Button variant="outline" size="sm" asChild className="group/btn">
                      <Link href={`/marketplace/${test.id}`}>
                        <Eye className="w-4 h-4" />
                        View
                        <ArrowUpRight className="w-3.5 h-3.5 opacity-0 -ml-1 group-hover/btn:opacity-100 group-hover/btn:ml-0 transition-all" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Quick Actions */}
      {tests.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          {[
            { href: '/founder/tests', icon: TestTube, label: 'All Tests', gradient: 'from-emerald-400 to-teal-500' },
            { href: '/founder/analytics', icon: BarChart3, label: 'Analytics', gradient: 'from-primary to-secondary' },
            { href: '/founder/tests/create', icon: PlusCircle, label: 'Create Test', gradient: 'from-secondary to-pink-500' },
          ].map((action, index) => (
            <Card 
              key={action.href}
              variant="interactive"
              className="animate-fade-in-up"
              style={{ animationDelay: `${1200 + index * 100}ms` }}
              asChild
            >
              <Link href={action.href} className="flex items-center gap-4 p-4 group">
                <div className={cn("p-3 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300 bg-gradient-to-br", action.gradient)}>
                  <action.icon className="w-5 h-5 text-white" />
                </div>
                <span className="font-semibold text-foreground group-hover:text-primary transition-colors">
                  {action.label}
                </span>
                <ChevronRight className="w-5 h-5 text-muted-foreground ml-auto opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300" />
              </Link>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
