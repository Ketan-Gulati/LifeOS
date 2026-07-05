'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

interface MonthViewProps {
  currentDate: Date
  events: any[]
  tasks: any[]
  onSelectEvent: (event: any) => void
  onSelectTask: (task: any) => void
}

export function MonthView({ currentDate, events, tasks, onSelectEvent, onSelectTask }: MonthViewProps) {
  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const firstDayIndex = new Date(year, month, 1).getDay()
  const totalDays = new Date(year, month + 1, 0).getDate()

  const daysArray = Array.from({ length: totalDays }, (_, i) => i + 1)
  const paddingDays = Array.from({ length: firstDayIndex }, (_, i) => null)
  
  const gridCells = [...paddingDays, ...daysArray]

  const getDayItems = (day: number) => {
    const monthStr = (month + 1).toString().padStart(2, '0')
    const dayStr = day.toString().padStart(2, '0')
    const matchPrefix = `${year}-${monthStr}-${dayStr}`
    
    const dayEvents = events.filter((e) => e.start_time.startsWith(matchPrefix))
    const dayTasks = tasks.filter((t) => t.due_date && t.due_date.startsWith(matchPrefix))

    return {
      events: dayEvents,
      tasks: dayTasks,
    }
  }

  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  return (
    <div className="flex flex-col flex-1 border border-border/30 rounded-xl overflow-hidden bg-secondary/10">
      <div className="grid grid-cols-7 border-b border-border/20 bg-secondary/20">
        {weekdays.map((day) => (
          <div key={day} className="text-center py-2 text-[9px] font-bold uppercase tracking-wider text-muted-foreground">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 flex-1 min-h-[400px]">
        {gridCells.map((day, idx) => {
          if (day === null) {
            return <div key={`pad-${idx}`} className="border-r border-b border-border/15 bg-secondary/5" />
          }

          const { events: dayEvents, tasks: dayTasks } = getDayItems(day)
          const isToday =
            new Date().getDate() === day &&
            new Date().getMonth() === month &&
            new Date().getFullYear() === year

          return (
            <div
              key={day}
              className={cn(
                "border-r border-b border-border/15 p-1.5 flex flex-col gap-1 min-h-[90px] relative hover:bg-secondary/20 transition-all",
                isToday ? "bg-primary/5" : ""
              )}
            >
              <span
                className={cn(
                  "text-[10px] font-mono font-bold select-none h-5 w-5 flex items-center justify-center rounded-full",
                  isToday ? "bg-primary text-primary-foreground" : "text-muted-foreground"
                )}
              >
                {day}
              </span>

              <div className="flex-1 space-y-1 overflow-y-auto max-h-[80px] scrollbar-none">
                {dayTasks.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => onSelectTask(t)}
                    className={cn(
                      "w-full text-left text-[8px] font-semibold truncate px-1 py-0.5 rounded-md border text-foreground transition-all cursor-pointer flex items-center gap-1",
                      t.completed
                        ? "bg-emerald-500/10 border-emerald-500/20 text-muted-foreground line-through"
                        : "bg-amber-500/10 border-amber-500/20"
                    )}
                  >
                    <span className="h-1 w-1 rounded-full bg-amber-500 shrink-0" />
                    <span>{t.title}</span>
                  </button>
                ))}

                {dayEvents.map((e) => (
                  <button
                    key={e.id}
                    onClick={() => onSelectEvent(e)}
                    className="w-full text-left text-[8px] font-semibold truncate px-1 py-0.5 rounded-md border text-foreground transition-all cursor-pointer flex items-center gap-1"
                    style={{
                      backgroundColor: `${e.color}15`,
                      borderColor: `${e.color}30`,
                    }}
                  >
                    <span className="h-1.5 w-1.5 rounded-full shrink-0" style={{ backgroundColor: e.color }} />
                    <span>{e.title}</span>
                  </button>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
