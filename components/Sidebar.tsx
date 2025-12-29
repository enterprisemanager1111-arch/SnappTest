'use client'

import { useAuth } from '@/contexts/AuthContext'
import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import {
  LayoutDashboard,
  TestTube,
  DollarSign,
  LogOut,
  Menu,
  X,
  PlusCircle,
  BarChart3,
  Users,
  CreditCard,
  ShoppingBag,
  User,
  Moon,
  Sun,
  ChevronDown,
  ChevronRight,
  Settings,
  MessageCircle,
} from 'lucide-react'
import { useState } from 'react'
import { useTheme } from '@/contexts/ThemeContext'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'

interface SubNavItem {
  label: string
  href: string
  icon: React.ReactNode
}

interface NavItem {
  label: string
  href?: string
  icon: React.ReactNode
  subItems?: SubNavItem[]
}

export function Sidebar() {
  const { profile, signOut } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const pathname = usePathname()
  const router = useRouter()
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const [expandedItems, setExpandedItems] = useState<string[]>(['My Tests', 'Projects'])

  const handleSignOut = async () => {
    try {
      await signOut()
      router.push('/')
    } catch (error) {
      console.error('Error signing out:', error)
      router.push('/')
    }
  }

  const toggleExpanded = (label: string) => {
    setExpandedItems(prev =>
      prev.includes(label)
        ? prev.filter(item => item !== label)
        : [...prev, label]
    )
  }

  const getNavItems = (): NavItem[] => {
    if (!profile) return []

    switch (profile.role) {
      case 'founder':
        return [
          {
            label: 'Dashboard',
            href: '/founder/dashboard',
            icon: <LayoutDashboard className="w-5 h-5" />
          },
          {
            label: 'My Tests',
            href: '/founder/tests',
            icon: <TestTube className="w-5 h-5" />,
            subItems: [
              {
                label: 'Create Test',
                href: '/founder/tests/create',
                icon: <PlusCircle className="w-4 h-4" />
              }
            ]
          },
          {
            label: 'Messages',
            href: '/founder/messages',
            icon: <MessageCircle className="w-5 h-5" />
          },
          {
            label: 'Analytics',
            href: '/founder/analytics',
            icon: <BarChart3 className="w-5 h-5" />
          },
          {
            label: 'Subscription',
            href: '/founder/subscription',
            icon: <CreditCard className="w-5 h-5" />
          },
          {
            label: 'Profile',
            href: '/founder/profile',
            icon: <User className="w-5 h-5" />
          }
        ]

      case 'tester':
        return [
          {
            label: 'Dashboard',
            href: '/tester/dashboard',
            icon: <LayoutDashboard className="w-5 h-5" />
          },
          {
            label: 'Marketplace',
            href: '/marketplace',
            icon: <ShoppingBag className="w-5 h-5" />
          },
          {
            label: 'My Tests',
            href: '/tester/tests',
            icon: <TestTube className="w-5 h-5" />
          },
          {
            label: 'Messages',
            href: '/tester/messages',
            icon: <MessageCircle className="w-5 h-5" />
          },
          {
            label: 'Earnings',
            href: '/tester/earnings',
            icon: <DollarSign className="w-5 h-5" />
          },
          {
            label: 'Profile',
            href: '/tester/profile',
            icon: <User className="w-5 h-5" />
          }
        ]

      case 'admin':
        return [
          {
            label: 'Dashboard',
            href: '/admin/dashboard',
            icon: <LayoutDashboard className="w-5 h-5" />
          },
          {
            label: 'Users',
            href: '/admin/users',
            icon: <Users className="w-5 h-5" />
          },
          {
            label: 'Tests',
            href: '/admin/tests',
            icon: <TestTube className="w-5 h-5" />
          },
          {
            label: 'Transactions',
            href: '/admin/transactions',
            icon: <DollarSign className="w-5 h-5" />
          },
          {
            label: 'Subscription Plans',
            href: '/admin/subscription-plans',
            icon: <CreditCard className="w-5 h-5" />
          },
          {
            label: 'Analytics',
            href: '/admin/analytics',
            icon: <BarChart3 className="w-5 h-5" />
          },
          {
            label: 'Settings',
            href: '/admin/settings',
            icon: <Settings className="w-5 h-5" />
          }
        ]

      default:
        return []
    }
  }

  const navItems = getNavItems()

  const SidebarContent = () => (
    <>
      {/* Logo */}
      <div className="px-6 py-5 border-b border-border">
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/logo.png"
            alt="SnappTest Logo"
            width={32}
            height={32}
            className="rounded-lg"
          />
          <span className="text-lg font-semibold text-foreground">
            SnappTest
          </span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive = item.href && (pathname === item.href || pathname?.startsWith(item.href + '/'))
            const isExpanded = expandedItems.includes(item.label)
            const hasSubItems = item.subItems && item.subItems.length > 0

            return (
              <li key={item.label}>
                {hasSubItems ? (
                  <>
                    {item.href ? (
                      <div className={cn(
                        "flex items-center justify-between rounded-lg",
                        isActive
                          ? 'bg-primary/10 text-primary'
                          : 'text-muted-foreground hover:bg-accent'
                      )}>
                        <Button
                          variant="ghost"
                          asChild
                          className={cn(
                            "flex-1 justify-start gap-3 h-10 px-3",
                            isActive && "text-primary hover:text-primary"
                          )}
                        >
                          <Link href={item.href} onClick={() => setIsMobileOpen(false)}>
                            {item.icon}
                            <span>{item.label}</span>
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => toggleExpanded(item.label)}
                          className="mr-1"
                        >
                          {isExpanded ? (
                            <ChevronDown className="w-4 h-4" />
                          ) : (
                            <ChevronRight className="w-4 h-4" />
                          )}
                        </Button>
                      </div>
                    ) : (
                      <Button
                        variant="ghost"
                        onClick={() => toggleExpanded(item.label)}
                        className="w-full justify-between h-10 px-3"
                      >
                        <div className="flex items-center gap-3">
                          {item.icon}
                          <span>{item.label}</span>
                        </div>
                        {isExpanded ? (
                          <ChevronDown className="w-4 h-4" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                      </Button>
                    )}

                    {isExpanded && item.subItems && (
                      <ul className="mt-1 space-y-1 ml-4">
                        {item.subItems.map((subItem) => {
                          const isSubActive = pathname === subItem.href || pathname?.startsWith(subItem.href + '/')
                          return (
                            <li key={subItem.href}>
                              <Button
                                variant="ghost"
                                asChild
                                className={cn(
                                  "w-full justify-start gap-3 h-9 px-3",
                                  isSubActive
                                    ? "bg-primary/10 text-primary"
                                    : "text-muted-foreground"
                                )}
                              >
                                <Link href={subItem.href} onClick={() => setIsMobileOpen(false)}>
                                  {subItem.icon}
                                  <span>{subItem.label}</span>
                                </Link>
                              </Button>
                            </li>
                          )
                        })}
                      </ul>
                    )}
                  </>
                ) : (
                  <Button
                    variant="ghost"
                    asChild
                    className={cn(
                      "w-full justify-start gap-3 h-10 px-3",
                      isActive
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground"
                    )}
                  >
                    <Link href={item.href!} onClick={() => setIsMobileOpen(false)}>
                      {item.icon}
                      <span>{item.label}</span>
                    </Link>
                  </Button>
                )}
              </li>
            )
          })}
        </ul>
      </nav>

      {/* User Info */}
      <div className="px-4 py-4 border-t border-border">
        <div className="flex items-center gap-3 mb-4">
          <Avatar className="h-9 w-9">
            {profile?.avatar_url && (
              <AvatarImage 
                src={profile.avatar_url} 
                alt={profile?.full_name || 'User'} 
              />
            )}
            <AvatarFallback className="bg-primary text-primary-foreground text-sm font-medium">
              {profile?.full_name?.charAt(0).toUpperCase() || 'U'}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">
              {profile?.full_name || 'User'}
            </p>
            <p className="text-xs text-muted-foreground capitalize">
              {profile?.role}
            </p>
          </div>
        </div>

        {/* Theme Toggle */}
        <Button
          variant="ghost"
          onClick={toggleTheme}
          className="w-full justify-start gap-3 h-10 mb-1"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-5 h-5" />
              <span>Light Mode</span>
            </>
          ) : (
            <>
              <Moon className="w-5 h-5" />
              <span>Dark Mode</span>
            </>
          )}
        </Button>

        {/* Sign Out */}
        <Button
          variant="ghost"
          onClick={handleSignOut}
          className="w-full justify-start gap-3 h-10 text-destructive hover:text-destructive hover:bg-destructive/10"
        >
          <LogOut className="w-5 h-5" />
          <span>Sign Out</span>
        </Button>
      </div>
    </>
  )

  return (
    <>
      {/* Mobile Menu Button */}
      <Button
        variant="outline"
        size="icon"
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className="lg:hidden fixed top-4 left-4 z-50"
      >
        {isMobileOpen ? (
          <X className="w-5 h-5" />
        ) : (
          <Menu className="w-5 h-5" />
        )}
      </Button>

      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed top-0 left-0 z-40 h-screen w-64",
          "bg-card border-r border-border",
          "flex flex-col",
          "transition-transform duration-200",
          isMobileOpen ? 'translate-x-0' : '-translate-x-full',
          "lg:translate-x-0"
        )}
      >
        <SidebarContent />
      </aside>
    </>
  )
}
