'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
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
  Settings,
  ChevronLeft,
  ChevronRight,
  Brain,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

const menuItems = [
  { group: 'Core', items: [
    { name: 'Today', href: '/today', icon: Sparkles },
    { name: 'Dashboard', href: '/', icon: LayoutDashboard },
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

export function Sidebar() {
  const [isCollapsed, setIsCollapsed] = React.useState(false)
  const pathname = usePathname()

  return (
    <aside
      className={cn(
        "hidden md:flex flex-col border-r border-border/40 bg-card/10 backdrop-blur-md transition-all duration-300 relative h-screen sticky top-0",
        isCollapsed ? "w-18" : "w-[280px]"
      )}
    >
      {/* Brand Header */}
      <div className="flex h-14 items-center justify-between px-4 border-b border-border/40">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <Brain className="h-6 w-6 text-primary" />
          {!isCollapsed && (
            <span className="text-sm font-bold tracking-tight bg-gradient-to-r from-foreground via-foreground/90 to-foreground/80 bg-clip-text text-transparent">
              LifeOS
            </span>
          )}
        </Link>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 rounded-md hover:bg-accent/40 absolute -right-3 top-4 border border-border/50 bg-background shadow-xs z-10 hidden md:flex"
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          {isCollapsed ? (
            <ChevronRight className="h-3 w-3 text-muted-foreground" />
          ) : (
            <ChevronLeft className="h-3 w-3 text-muted-foreground" />
          )}
        </Button>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto py-4 px-2 space-y-4 scrollbar-none">
        {menuItems.map((group, idx) => (
          <div key={idx} className="space-y-1">
            {!isCollapsed && (
              <p className="px-2 text-[10px] font-semibold text-muted-foreground/60 uppercase tracking-wider">
                {group.group}
              </p>
            )}
            {group.items.map((item) => {
              const isActive = pathname === item.href
              const Icon = item.icon
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-4 rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200 group relative",
                    isActive
                      ? "bg-primary/10 text-primary animate-in fade-in duration-300"
                      : "text-muted-foreground hover:bg-accent/30 hover:text-foreground"
                  )}
                >
                  <Icon className={cn("h-5 w-5 shrink-0", isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
                  {!isCollapsed && <span className="truncate">{item.name}</span>}
                  
                  {isCollapsed && (
                    <span className="absolute left-14 bg-popover text-popover-foreground border border-border/50 px-2 py-1 rounded-md text-[10px] opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-150 z-50 whitespace-nowrap">
                      {item.name}
                    </span>
                  )}
                </Link>
              )
            })}
          </div>
        ))}
      </div>

      {/* Settings Footer */}
      <div className="p-2 border-t border-border/40">
        <Link
          href="/settings"
          className={cn(
            "flex items-center gap-4 rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200 group relative",
            pathname === '/settings'
              ? "bg-primary/10 text-primary"
              : "text-muted-foreground hover:bg-accent/30 hover:text-foreground"
          )}
        >
          <Settings className="h-5 w-5 text-muted-foreground group-hover:text-foreground" />
          {!isCollapsed && <span>Settings</span>}
          {isCollapsed && (
            <span className="absolute left-14 bg-popover text-popover-foreground border border-border/50 px-2 py-1 rounded-md text-[10px] opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-150 z-50 whitespace-nowrap">
              Settings
            </span>
          )}
        </Link>
      </div>
    </aside>
  )
}
