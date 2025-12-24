'use client'

import { useState, useEffect, Suspense } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useRouter, useSearchParams } from 'next/navigation'
import { Navbar } from '@/components/Navbar'
import Link from 'next/link'
import Image from 'next/image'
import { Mail, Lock, User, Target, Award, ArrowRight, LogIn, Loader2 } from 'lucide-react'
import { UserRole } from '@/lib/types/database.types'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'

function SignUpForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [role, setRole] = useState<UserRole>('founder')
  const [loading, setLoading] = useState(false)
  const { signUp } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    const roleParam = searchParams.get('role') as UserRole
    if (roleParam === 'founder' || roleParam === 'tester') {
      setRole(roleParam)
    }
  }, [searchParams])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      await signUp(email, password, fullName, role)
      
      toast.success('Account created successfully! Welcome aboard!')
      
      if (role === 'founder') {
        router.push('/founder/dashboard')
      } else if (role === 'tester') {
        router.push('/tester/dashboard')
      } else if (role === 'admin') {
        router.push('/admin/dashboard')
      } else {
        router.push('/marketplace')
      }
    } catch (err: unknown) {
      const error = err as Error
      toast.error(error.message || 'Failed to sign up')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 pt-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-lg w-full"
        >
          <Card variant="elevated" className="p-2">
            <CardHeader className="text-center pb-4">
              <Link href="/" className="inline-block">
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                  className="relative w-48 h-16 mb-4 mx-auto"
                >
                  <Image
                    src="/logo-with-text.png"
                    alt="SnappTest"
                    fill
                    className="object-contain"
                    priority
                  />
                </motion.div>
              </Link>
              <CardTitle className="text-2xl">Create your account</CardTitle>
              <CardDescription>Get started with SnappTest today</CardDescription>
            </CardHeader>

            <CardContent>
              <form className="space-y-4" onSubmit={handleSubmit}>
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="fullName"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="pl-10"
                      placeholder="John Doe"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email address</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10"
                      placeholder="you@example.com"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password (6+ chars)</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="password"
                      type="password"
                      autoComplete="new-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-10"
                      placeholder="••••••••"
                      minLength={6}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>I want to:</Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <motion.label
                      whileHover={{ scale: 1.02 }}
                      className={cn(
                        "flex items-start p-3 rounded-xl border-2 cursor-pointer transition-all",
                        role === 'founder'
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-muted-foreground/30'
                      )}
                    >
                      <input
                        type="radio"
                        name="role"
                        value="founder"
                        checked={role === 'founder'}
                        onChange={(e) => setRole(e.target.value as UserRole)}
                        className="mt-0.5 mr-3 text-primary focus:ring-primary"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-0.5">
                          <Target className="w-4 h-4 text-primary" />
                          <span className="font-semibold text-sm text-foreground">
                            Get instant UX feedback
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Post your prototype and get real user feedback in minutes
                        </p>
                      </div>
                    </motion.label>

                    <motion.label
                      whileHover={{ scale: 1.02 }}
                      className={cn(
                        "flex items-start p-3 rounded-xl border-2 cursor-pointer transition-all",
                        role === 'tester'
                          ? 'border-violet-500 bg-violet-500/5'
                          : 'border-border hover:border-muted-foreground/30'
                      )}
                    >
                      <input
                        type="radio"
                        name="role"
                        value="tester"
                        checked={role === 'tester'}
                        onChange={(e) => setRole(e.target.value as UserRole)}
                        className="mt-0.5 mr-3 text-violet-600 focus:ring-violet-500"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-0.5">
                          <Award className="w-4 h-4 text-violet-600" />
                          <span className="font-semibold text-sm text-foreground">
                            Complete tests and earn money
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Earn $3-$60 per test by providing valuable feedback
                        </p>
                      </div>
                    </motion.label>
                  </div>
                </div>

                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    type="submit"
                    variant="gradient"
                    size="lg"
                    className="w-full"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Creating account...
                      </>
                    ) : (
                      <>
                        Create account
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </Button>
                </motion.div>
              </form>

              <div className="relative my-6">
                <Separator />
                <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 px-2 bg-card text-muted-foreground text-sm">
                  Already have an account?
                </span>
              </div>

              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button variant="outline" size="lg" className="w-full" asChild>
                  <Link href="/auth/signin">
                    <LogIn className="w-4 h-4 text-primary" />
                    Sign in
                  </Link>
                </Button>
              </motion.div>
            </CardContent>
          </Card>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            By creating an account, you agree to our{' '}
            <Link href="#" className="font-medium text-primary hover:underline">
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link href="#" className="font-medium text-primary hover:underline">
              Privacy Policy
            </Link>
          </p>
        </motion.div>
      </div>
    </>
  )
}

export default function SignUp() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    }>
      <SignUpForm />
    </Suspense>
  )
}
