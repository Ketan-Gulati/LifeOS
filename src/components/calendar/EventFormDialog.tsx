'use client'

import * as React from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Calendar, MapPin, Palette } from 'lucide-react'

interface EventFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: any) => void
  initialData?: any
  lifeAreas?: any[]
  tasks?: any[]
  projects?: any[]
}

const categories = ['Work', 'Study', 'Gym', 'Meetings', 'Personal', 'Custom']
const colors = ['#3b82f6', '#10b981', '#f43f5e', '#f59e0b', '#8b5cf6', '#ec4899', '#f97316']

export function EventFormDialog({
  open,
  onOpenChange,
  onSubmit,
  initialData,
  lifeAreas = [],
  tasks = [],
  projects = [],
}: EventFormDialogProps) {
  const [title, setTitle] = React.useState('')
  const [description, setDescription] = React.useState('')
  const [location, setLocation] = React.useState('')
  const [category, setCategory] = React.useState('Personal')
  const [priority, setPriority] = React.useState('Medium')
  const [color, setColor] = React.useState('#3b82f6')
  const [startDate, setStartDate] = React.useState('')
  const [startTime, setStartTime] = React.useState('09:00')
  const [endDate, setEndDate] = React.useState('')
  const [endTime, setEndTime] = React.useState('10:00')
  const [isTimeBlock, setIsTimeBlock] = React.useState(false)
  const [lifeAreaId, setLifeAreaId] = React.useState('')
  const [linkedTaskId, setLinkedTaskId] = React.useState('')
  const [linkedProjectId, setLinkedProjectId] = React.useState('')

  React.useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || '')
      setDescription(initialData.description || '')
      setLocation(initialData.location || '')
      setCategory(initialData.category || 'Personal')
      setPriority(initialData.priority || 'Medium')
      setColor(initialData.color || '#3b82f6')
      setIsTimeBlock(initialData.is_time_block || false)
      setLifeAreaId(initialData.life_area_id || '')
      setLinkedTaskId(initialData.linked_task_id || '')
      setLinkedProjectId(initialData.linked_project_id || '')

      if (initialData.start_time) {
        const s = new Date(initialData.start_time)
        setStartDate(s.toISOString().substring(0, 10))
        setStartTime(s.toTimeString().substring(0, 5))
      } else {
        setStartDate('')
        setStartTime('09:00')
      }

      if (initialData.end_time) {
        const e = new Date(initialData.end_time)
        setEndDate(e.toISOString().substring(0, 10))
        setEndTime(e.toTimeString().substring(0, 5))
      } else {
        setEndDate('')
        setEndTime('10:00')
      }
    } else {
      setTitle('')
      setDescription('')
      setLocation('')
      setCategory('Personal')
      setPriority('Medium')
      setColor('#3b82f6')
      setIsTimeBlock(false)
      setLifeAreaId('')
      setLinkedTaskId('')
      setLinkedProjectId('')
      
      const todayStr = new Date().toISOString().substring(0, 10)
      setStartDate(todayStr)
      setEndDate(todayStr)
      setStartTime('09:00')
      setEndTime('10:00')
    }
  }, [initialData, open])

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    const startISO = new Date(`${startDate}T${startTime || '09:00'}:00`).toISOString()
    const endISO = new Date(`${endDate || startDate}T${endTime || '10:00'}:00`).toISOString()

    onSubmit({
      id: initialData?.id,
      title: title.trim(),
      description: description.trim(),
      location: location.trim(),
      category,
      priority,
      color,
      start_time: startISO,
      end_time: endISO,
      is_time_block: isTimeBlock,
      life_area_id: lifeAreaId || null,
      linked_task_id: linkedTaskId || null,
      linked_project_id: linkedProjectId || null,
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-card max-w-md w-full p-6 shadow-2xl z-50 overflow-y-auto max-h-[90vh]">
        <DialogHeader className="pb-3 border-b border-border/20">
          <DialogTitle className="text-sm font-bold tracking-tight text-foreground">
            {initialData ? 'Edit Event & Time Block' : 'Schedule Event'}
          </DialogTitle>
          <DialogDescription className="text-[10px] text-muted-foreground">
            Plan activities, categorize schedule blocks, and sync targets.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleFormSubmit} className="space-y-4 pt-4">
          <div className="space-y-1">
            <label className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">Event Title</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Sync with product design team"
              className="text-xs h-9 bg-secondary/20 border-border/40 focus:border-primary/30"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                <MapPin className="h-3 w-3" /> Location
              </label>
              <Input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Google Meet, Gym..."
                className="text-xs h-9 bg-secondary/20 border-border/40"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full text-xs h-9 bg-secondary/20 border border-border/40 rounded-lg px-2.5 outline-none focus:border-primary/30 dark:bg-zinc-900/50"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Time Ranges */}
          <div className="grid grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                <Calendar className="h-3 w-3" /> Start Date & Time
              </label>
              <div className="flex gap-1.5">
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="text-xs h-9 bg-secondary/20 border-border/40 px-2 flex-1"
                  required
                />
                <Input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="text-xs h-9 bg-secondary/20 border-border/40 px-2 w-20"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                <Calendar className="h-3 w-3" /> End Date & Time
              </label>
              <div className="flex gap-1.5">
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="text-xs h-9 bg-secondary/20 border-border/40 px-2 flex-1"
                  required
                />
                <Input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="text-xs h-9 bg-secondary/20 border-border/40 px-2 w-20"
                  required
                />
              </div>
            </div>
          </div>

          {/* Integration Links */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="space-y-1">
              <label className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">Life Area</label>
              <select
                value={lifeAreaId}
                onChange={(e) => setLifeAreaId(e.target.value)}
                className="w-full text-xs h-9 bg-secondary/20 border border-border/40 rounded-lg px-2 outline-none focus:border-primary/30 dark:bg-zinc-900/50"
              >
                <option value="">None</option>
                {lifeAreas.map((la) => (
                  <option key={la.id} value={la.id}>{la.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">Linked Task</label>
              <select
                value={linkedTaskId}
                onChange={(e) => setLinkedTaskId(e.target.value)}
                className="w-full text-xs h-9 bg-secondary/20 border border-border/40 rounded-lg px-2 outline-none focus:border-primary/30 dark:bg-zinc-900/50"
              >
                <option value="">None</option>
                {tasks.map((t) => (
                  <option key={t.id} value={t.id}>{t.title}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">Linked Project</label>
              <select
                value={linkedProjectId}
                onChange={(e) => setLinkedProjectId(e.target.value)}
                className="w-full text-xs h-9 bg-secondary/20 border border-border/40 rounded-lg px-2 outline-none focus:border-primary/30 dark:bg-zinc-900/50"
              >
                <option value="">None</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5 border-t border-border/10 pt-3">
            {/* Color preset */}
            <div className="space-y-1.5">
              <label className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                <Palette className="h-3 w-3" /> Event Theme Color
              </label>
              <div className="flex flex-wrap gap-1.5">
                {colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className="h-4 w-4 rounded-full border border-white/20 transition-all shrink-0 cursor-pointer"
                    style={{
                      backgroundColor: c,
                      transform: color === c ? 'scale(1.2)' : 'none',
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Time Blocking Flag */}
            <div className="flex items-center gap-2 mt-4.5 pl-2">
              <input
                type="checkbox"
                id="isTimeBlock"
                checked={isTimeBlock}
                onChange={(e) => setIsTimeBlock(e.target.checked)}
                className="h-3.5 w-3.5 rounded text-primary focus:ring-primary/20 accent-primary cursor-pointer"
              />
              <label htmlFor="isTimeBlock" className="text-[10px] font-bold text-muted-foreground cursor-pointer select-none">
                Enable Time Blocking
              </label>
            </div>
          </div>

          <DialogFooter className="border-t border-border/20 pt-4 flex gap-2 justify-end">
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)} className="h-8 text-[10px] px-3.5 rounded-lg border-border/50 cursor-pointer">
              Cancel
            </Button>
            <Button type="submit" size="sm" className="h-8 text-[10px] px-3.5 rounded-lg cursor-pointer">
              {initialData ? 'Save Changes' : 'Schedule'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
