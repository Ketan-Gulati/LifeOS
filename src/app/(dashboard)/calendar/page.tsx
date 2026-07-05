'use client'

import * as React from 'react'
import { Plus, Trash2, Edit, Calendar } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { CalendarHeader } from '@/components/calendar/CalendarHeader'
import { CalendarSidebar } from '@/components/calendar/CalendarSidebar'
import { MonthView } from '@/components/calendar/MonthView'
import { WeekDayView } from '@/components/calendar/WeekDayView'
import { EventFormDialog } from '@/components/calendar/EventFormDialog'
import { cn } from '@/lib/utils'

const mockLifeAreas = [
  { id: 'la1', name: 'Work' },
  { id: 'la2', name: 'Health' },
  { id: 'la3', name: 'Personal' },
]

const mockProjects = [
  { id: 'p1', name: 'LifeOS Launch MVP' },
  { id: 'p2', name: 'Health & Wellness Optimization' },
]

// Mock initial data
const initialTasks = [
  { id: 't1', title: 'Schedule weekly planning layout', due_date: null, duration: 60, completed: false },
  { id: 't2', title: 'Gym cardio run', due_date: `${new Date().toISOString().substring(0, 10)}T08:00:00.000Z`, duration: 45, completed: false },
  { id: 't3', title: 'Weekly budget balancing', due_date: null, duration: 30, completed: false },
]

