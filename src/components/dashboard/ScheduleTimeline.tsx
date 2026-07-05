'use client'

import * as React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Clock, CalendarDays, CheckCircle } from 'lucide-react'
import { EmptyState } from './EmptyState'
import { cn } from '@/lib/utils'
import { supabase } from '@/lib/supabase'

interface ScheduleTimelineProps {
  events: any[]
  routines: any[]
  routineInstances: any[]
  onRefresh: () => void
}

export function ScheduleTimeline({ events, routines, routineInstances, onRefresh }: ScheduleTimelineProps) {
  const toggleRoutine = async (routineId: string, isCompleted: boolean) => {
    const todayDateString = new Date().toLocaleDateString('sv-SE')

    if (isCompleted) {
      // Delete instance
      const { error } = await supabase
        .from('routine_instances')
        .delete()
        .eq('routine_id', routineId)
        .eq('completed_date', todayDateString)
      if (!error) onRefresh()
    } else {
      // Create instance
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { error } = await supabase
          .from('routine_instances')
          .insert({
            user_id: user.id,
            routine_id: routineId,
            completed_date: todayDateString,
          })
        if (!error) onRefresh()
      }
    }
  }

  const items: any[] = []

  // Add calendar events
  events.forEach(ev => {
    const start = new Date(ev.start_time)
    const end = new Date(ev.end_time)
    const diffMs = end.getTime() - start.getTime()
    const diffMins = Math.round(diffMs / 60000)
    const duration = diffMins >= 60 
      ? `${Math.floor(diffMins / 60)}h${diffMins % 60 > 0 ? ` ${diffMins % 60}m` : ''}`
      : `${diffMins}m`

    items.push({
      id: ev.id,
      type: 'event',
      time: start.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      title: ev.title,
      duration,
      category: ev.category || 'Calendar',
      completed: false,
      rawTime: start.getHours() * 60 + start.getMinutes()
    })
  })

  // Add routines
  routines.forEach(r => {
    const isCompleted = routineInstances.some(inst => inst.routine_id === r.id)
    const timeParts = r.target_time ? r.target_time.split(':') : ['08', '00']
    const minutes = parseInt(timeParts[0]) * 60 + parseInt(timeParts[1] || '00')

    items.push({
      id: r.id,
      type: 'routine',
      time: r.target_time 
        ? new Date(`2000-01-01T${r.target_time}`).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
        : '08:00 AM',
      title: r.name,
      duration: 'Routine',
      category: r.frequency || 'Daily',
      completed: isCompleted,
      rawTime: minutes
    })
  })

  const sortedItems = items.sort((a, b) => a.rawTime - b.rawTime)

  return (
    <Card className="glass-card h-full flex flex-col">
      <CardHeader className="pb-3 border-b border-border/20 flex flex-row items-center justify-between space-y-0">
        <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground/85 flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5" />
          Today's Schedule
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-4 flex-1 overflow-y-auto max-h-[300px] scrollbar-none">
        {sortedItems.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title="Schedule is clear"
            description="You don't have any events or time blocks scheduled for today."
          />
        ) : (
          <div className="relative pl-4 border-l border-border/50 space-y-4 ml-1.5 py-1">
            {sortedItems.map((ev, idx) => (
              <div key={idx} className="relative group flex items-start justify-between gap-2">
                {/* Timeline dot */}
                <div className={cn(
                  "absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-background transition-colors",
                  ev.type === 'routine' 
                    ? (ev.completed ? "bg-emerald-500" : "bg-amber-500/60") 
                    : "bg-primary"
                )} />
                
                <div className="space-y-0.5 min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-bold text-primary bg-primary/5 px-1.5 py-0.5 rounded-md">
                      {ev.time}
                    </span>
                    <span className="text-[8px] text-muted-foreground">({ev.duration})</span>
                  </div>
                  <h4 className={cn(
                    "text-[10.5px] font-semibold leading-tight truncate",
                    ev.completed ? "line-through text-muted-foreground" : "text-foreground"
                  )}>
                    {ev.title}
                  </h4>
                  <span className="text-[8px] text-muted-foreground/85 font-medium tracking-wide">
                    {ev.category}
                  </span>
                </div>

                {ev.type === 'routine' && (
                  <button 
                    onClick={() => toggleRoutine(ev.id, ev.completed)}
                    className="p-1 rounded-md hover:bg-secondary/40 text-muted-foreground hover:text-foreground shrink-0 cursor-pointer"
                  >
                    <CheckCircle className={cn("h-4 w-4", ev.completed ? "text-emerald-500" : "text-muted-foreground/40")} />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
