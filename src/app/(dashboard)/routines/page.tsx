'use client'

import * as React from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Plus, Clock, Trash2, CalendarDays } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { EmptyState } from '@/components/dashboard/EmptyState'
import { cn } from '@/lib/utils'

const initialRoutines = [
  { id: 'r1', name: 'Morning Ritual & Meditation', description: 'Mindfulness and breath exercises.', time: '08:00 AM', days: [0, 1, 2, 3, 4, 5, 6] },
  { id: 'r2', name: 'Deep Work: Design LifeOS', description: 'Core system coding and UX improvements.', time: '09:30 AM', days: [1, 2, 3, 4, 5] },
  { id: 'r3', name: 'Gym Cardio Session', description: 'Interval treadmill cardio runs.', time: '05:30 PM', days: [1, 3, 5] },
  { id: 'r4', name: 'Weekly Finance Balance Audit', description: 'Verify savings, deposits, and remaining budget allocation.', time: '10:00 AM', days: [6] },
]

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function RoutinesPage() {
  const [routines, setRoutines] = React.useState<any[]>(initialRoutines)
  const [name, setName] = React.useState('')
  const [description, setDescription] = React.useState('')
  const [time, setTime] = React.useState('08:00')
  const [selectedDays, setSelectedDays] = React.useState<number[]>([])
  
  const [isAdding, setIsAdding] = React.useState(false)

  const toggleDay = (dayIndex: number) => {
    setSelectedDays(prev =>
      prev.includes(dayIndex) ? prev.filter(d => d !== dayIndex) : [...prev, dayIndex]
    )
  }

  const handleAddRoutine = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return

    const [hrs, mins] = time.split(':')
    const hrsNum = parseInt(hrs)
    const ampm = hrsNum >= 12 ? 'PM' : 'AM'
    const formattedHrs = hrsNum % 12 || 12
    const displayTime = `${formattedHrs.toString().padStart(2, '0')}:${mins} ${ampm}`

    setRoutines(prev => [
      ...prev,
      {
        id: crypto.randomUUID(),
        name: name.trim(),
        description: description.trim(),
        time: displayTime,
        days: selectedDays.length > 0 ? selectedDays : [0, 1, 2, 3, 4, 5, 6],
      },
    ])

    setName('')
    setDescription('')
    setTime('08:00')
    setSelectedDays([])
    setIsAdding(false)
  }

  const handleDeleteRoutine = (id: string) => {
    setRoutines(prev => prev.filter(r => r.id !== id))
  }

  return (
    <div className="space-y-6 w-full animate-in fade-in slide-in-from-bottom-2 duration-400">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-border/20 pb-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight bg-gradient-to-r from-foreground via-foreground/90 to-muted-foreground bg-clip-text text-transparent">
            Smart Routines
          </h2>
          <p className="text-[10px] text-muted-foreground">Automate repeating weekly task templates based on days of the week.</p>
        </div>
        <Button
          onClick={() => setIsAdding(!isAdding)}
          className="gap-1.5 text-xs h-9 rounded-xl font-semibold cursor-pointer shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>{isAdding ? 'Close Builder' : 'New Routine'}</span>
        </Button>
      </div>

      {/* Routine Creator Form */}
      {isAdding && (
        <Card className="glass-card max-w-xl w-full border border-primary/20 bg-primary/5 animate-in slide-in-from-top-2 duration-300">
          <CardHeader className="pb-2 border-b border-border/10">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-primary">Routine Planner Builder</CardTitle>
            <CardDescription className="text-[10px] text-muted-foreground">Compose a template that will automatically spawn tasks for you.</CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            <form onSubmit={handleAddRoutine} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">Routine Name</label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Gym Session"
                    className="text-xs h-9 bg-secondary/15 border-border/40 focus:border-primary/20"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">Target Time</label>
                  <Input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="text-xs h-9 bg-secondary/15 border-border/40 focus:border-primary/20 px-2"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">Description</label>
                <Input
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Focus on chest, shoulders..."
                  className="text-xs h-9 bg-secondary/15 border-border/40 focus:border-primary/20"
                />
              </div>

              {/* Day Selector */}
              <div className="space-y-2">
                <label className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider block">Target Weekdays</label>
                <div className="flex gap-1.5 overflow-x-auto py-1">
                  {weekdays.map((day, idx) => {
                    const active = selectedDays.includes(idx)
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleDay(idx)}
                        className={cn(
                          "h-8 w-11 rounded-lg border text-[10px] font-bold transition-all cursor-pointer shrink-0",
                          active
                            ? "bg-primary border-primary text-primary-foreground shadow-sm"
                            : "bg-secondary/40 border-border/30 text-muted-foreground hover:bg-secondary"
                        )}
                      >
                        {day}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="flex gap-2 justify-end border-t border-border/10 pt-3.5">
                <Button type="button" variant="outline" size="sm" onClick={() => setIsAdding(false)} className="h-8 text-[10px] px-3 border-border/50 cursor-pointer">
                  Cancel
                </Button>
                <Button type="submit" size="sm" className="h-8 text-[10px] px-3.5 cursor-pointer">
                  Save Template
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Routine Grid Listing */}
      {routines.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="No routine templates"
          description="Create recurring weekly planning templates so you don't have to recreate them."
          actionLabel="Create Routine"
          onAction={() => setIsAdding(true)}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {routines.map((routine) => (
            <Card key={routine.id} className="glass-card hover:shadow-md transition-all duration-200 relative group w-full">
              <CardContent className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-0.5">
                    <h3 className="text-xs font-bold text-foreground">{routine.name}</h3>
                    {routine.description && (
                      <p className="text-[10px] text-muted-foreground leading-relaxed">
                        {routine.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-[9px] text-muted-foreground/80 font-medium">
                  <Clock className="h-3.5 w-3.5" />
                  <span className="font-semibold">{routine.time}</span>
                </div>

                {/* Scheduled Days Display */}
                <div className="flex gap-1 pt-1">
                  {weekdays.map((day, idx) => {
                    const active = routine.days.includes(idx)
                    return (
                      <span
                        key={day}
                        className={cn(
                          "text-[8px] font-bold px-1.5 py-0.5 rounded-md",
                          active
                            ? "bg-primary/10 text-primary border border-primary/20"
                            : "bg-secondary/20 text-muted-foreground/50 border border-transparent"
                        )}
                      >
                        {day}
                      </span>
                    )
                  })}
                </div>

                {/* Hover Delete Action */}
                <button
                  onClick={() => handleDeleteRoutine(routine.id)}
                  className="absolute right-3 top-3 p-1 rounded-md bg-background/80 dark:bg-zinc-900/80 border border-border/30 opacity-0 group-hover:opacity-100 hover:text-destructive transition-all cursor-pointer z-10"
                >
                  <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
                </button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
