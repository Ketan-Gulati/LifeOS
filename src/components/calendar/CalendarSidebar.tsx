'use client'

import * as React from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { ListChecks, CalendarDays, CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface CalendarSidebarProps {
  unscheduledTasks: any[]
  currentDate: Date
  onDateSelect: (date: Date) => void
}

export function CalendarSidebar({ unscheduledTasks, currentDate, onDateSelect }: CalendarSidebarProps) {
  const currentMonth = currentDate.getMonth()
  const currentYear = currentDate.getFullYear()

  const firstDay = new Date(currentYear, currentMonth, 1).getDay()
  const totalDays = new Date(currentYear, currentMonth + 1, 0).getDate()
  
  const days = Array.from({ length: totalDays }, (_, i) => i + 1)
  const padding = Array.from({ length: firstDay }, () => null)
  const gridCells = [...padding, ...days]

  const weekdays = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('text/plain', taskId)
    e.dataTransfer.effectAllowed = 'move'
  }

  return (
    <div className="w-full lg:w-64 shrink-0 space-y-6">
      {/* Mini Calendar */}
      <Card className="glass-card">
        <div className="p-3 border-b border-border/20">
          <h3 className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/80 flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5" />
            Mini Calendar
          </h3>
        </div>
        <CardContent className="p-3">
          <div className="grid grid-cols-7 text-center text-[9px] font-bold text-muted-foreground/60 mb-1 select-none">
            {weekdays.map((d, i) => <div key={i}>{d}</div>)}
          </div>
          <div className="grid grid-cols-7 text-center gap-1">
            {gridCells.map((day, idx) => {
              if (day === null) return <div key={`pad-${idx}`} />
              
              const isSelected =
                day === currentDate.getDate() &&
                currentMonth === currentDate.getMonth() &&
                currentYear === currentDate.getFullYear()
              
              const isToday =
                day === new Date().getDate() &&
                currentMonth === new Date().getMonth() &&
                currentYear === new Date().getFullYear()

              return (
                <button
                  key={day}
                  onClick={() => onDateSelect(new Date(currentYear, currentMonth, day))}
                  className={cn(
                    "h-6 w-full rounded-md text-[9px] font-mono transition-all font-semibold flex items-center justify-center cursor-pointer",
                    isSelected ? "bg-primary text-primary-foreground font-bold" : "",
                    isToday && !isSelected ? "bg-primary/15 text-primary" : "",
                    !isSelected && !isToday ? "text-muted-foreground hover:bg-secondary" : ""
                  )}
                >
                  {day}
                </button>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Unscheduled Tasks */}
      <Card className="glass-card">
        <div className="p-3 border-b border-border/20">
          <h3 className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/80 flex items-center gap-1.5">
            <ListChecks className="h-3.5 w-3.5" />
            Unscheduled Tasks
          </h3>
        </div>
        <CardContent className="p-3 space-y-2 max-h-[300px] overflow-y-auto scrollbar-none">
          {unscheduledTasks.length === 0 ? (
            <div className="py-8 flex flex-col items-center justify-center text-center text-muted-foreground gap-1.5 select-none">
              <CheckCircle2 className="h-6 w-6 text-emerald-500/60" />
              <p className="text-[9px] font-medium leading-relaxed max-w-[120px]">
                All tasks are scheduled!
              </p>
            </div>
          ) : (
            unscheduledTasks.map((t) => (
              <div
                key={t.id}
                draggable
                onDragStart={(e) => handleDragStart(e, t.id)}
                className="p-2 rounded-lg bg-secondary/30 border border-border/20 text-[9.5px] cursor-grab active:cursor-grabbing hover:bg-secondary/50 transition-all font-semibold select-none"
              >
                {t.title}
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  )
}
