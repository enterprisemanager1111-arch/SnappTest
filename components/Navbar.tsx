'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useAuth } from '@/contexts/AuthContext'
import { useTheme } from '@/contexts/ThemeContext'
import { LogOut, User, Briefcase, TestTube, Moon, Sun, Menu, X, DollarSign, UserPlus, UserCircle } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect } from 'react'

export function Navbar() {
  const { user, profile, signOut } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const closeMobileMenu = () => setMobileMenuOpen(false)

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 backdrop-blur-sm ${
        scrolled
          ? 'glass shadow-sm'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 md:h-18 max-w-7xl mx-auto">
          <div className="flex items-center">
            <Link href="/" className="flex items-center group">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center"
              >
                <div className="relative h-8 md:h-10 w-40 md:w-48">
                  <Image
                    src="/logo-with-text.png"
                    alt="SnappTest"
                    fill
                    className="object-contain object-left"
                    priority
                  />
                </div>
              </motion.div>
            </Link>
            <div className="hidden lg:ml-8 lg:flex lg:space-x-1">
              <Link
                href="/marketplace"
                className="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800/50 transition-all"
              >
                Marketplace
              </Link>
              <Link
                href="/for-founders"
                className="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800/50 transition-all"
              >
                For Founders
              </Link>
              <Link
                href="/for-testers"
                className="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800/50 transition-all"
              >
                For Testers
              </Link>
              <Link
                href="/#how-it-works"
                className="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800/50 transition-all"
              >
                How It Works
              </Link>
              {user && profile?.role === 'founder' && (
                <Link
                  href="/founder/dashboard"
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800/50 transition-all"
                >
                  <Briefcase className="w-4 h-4" />
                  Dashboard
                </Link>
              )}
              {user && profile?.role === 'tester' && (
                <>
                  <Link
                    href="/tester/dashboard"
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800/50 transition-all"
                  >
                    <TestTube className="w-4 h-4" />
                    Dashboard
                  </Link>
                  <Link
                    href="/tester/earnings"
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800/50 transition-all"
                  >
                    <DollarSign className="w-4 h-4" />
                    Earnings
                  </Link>
                </>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg bg-gray-100 dark:bg-gray-800/50 hover:bg-gray-200 dark:hover:bg-gray-700/50 transition-colors"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5 text-gray-700 dark:text-gray-300" />
              ) : (
                <Menu className="w-5 h-5 text-gray-700 dark:text-gray-300" />
              )}
            </button>

            {/* Theme Toggle */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800/50 hover:bg-gray-200 dark:hover:bg-gray-700/50 transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? (
                <Moon className="w-5 h-5 text-gray-700 dark:text-gray-300" />
              ) : (
                <Sun className="w-5 h-5 text-gray-700 dark:text-gray-300" />
              )}
            </motion.button>

            {user ? (
              <>
                <div className="hidden sm:flex items-center gap-3">
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-800/50">
                    <User className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                    <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {profile?.full_name || user.email?.split('@')[0]}
                    </span>
                    {profile?.role && (
                      <span className="px-2 py-0.5 text-xs font-semibold text-indigo-600 bg-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-400 rounded-full">
                        {profile.role}
                      </span>
                    )}
                  </div>
                </div>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={async () => {
                    try {
                      await signOut()
                      window.location.href = '/'
                    } catch (error) {
                      console.error('Error signing out:', error)
                      // Even if there's an error, redirect to home page
                      window.location.href = '/'
                    }
                  }}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-gradient-primary hover:bg-gradient-primary-hover rounded-lg shadow-md hover:shadow-lg transition-all"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Sign Out</span>
                </motion.button>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  href="/auth/signin"
                  className="hidden md:block text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  Sign In
                </Link>
                
                <Link
                  href="/auth/signin"
                  className="block md:hidden text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  <UserCircle className="w-5 h-5" />
                </Link>

                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Link
                    href="/auth/signup"
                    className="hidden md:block px-4 py-2 text-sm font-semibold text-white bg-gradient-primary hover:bg-gradient-primary-hover rounded-lg shadow-md hover:shadow-lg transition-all"
                  >
                    Get Started
                  </Link>

                  <Link
                    href="/auth/signup"
                    className="block md:hidden px-4 py-2 text-sm font-semibold text-white bg-gradient-primary hover:bg-gradient-primary-hover rounded-lg shadow-md hover:shadow-lg transition-all"
                  >
                    <UserPlus className="w-5 h-5" />
                  </Link>
                </motion.div>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="lg:hidden border-t border-gray-200 dark:border-gray-800"
            >
              <div className="px-4 py-4 space-y-2">
                <Link
                  href="/marketplace"
                  onClick={closeMobileMenu}
                  className="block px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800/50 transition-all"
                >
                  Marketplace
                </Link>
                <Link
                  href="/for-founders"
                  onClick={closeMobileMenu}
                  className="block px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800/50 transition-all"
                >
                  For Founders
                </Link>
                <Link
                  href="/for-testers"
                  onClick={closeMobileMenu}
                  className="block px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800/50 transition-all"
                >
                  For Testers
                </Link>
                <Link
                  href="/#how-it-works"
                  onClick={closeMobileMenu}
                  className="block px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800/50 transition-all"
                >
                  How It Works
                </Link>
                {user && profile?.role === 'founder' && (
                  <Link
                    href="/founder/dashboard"
                    onClick={closeMobileMenu}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800/50 transition-all"
                  >
                    <Briefcase className="w-4 h-4" />
                    Dashboard
                  </Link>
                )}
                {user && profile?.role === 'tester' && (
                  <>
                    <Link
                      href="/tester/dashboard"
                      onClick={closeMobileMenu}
                      className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800/50 transition-all"
                    >
                      <TestTube className="w-4 h-4" />
                      Dashboard
                    </Link>
                    <Link
                      href="/tester/earnings"
                      onClick={closeMobileMenu}
                      className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800/50 transition-all"
                    >
                      <DollarSign className="w-4 h-4" />
                      Earnings
                    </Link>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.nav>
  )
}

