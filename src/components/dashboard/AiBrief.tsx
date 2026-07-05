'use client'

import * as React from 'react'
import { Brain, Star, ListChecks, CalendarRange } from 'lucide-react'
import { Card } from '@/components/ui/card'

interface AiBriefProps {
  tasks: any[]
}

export function AiBrief({ tasks }: AiBriefProps) {
  const startOfDay = new Date()
  startOfDay.setHours(0, 0, 0, 0)
  const endOfDay = new Date()
  endOfDay.setHours(23, 59, 59, 999)

  const fortyEightHoursLater = new Date()
  fortyEightHoursLater.setHours(fortyEightHoursLater.getHours() + 48)

  // Filter tasks due today
  const todayTasks = tasks.filter(t => {
    if (!t.due_date) return false
    const d = new Date(t.due_date)
    return d >= startOfDay && d <= endOfDay
  })

  // Focus: up to 3 highest priority tasks due today
  const priorityOrder: Record<string, number> = { 'High': 1, 'Medium': 2, 'Low': 3 }
  const focusTasks = todayTasks
    .filter(t => !t.completed)
    .sort((a, b) => {
      const pA = a.priority?.name || 'Low'
      const pB = b.priority?.name || 'Low'
      return (priorityOrder[pA] || 3) - (priorityOrder[pB] || 3)
    })
    .slice(0, 3)

  // Reminders: incomplete tasks due within next 48 hours (excluding today)
  const reminderTasks = tasks.filter(t => {
    if (!t.due_date || t.completed) return false
    const d = new Date(t.due_date)
    return d > endOfDay && d <= fortyEightHoursLater
  })

  return (
    <div className="space-y-3 w-full">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Brain className="h-4.5 w-4.5 text-primary" />
          <h3 className="text-xs font-bold text-muted-foreground/80 uppercase tracking-wider">AI Daily Brief</h3>
        </div>
        <span className="text-[9px] bg-primary/10 text-primary px-2.5 py-0.5 rounded-full font-bold">
          DAILY INSIGHTS
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Today's Focus Widget */}
        <Card className="glass-card flex flex-col justify-between p-5 bg-gradient-to-br from-amber-500/5 to-transparent hover:shadow-md transition-all duration-200 min-h-[140px] relative group">
          <div className="flex justify-between items-start">
            <div className="p-2 bg-amber-500/10 rounded-xl text-amber-500 border border-amber-500/20 group-hover:scale-105 transition-transform">
              <Star className="h-5 w-5" />
            </div>
            <span className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest">Focus</span>
          </div>
          <div className="space-y-1 mt-4">
            <h4 className="text-xs font-bold text-foreground">Today's Focus</h4>
            {focusTasks.length > 0 ? (
              <ul className="text-[10.5px] text-muted-foreground list-disc pl-3 space-y-1">
                {focusTasks.map(t => (
                  <li key={t.id} className="truncate">{t.title}</li>
                ))}
              </ul>
            ) : (
              <p className="text-[10.5px] text-muted-foreground leading-relaxed italic">
                No high priority tasks due today.
              </p>
            )}
          </div>
        </Card>

        {/* Reminders Widget */}
        <Card className="glass-card flex flex-col justify-between p-5 bg-gradient-to-br from-blue-500/5 to-transparent hover:shadow-md transition-all duration-200 min-h-[140px] relative group">
          <div className="flex justify-between items-start">
            <div className="p-2 bg-blue-500/10 rounded-xl text-blue-500 border border-blue-500/20 group-hover:scale-105 transition-transform">
              <ListChecks className="h-5 w-5" />
            </div>
            <span className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest">Reminders</span>
          </div>
          <div className="space-y-1.5 mt-4">
            <h4 className="text-xs font-bold text-foreground">Important Reminders</h4>
            {reminderTasks.length > 0 ? (
              <ul className="text-[10.5px] text-muted-foreground list-disc pl-3 space-y-1">
                {reminderTasks.slice(0, 3).map(t => (
                  <li key={t.id} className="truncate">
                    {t.title} ({new Date(t.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })})
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[10.5px] text-muted-foreground leading-relaxed italic">
                All clear for the next 48 hours.
              </p>
            )}
          </div>
        </Card>

        {/* Suggestions Widget */}
        <Card className="glass-card flex flex-col justify-between p-5 bg-gradient-to-br from-purple-500/5 to-transparent hover:shadow-md transition-all duration-200 min-h-[140px] relative group">
          <div className="flex justify-between items-start">
            <div className="p-2 bg-purple-500/10 rounded-xl text-purple-500 border border-purple-500/20 group-hover:scale-105 transition-transform">
              <CalendarRange className="h-5 w-5" />
            </div>
            <span className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest">Suggestions</span>
          </div>
          <div className="space-y-1 mt-4">
            <h4 className="text-xs font-bold text-foreground">AI Plan Suggestions</h4>
            <p className="text-[10.5px] text-muted-foreground leading-relaxed">
              {todayTasks.filter(t => !t.completed).length === 0
                ? "You have no tasks scheduled for today. Start by creating today's priorities."
                : `You have ${todayTasks.filter(t => !t.completed).length} pending items to tackle today. Clear them to reach a 100% productivity score!`}
            </p>
          </div>
        </Card>
      </div>
    </div>
  )
}
