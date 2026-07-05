'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { CheckSquare, Calendar, Target, FileText, Dumbbell, CreditCard } from 'lucide-react'
import { cn } from '@/lib/utils'

const actions = [
  { label: 'Task', icon: CheckSquare, href: '/tasks', color: 'text-blue-500 bg-blue-500/8 border-blue-500/25 hover:bg-blue-500/15' },
  { label: 'Event', icon: Calendar, href: '/calendar', color: 'text-emerald-500 bg-emerald-500/8 border-emerald-500/25 hover:bg-emerald-500/15' },
  { label: 'Goal', icon: Target, href: '/goals', color: 'text-rose-500 bg-rose-500/8 border-rose-500/25 hover:bg-rose-500/15' },
  { label: 'Note', icon: FileText, href: '/notes', color: 'text-amber-500 bg-amber-500/8 border-amber-500/25 hover:bg-amber-500/15' },
  { label: 'Workout', icon: Dumbbell, href: '/fitness', color: 'text-purple-500 bg-purple-500/8 border-purple-500/25 hover:bg-purple-500/15' },
  { label: 'Expense', icon: CreditCard, href: '/finance', color: 'text-orange-500 bg-orange-500/8 border-orange-500/25 hover:bg-orange-500/15' },
]

export function QuickActions() {
  const router = useRouter()

  const handleAction = (href: string) => {
    router.push(href)
  }

  return (
    <div className="space-y-3 w-full">
      <h3 className="text-xs font-bold text-muted-foreground/80 uppercase tracking-wider">Quick Actions</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {actions.map((act) => {
          const Icon = act.icon
          return (
            <button
              key={act.label}
              onClick={() => handleAction(act.href)}
              className={cn(
                "flex flex-col items-center justify-center gap-3 p-4 rounded-2xl border backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-lg group focus:outline-none cursor-pointer",
                act.color
              )}
            >
              <div className="p-3 bg-background/90 dark:bg-zinc-950/90 rounded-xl border border-border/10 shadow-xs transition-transform group-hover:scale-110">
                <Icon className="h-5 w-5" />
              </div>
              <span className="text-xs font-bold tracking-tight text-foreground">{act.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
