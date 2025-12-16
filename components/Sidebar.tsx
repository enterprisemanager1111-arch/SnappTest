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
  ChevronRight
} from 'lucide-react'
import { useState } from 'react'
import { useTheme } from '@/contexts/ThemeContext'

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
  const { user, profile, signOut } = useAuth()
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
    }
  }

  const toggleExpanded = (label: string) => {
    setExpandedItems(prev =>
      prev.includes(label)
        ? prev.filter(item => item !== label)
        : [...prev, label]
    )
  }

  // Define navigation items based on user role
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

      case 'client':
        return [
          {
            label: 'Dashboard',
            href: '/client/dashboard',
            icon: <LayoutDashboard className="w-5 h-5" />
          },
          {
            label: 'Projects',
            href: '/client/projects',
            icon: <TestTube className="w-5 h-5" />,
            subItems: [
              {
                label: 'Upload Project',
                href: '/client/projects/upload',
                icon: <PlusCircle className="w-4 h-4" />
              }
            ]
          },
          {
            label: 'Testers',
            href: '/client/testers',
            icon: <Users className="w-5 h-5" />
          },
          {
            label: 'Profile',
            href: '/client/profile',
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
            label: 'Analytics',
            href: '/admin/analytics',
            icon: <BarChart3 className="w-5 h-5" />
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
      <div className="px-6 py-6 border-b border-gray-200 dark:border-gray-800">
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/logo.png"
            alt="SnappTest Logo"
            width={40}
            height={40}
            className="rounded-lg"
          />
          <span className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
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
                    {/* Parent item with subitems */}
                    {item.href ? (
                      <div className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive
                          ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400'
                          : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                        }`}>
                        <Link
                          href={item.href}
                          onClick={() => setIsMobileOpen(false)}
                          className="flex items-center gap-3 flex-1"
                        >
                          {item.icon}
                          <span>{item.label}</span>
                        </Link>
                        <button
                          onClick={(e) => {
                            e.preventDefault()
                            toggleExpanded(item.label)
                          }}
                          className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
                        >
                          {isExpanded ? (
                            <ChevronDown className="w-4 h-4" />
                          ) : (
                            <ChevronRight className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => toggleExpanded(item.label)}
                        className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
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
                      </button>
                    )}

                    {/* Subitems */}
                    {isExpanded && item.subItems && (
                      <ul className="mt-1 space-y-1 ml-4">
                        {item.subItems.map((subItem) => {
                          const isSubActive = pathname === subItem.href || pathname?.startsWith(subItem.href + '/')
                          return (
                            <li key={subItem.href}>
                              <Link
                                href={subItem.href}
                                onClick={() => setIsMobileOpen(false)}
                                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${isSubActive
                                    ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400'
                                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                                  }`}
                              >
                                {subItem.icon}
                                <span>{subItem.label}</span>
                              </Link>
                            </li>
                          )
                        })}
                      </ul>
                    )}
                  </>
                ) : (
                  /* Regular item without subitems */
                  <Link
                    href={item.href!}
                    onClick={() => setIsMobileOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive
                        ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                      }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </Link>
                )}
              </li>
            )
          })}
        </ul>
      </nav>

      {/* User Info */}
      <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-semibold">
            {profile?.full_name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
              {profile?.full_name || 'User'}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">
              {profile?.role}
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="px-3 py-4 border-t border-gray-200 dark:border-gray-800 space-y-1">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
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
        </button>

        {/* Sign Out */}
        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span>Sign Out</span>
        </button>
      </div>
    </>
  )

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-white dark:bg-gray-900 shadow-lg border border-gray-200 dark:border-gray-800"
      >
        {isMobileOpen ? (
          <X className="w-6 h-6 text-gray-900 dark:text-white" />
        ) : (
          <Menu className="w-6 h-6 text-gray-900 dark:text-white" />
        )}
      </button>

      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 z-40 h-screen w-64 
          bg-white dark:bg-gray-900 
          border-r border-gray-200 dark:border-gray-800
          flex flex-col
          transition-transform duration-300 ease-in-out
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0
        `}
      >
        <SidebarContent />
      </aside>
    </>
  )
}
