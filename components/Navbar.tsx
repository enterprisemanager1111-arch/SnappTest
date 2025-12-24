'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useAuth } from '@/contexts/AuthContext'
import { useTheme } from '@/contexts/ThemeContext'
import { LogOut, User, Briefcase, TestTube, Moon, Sun, Menu, X, DollarSign, Shield } from 'lucide-react'
import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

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

  const handleSignOut = async () => {
    try {
      await signOut()
      window.location.href = '/'
    } catch (error) {
      console.error('Error signing out:', error)
      window.location.href = '/'
    }
  }

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'founder': return 'founder'
      case 'tester': return 'tester'
      case 'admin': return 'admin'
      default: return 'secondary'
    }
  }

  const navLinks = [
    { href: '/marketplace', label: 'Marketplace' },
    { href: '/for-founders', label: 'For Founders' },
    { href: '/for-testers', label: 'For Testers' },
  ]

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 ${
        scrolled
          ? 'bg-background/95 backdrop-blur-sm border-b border-border shadow-sm'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo and Nav Links */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center">
              <div className="relative h-8 w-40">
                <Image
                  src="/logo-with-text.png"
                  alt="SnappTest"
                  fill
                  className="object-contain object-left"
                  priority
                />
              </div>
            </Link>
            
            {/* Desktop Navigation */}
            <div className="hidden lg:ml-8 lg:flex lg:space-x-1">
              {navLinks.map((link) => (
                <Button key={link.href} variant="ghost" asChild>
                  <Link href={link.href}>{link.label}</Link>
                </Button>
              ))}
              
              {user && profile?.role === 'founder' && (
                <Button variant="ghost" asChild>
                  <Link href="/founder/dashboard" className="gap-2">
                    <Briefcase className="w-4 h-4" />
                    Dashboard
                  </Link>
                </Button>
              )}
              
              {user && profile?.role === 'tester' && (
                <>
                  <Button variant="ghost" asChild>
                    <Link href="/tester/dashboard" className="gap-2">
                      <TestTube className="w-4 h-4" />
                      Dashboard
                    </Link>
                  </Button>
                  <Button variant="ghost" asChild>
                    <Link href="/tester/earnings" className="gap-2">
                      <DollarSign className="w-4 h-4" />
                      Earnings
                    </Link>
                  </Button>
                </>
              )}

              {user && profile?.role === 'admin' && (
                <Button variant="ghost" asChild>
                  <Link href="/admin/dashboard" className="gap-2">
                    <Shield className="w-4 h-4" />
                    Admin
                  </Link>
                </Button>
              )}
            </div>
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center gap-2">
            {/* Mobile menu button */}
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </Button>

            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-label="Toggle theme"
            >
              {theme === 'light' ? (
                <Moon className="w-5 h-5" />
              ) : (
                <Sun className="w-5 h-5" />
              )}
            </Button>

            {user ? (
              <>
                {/* User Dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="hidden sm:flex gap-2 h-auto py-1.5">
                      <Avatar className="h-7 w-7">
                        <AvatarFallback className="bg-primary text-primary-foreground text-xs font-semibold">
                          {profile?.full_name?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase() || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-sm font-medium hidden md:inline">
                        {profile?.full_name || user.email?.split('@')[0]}
                      </span>
                      {profile?.role && (
                        <Badge variant={getRoleBadgeVariant(profile.role) as "founder" | "tester" | "admin" | "secondary"} className="capitalize">
                          {profile.role}
                        </Badge>
                      )}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium">{profile?.full_name || 'User'}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {profile?.role === 'founder' && (
                      <DropdownMenuItem asChild>
                        <Link href="/founder/profile" className="cursor-pointer">
                          <User className="mr-2 h-4 w-4" />
                          Profile
                        </Link>
                      </DropdownMenuItem>
                    )}
                    {profile?.role === 'tester' && (
                      <DropdownMenuItem asChild>
                        <Link href="/tester/profile" className="cursor-pointer">
                          <User className="mr-2 h-4 w-4" />
                          Profile
                        </Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleSignOut} className="text-destructive cursor-pointer">
                      <LogOut className="mr-2 h-4 w-4" />
                      Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                {/* Sign Out Button (mobile) */}
                <Button
                  variant="default"
                  size="sm"
                  onClick={handleSignOut}
                  className="sm:hidden"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Button variant="ghost" asChild className="hidden md:inline-flex">
                  <Link href="/auth/signin">Sign In</Link>
                </Button>
                
                <Button variant="default" asChild>
                  <Link href="/auth/signup">Get Started</Link>
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-border py-4">
            <div className="space-y-1">
              {navLinks.map((link) => (
                <Button
                  key={link.href}
                  variant="ghost"
                  asChild
                  className="w-full justify-start"
                  onClick={closeMobileMenu}
                >
                  <Link href={link.href}>{link.label}</Link>
                </Button>
              ))}
              
              {user && profile?.role === 'founder' && (
                <Button variant="ghost" asChild className="w-full justify-start" onClick={closeMobileMenu}>
                  <Link href="/founder/dashboard">
                    <Briefcase className="w-4 h-4 mr-2" />
                    Dashboard
                  </Link>
                </Button>
              )}
              
              {user && profile?.role === 'tester' && (
                <>
                  <Button variant="ghost" asChild className="w-full justify-start" onClick={closeMobileMenu}>
                    <Link href="/tester/dashboard">
                      <TestTube className="w-4 h-4 mr-2" />
                      Dashboard
                    </Link>
                  </Button>
                  <Button variant="ghost" asChild className="w-full justify-start" onClick={closeMobileMenu}>
                    <Link href="/tester/earnings">
                      <DollarSign className="w-4 h-4 mr-2" />
                      Earnings
                    </Link>
                  </Button>
                </>
              )}

              {user && profile?.role === 'admin' && (
                <Button variant="ghost" asChild className="w-full justify-start" onClick={closeMobileMenu}>
                  <Link href="/admin/dashboard">
                    <Shield className="w-4 h-4 mr-2" />
                    Admin Dashboard
                  </Link>
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}