const initialEvents = [
  {
    id: 'e1',
    title: 'Product Sprint Kickoff',
    description: 'Establish milestones for upcoming development tasks.',
    start_time: `${new Date().toISOString().substring(0, 10)}T10:00:00.000Z`,
    end_time: `${new Date().toISOString().substring(0, 10)}T11:00:00.000Z`,
    location: 'Google Meet',
    color: '#3b82f6',
    category: 'Work',
    priority: 'High',
    is_time_block: false,
  },
  {
    id: 'e2',
    title: 'Gym Session',
    description: 'Leg day routine workout.',
    start_time: `${new Date().toISOString().substring(0, 10)}T17:00:00.000Z`,
    end_time: `${new Date().toISOString().substring(0, 10)}T18:30:00.000Z`,
    location: 'Fitness Club',
    color: '#10b981',
    category: 'Gym',
    priority: 'Medium',
    is_time_block: true,
  },
]

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = React.useState<Date>(new Date())
  const [viewMode, setViewMode] = React.useState<'day' | 'week' | 'month' | 'agenda'>('week')
  
  const [events, setEvents] = React.useState<any[]>(initialEvents)
  const [tasks, setTasks] = React.useState<any[]>(initialTasks)

  const [isFormOpen, setIsFormOpen] = React.useState(false)
  const [editingEvent, setEditingEvent] = React.useState<any | null>(null)

  // Hotkey listener for navigation and event trigger
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA' ||
        document.activeElement?.tagName === 'SELECT'
      ) {
        return
      }

      switch (e.key.toLowerCase()) {
        case 'd':
          setViewMode('day')
          break
        case 'w':
          setViewMode('week')
          break
        case 'm':
          setViewMode('month')
          break
        case 'a':
          setViewMode('agenda')
          break
        case 'n':
          setEditingEvent(null)
          setIsFormOpen(true)
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const handleNavigate = (direction: 'prev' | 'next' | 'today') => {
    const nextDate = new Date(currentDate)
    
    if (direction === 'today') {
      setCurrentDate(new Date())
      return
    }

    const step = direction === 'next' ? 1 : -1

    if (viewMode === 'day') {
      nextDate.setDate(currentDate.getDate() + step)
    } else if (viewMode === 'week') {
      nextDate.setDate(currentDate.getDate() + step * 7)
    } else if (viewMode === 'month') {
      nextDate.setMonth(currentDate.getMonth() + step)
    } else {
      nextDate.setDate(currentDate.getDate() + step * 7)
    }

    setCurrentDate(nextDate)
  }

  // Create or Edit Events
  const handleCreateOrUpdateEvent = (data: any) => {
    if (data.id) {
      setEvents((prev) => prev.map((e) => (e.id === data.id ? { ...e, ...data } : e)))
    } else {
      setEvents((prev) => [
        ...prev,
        {
          ...data,
          id: crypto.randomUUID(),
        },
      ])
    }
    setEditingEvent(null)
  }

  const handleSelectEvent = (event: any) => {
    setEditingEvent(event)
    setIsFormOpen(true)
  }

  const handleSelectTask = (task: any) => {
    // Toggle completion on selecting task inside calendar view
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, completed: !t.completed } : t))
    )
  }

  // Drag and drop task onto slot
  const handleDragTaskOverSlot = (taskId: string, date: Date, hour: number) => {
    const dateStr = date.toISOString().substring(0, 10)
    const formattedHour = hour.toString().padStart(2, '0')
    const startISO = `${dateStr}T${formattedHour}:00:00.000Z`

    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, due_date: startISO } : t))
    )
  }

  const unscheduledTasks = React.useMemo(() => {
    return tasks.filter((t) => !t.due_date)
  }, [tasks])

  return (
    <div className="flex flex-col lg:flex-row gap-6 w-full animate-in fade-in slide-in-from-bottom-2 duration-400">
      {/* Sidebar navigation */}
      <CalendarSidebar
        unscheduledTasks={unscheduledTasks}
        currentDate={currentDate}
        onDateSelect={setCurrentDate}
      />

      {/* Main Workspace Calendar views */}
      <div className="flex-1 space-y-4">
        {/* Navigation / Header */}
        <div className="flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-bold tracking-tight bg-gradient-to-r from-foreground via-foreground/90 to-muted-foreground bg-clip-text text-transparent">
                Calendar Workspace
              </h2>
              <p className="text-[10px] text-muted-foreground">Hotkeys: D (Day) • W (Week) • M (Month) • A (Agenda) • N (New)</p>
            </div>
            <Button
              onClick={() => {
                setEditingEvent(null)
                setIsFormOpen(true)
              }}
              className="gap-1.5 text-xs h-9 rounded-xl font-semibold cursor-pointer shrink-0"
            >
              <Plus className="h-4 w-4" />
              <span>Schedule Event</span>
            </Button>
          </div>

          <CalendarHeader
            currentDate={currentDate}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            onNavigate={handleNavigate}
          />
        </div>

        {/* Selected view layout */}
        {viewMode === 'month' && (
          <MonthView
            currentDate={currentDate}
            events={events}
            tasks={tasks}
            onSelectEvent={handleSelectEvent}
            onSelectTask={handleSelectTask}
          />
        )}

        {(viewMode === 'day' || viewMode === 'week') && (
          <WeekDayView
            currentDate={currentDate}
            events={events}
            tasks={tasks}
            viewMode={viewMode}
            onSelectEvent={handleSelectEvent}
            onSelectTask={handleSelectTask}
            onDragTaskOverSlot={handleDragTaskOverSlot}
            onResizeEvent={() => {}}
          />
        )}

        {viewMode === 'agenda' && (
          <Card className="glass-card">
            <CardContent className="p-4 space-y-3.5 max-h-[500px] overflow-y-auto scrollbar-none">
              {events.length === 0 ? (
                <div className="py-12 text-center text-[10px] text-muted-foreground select-none">
                  No upcoming scheduled events.
                </div>
              ) : (
                events.map((e) => (
                  <div
                    key={e.id}
                    onClick={() => handleSelectEvent(e)}
                    className="p-3 rounded-lg border border-border/20 bg-secondary/10 flex items-center justify-between gap-4 cursor-pointer hover:bg-secondary/20 transition-all"
                  >
                    <div className="space-y-1">
                      <h4 className="text-xs font-bold text-foreground">{e.title}</h4>
                      <p className="text-[9px] text-muted-foreground">{e.description}</p>
                    </div>
                    <span className="text-[8px] font-bold font-mono px-2 py-0.5 rounded-full bg-secondary text-muted-foreground border border-border/20">
                      {e.category}
                    </span>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Form Dialog picker popup */}
      <EventFormDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSubmit={handleCreateOrUpdateEvent}
        initialData={editingEvent}
        lifeAreas={mockLifeAreas}
        tasks={tasks}
        projects={mockProjects}
      />
    </div>
  )
}
