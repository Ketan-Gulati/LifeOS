'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Brain, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard,
  CheckSquare,
  FolderGit2,
  RefreshCw,
  Calendar,
  Target,
  Flame,
  CreditCard,
  Dumbbell,
  Apple,
  BookOpen,
  FileText,
  Sparkles,
  BarChart3,
} from 'lucide-react'

interface MobileNavProps {
  isOpen: boolean
  onClose: () => void
}

const menuItems = [
  { group: 'Core', items: [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard },
    { name: 'AI Assistant', href: '/ai', icon: Sparkles },
    { name: 'Analytics', href: '/analytics', icon: BarChart3 },
  ]},
  { group: 'Productivity', items: [
    { name: 'Tasks', href: '/tasks', icon: CheckSquare },
    { name: 'Projects', href: '/projects', icon: FolderGit2 },
    { name: 'Calendar', href: '/calendar', icon: Calendar },
    { name: 'Routines', href: '/routines', icon: RefreshCw },
  ]},
  { group: 'Self-Growth', items: [
    { name: 'Goals', href: '/goals', icon: Target },
    { name: 'Habits', href: '/habits', icon: Flame },
    { name: 'Journal', href: '/journal', icon: BookOpen },
    { name: 'Notes', href: '/notes', icon: FileText },
  ]},
  { group: 'Health & Wealth', items: [
    { name: 'Finance', href: '/finance', icon: CreditCard },
    { name: 'Fitness', href: '/fitness', icon: Dumbbell },
    { name: 'Nutrition', href: '/nutrition', icon: Apple },
  ]},
]

export function MobileNav({ isOpen, onClose }: MobileNavProps) {
  const pathname = usePathname()

  React.useEffect(() => {
    onClose()
  }, [pathname, onClose])

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black z-50 md:hidden"
          />

          {/* Sliding drawer content */}
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 left-0 w-72 bg-background border-r border-border/40 z-50 md:hidden flex flex-col h-full shadow-2xl"
          >
            {/* Header */}
            <div className="flex h-14 items-center justify-between px-4 border-b border-border/40">
              <Link href="/" className="flex items-center gap-2 font-semibold" onClick={onClose}>
                <Brain className="h-6 w-6 text-primary" />
                <span className="text-sm font-bold tracking-tight">LifeOS</span>
              </Link>
              <button
                onClick={onClose}
                className="h-8 w-8 rounded-md hover:bg-accent/40 flex items-center justify-center text-muted-foreground hover:text-foreground focus:outline-none"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Navigation links */}
            <div className="flex-1 overflow-y-auto py-4 px-2 space-y-4">
              {menuItems.map((group, idx) => (
                <div key={idx} className="space-y-1">
                  <p className="px-2.5 text-[10px] font-semibold text-muted-foreground/60 uppercase tracking-wider">
                    {group.group}
                  </p>
                  {group.items.map((item) => {
                    const isActive = pathname === item.href
                    const Icon = item.icon
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={onClose}
                        className={cn(
                          "flex items-center gap-3 rounded-lg px-2.5 py-2 text-xs font-medium transition-all duration-200",
                          isActive
                            ? "bg-primary/10 text-primary"
                            : "text-muted-foreground hover:bg-accent/30 hover:text-foreground"
                        )}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{item.name}</span>
                      </Link>
                    )
                  })}
                </div>
              ))}
            </div>

            {/* Settings Footer */}
            <div className="p-2 border-t border-border/40 bg-card/20">
              <Link
                href="/settings"
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-2.5 py-2 text-xs font-medium transition-all duration-200",
                  pathname === '/settings'
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-accent/30 hover:text-foreground"
                )}
              >
                <Settings className="h-4 w-4 text-muted-foreground" />
                <span>Settings</span>
              </Link>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
