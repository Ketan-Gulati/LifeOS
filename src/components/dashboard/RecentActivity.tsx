'use client'

import * as React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Activity, CheckSquare, PlusCircle, Flame } from 'lucide-react'
import { EmptyState } from './EmptyState'

interface RecentActivityProps {
  tasks: any[]
  habits: any[]
  habitLogs: any[]
}

export function RecentActivity({ tasks, habits, habitLogs }: RecentActivityProps) {
  const items = React.useMemo(() => {
    const list: any[] = []

    // 1. Process completed tasks
    tasks.forEach(t => {
      if (t.completed && t.completed_at) {
        const timeVal = new Date(t.completed_at).getTime()
        list.push({
          text: `Completed task: ${t.title}`,
          rawTime: timeVal,
          time: formatTimeAgo(timeVal),
          icon: CheckSquare,
          color: 'text-blue-500 bg-blue-500/10'
        })
      }
    })

    // 2. Process logged habits
    habitLogs.forEach(log => {
      const habit = habits.find(h => h.id === log.habit_id)
      if (habit) {
        const timeVal = new Date(log.created_at || new Date()).getTime()
        list.push({
          text: `Logged habit: ${habit.name}`,
          rawTime: timeVal,
          time: formatTimeAgo(timeVal),
          icon: Flame,
          color: 'text-emerald-500 bg-emerald-500/10'
        })
      }
    })

    // Sort descending by rawTime
    return list.sort((a, b) => b.rawTime - a.rawTime).slice(0, 5)
  }, [tasks, habits, habitLogs])

  function formatTimeAgo(epoch: number) {
    const diffMs = new Date().getTime() - epoch
    const diffSecs = Math.floor(diffMs / 1000)
    const diffMins = Math.floor(diffSecs / 60)
    const diffHours = Math.floor(diffMins / 60)
    const diffDays = Math.floor(diffHours / 24)

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins} min ago`
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`
  }

  return (
    <Card className="glass-card h-full flex flex-col">
      <CardHeader className="pb-3 border-b border-border/20">
        <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground/85 flex items-center gap-1.5">
          <Activity className="h-3.5 w-3.5" />
          Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-4 flex-1 overflow-y-auto max-h-[300px] scrollbar-none">
        {items.length === 0 ? (
          <EmptyState
            icon={PlusCircle}
            title="No recent activity"
            description="Actions you perform across LifeOS modules will appear here."
          />
        ) : (
          <div className="space-y-3">
            {items.map((act, idx) => {
              const Icon = act.icon
              return (
                <div key={idx} className="flex gap-2.5 items-start text-[10px]">
                  <div className={`p-1.5 rounded-lg shrink-0 ${act.color}`}>
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  <div className="space-y-0.5 min-w-0">
                    <p className="font-semibold text-foreground leading-tight truncate">
                      {act.text}
                    </p>
                    <span className="text-[8px] text-muted-foreground block font-mono">{act.time}</span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
