'use client'

import * as React from 'react'
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react'
import { cn } from '@/lib/utils'

interface CalendarHeaderProps {
  currentDate: Date
  viewMode: 'day' | 'week' | 'month' | 'agenda'
  onViewModeChange: (mode: 'day' | 'week' | 'month' | 'agenda') => void
  onNavigate: (direction: 'prev' | 'next' | 'today') => void
}

export function CalendarHeader({
  currentDate,
  viewMode,
  onViewModeChange,
  onNavigate,
}: CalendarHeaderProps) {
  const getHeaderLabel = () => {
    if (viewMode === 'day') {
      return currentDate.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
    }
    if (viewMode === 'week') {
      const startOfWeek = new Date(currentDate)
      startOfWeek.setDate(currentDate.getDate() - currentDate.getDay())
      const endOfWeek = new Date(startOfWeek)
      endOfWeek.setDate(startOfWeek.getDate() + 6)

      const startMonth = startOfWeek.toLocaleDateString(undefined, { month: 'short' })
      const endMonth = endOfWeek.toLocaleDateString(undefined, { month: 'short' })
      
      if (startMonth === endMonth) {
        return `${startMonth} ${startOfWeek.getFullYear()}`
      }
      return `${startMonth} - ${endMonth} ${startOfWeek.getFullYear()}`
    }
    return currentDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
  }

  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-border/20">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-primary/10 rounded-xl text-primary border border-primary/20 shrink-0">
          <Calendar className="h-5 w-5" />
        </div>
        <div className="flex items-center gap-1.5">
          <h2 className="text-sm font-bold tracking-tight text-foreground select-none min-w-[140px]">
            {getHeaderLabel()}
          </h2>
          <div className="flex border border-border/30 rounded-lg p-0.5 bg-secondary/20">
            <button
              onClick={() => onNavigate('prev')}
              className="p-1 rounded-md text-muted-foreground hover:text-foreground cursor-pointer hover:bg-secondary"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => onNavigate('today')}
              className="px-2.5 py-0.5 rounded-md text-[9px] font-bold text-muted-foreground hover:text-foreground cursor-pointer hover:bg-secondary"
            >
              Today
            </button>
            <button
              onClick={() => onNavigate('next')}
              className="p-1 rounded-md text-muted-foreground hover:text-foreground cursor-pointer hover:bg-secondary"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex border border-border/30 rounded-lg p-0.5 bg-secondary/20 shrink-0 self-end sm:self-auto">
        {(['day', 'week', 'month', 'agenda'] as const).map((mode) => (
          <button
            key={mode}
            onClick={() => onViewModeChange(mode)}
            className={cn(
              "px-3 py-1.5 rounded-md text-[9.5px] font-bold capitalize transition-all cursor-pointer",
              viewMode === mode
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {mode}
          </button>
        ))}
      </div>
    </div>
  )
}
