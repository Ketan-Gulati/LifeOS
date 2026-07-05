'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

interface WeekDayViewProps {
  currentDate: Date
  events: any[]
  tasks: any[]
  viewMode: 'day' | 'week'
  onSelectEvent: (event: any) => void
  onSelectTask: (task: any) => void
  onDragTaskOverSlot: (taskId: string, date: Date, hour: number) => void
  onResizeEvent: (eventId: string, newDurationHours: number) => void
}

const hours = Array.from({ length: 24 }, (_, i) => i)

export function WeekDayView({
  currentDate,
  events,
  tasks,
  viewMode,
  onSelectEvent,
  onSelectTask,
  onDragTaskOverSlot,
}: WeekDayViewProps) {
  const daysToRender = React.useMemo(() => {
    if (viewMode === 'day') {
      return [new Date(currentDate)]
    }

    const currentDay = currentDate.getDay()
    const diff = currentDate.getDate() - currentDay
    const startOfWeek = new Date(currentDate)
    startOfWeek.setDate(diff)

    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(startOfWeek)
      d.setDate(startOfWeek.getDate() + i)
      return d
    })
  }, [currentDate, viewMode])

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = (e: React.DragEvent, date: Date, hour: number) => {
    e.preventDefault()
    const taskId = e.dataTransfer.getData('text/plain')
    if (taskId) {
      onDragTaskOverSlot(taskId, date, hour)
    }
  }

  const getEventCoordinate = (item: any) => {
    const start = new Date(item.start_time)
    const end = new Date(item.end_time)

    const startHour = start.getHours() + start.getMinutes() / 60
    const endHour = end.getHours() + end.getMinutes() / 60
    const duration = Math.max(endHour - startHour, 0.5) // minimum half hour

    return {
      top: `${startHour * 48}px`,
      height: `${duration * 48}px`,
    }
  }

  const formatHourLabel = (h: number) => {
    const ampm = h >= 12 ? 'PM' : 'AM'
    const displayH = h % 12 || 12
    return `${displayH}:00 ${ampm}`
  }

  return (
    <div className="flex flex-col flex-1 border border-border/30 rounded-xl overflow-hidden bg-secondary/10">
      <div className="grid grid-cols-[60px_1fr] border-b border-border/20 bg-secondary/20 items-center">
        <div className="text-[9px] font-bold text-muted-foreground/50 text-center py-2 border-r border-border/15">GMT</div>
        <div className="grid" style={{ gridTemplateColumns: `repeat(${daysToRender.length}, 1fr)` }}>
          {daysToRender.map((date) => {
            const dayLabel = date.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' })
            return (
              <div key={date.toISOString()} className="text-center py-2 text-[10px] font-bold text-muted-foreground border-r border-border/10 last:border-r-0">
                {dayLabel}
              </div>
            )
          })}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto max-h-[500px] relative select-none">
        <div className="grid grid-cols-[60px_1fr] relative">
          <div className="border-r border-border/15 bg-secondary/5">
            {hours.map((h) => (
              <div key={h} className="h-12 border-b border-border/10 pr-2 text-right text-[8px] font-bold text-muted-foreground/60 pt-1 font-mono">
                {formatHourLabel(h)}
              </div>
            ))}
          </div>

          <div className="grid relative" style={{ gridTemplateColumns: `repeat(${daysToRender.length}, 1fr)` }}>
            <div className="absolute inset-0 grid grid-rows-24 pointer-events-none">
              {hours.map((h) => (
                <div key={`line-${h}`} className="h-12 border-b border-border/10 last:border-b-0 w-full" />
              ))}
            </div>

            {daysToRender.map((date) => {
              const dayStr = date.toISOString().substring(0, 10)
              const dayEvents = events.filter((e) => e.start_time.startsWith(dayStr))
              const dayTasks = tasks.filter((t) => t.due_date && t.due_date.startsWith(dayStr))

              return (
                <div key={date.toISOString()} className="relative border-r border-border/10 last:border-r-0 h-[1152px]">
                  {hours.map((h) => (
                    <div
                      key={`slot-${h}`}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleDrop(e, date, h)}
                      className="absolute left-0 right-0 h-12 hover:bg-primary/5 transition-all z-0 cursor-crosshair"
                      style={{ top: `${h * 48}px` }}
                    />
                  ))}

                  {dayTasks.map((t) => {
                    const coord = getEventCoordinate({
                      start_time: t.due_date,
                      end_time: new Date(new Date(t.due_date!).getTime() + (t.duration || 60) * 60000).toISOString(),
                    })

                    return (
                      <div
                        key={`task-${t.id}`}
                        onClick={() => onSelectTask(t)}
                        className={cn(
                          "absolute left-1 right-1 rounded-lg border text-[9px] p-1.5 shadow-xs overflow-hidden cursor-pointer select-none transition-all duration-150 z-10 flex flex-col justify-between",
                          t.completed
                            ? "bg-emerald-500/10 border-emerald-500/20 text-muted-foreground line-through"
                            : "bg-amber-500/20 border-amber-500/30 text-amber-950 dark:text-amber-100"
                        )}
                        style={coord}
                      >
                        <div className="font-bold truncate">{t.title}</div>
                        {t.duration && <div className="text-[7px] opacity-70 font-mono">{t.duration} min</div>}
                      </div>
                    )
                  })}

                  {dayEvents.map((e) => {
                    const coord = getEventCoordinate(e)
                    return (
                      <div
                        key={`evt-${e.id}`}
                        onClick={() => onSelectEvent(e)}
                        className="absolute left-1 right-1 rounded-lg border text-[9px] p-1.5 shadow-xs overflow-hidden cursor-pointer select-none transition-all duration-150 z-10 flex flex-col justify-between"
                        style={{
                          ...coord,
                          backgroundColor: `${e.color}20`,
                          borderColor: `${e.color}40`,
                          color: e.color,
                        }}
                      >
                        <div className="font-bold truncate">{e.title}</div>
                        {e.location && <div className="text-[7px] truncate opacity-80">📍 {e.location}</div>}
                      </div>
                    )
                  })}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
