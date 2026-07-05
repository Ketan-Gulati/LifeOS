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
import { Textarea } from '@/components/ui/textarea'
import { Trash2, Calendar, Clock, ListChecks, Link, Smile, Palette, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react'

interface TaskFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: any) => void
  initialData?: any
  projects?: any[]
  lifeAreas?: any[]
  allTasks?: any[]
}

export function TaskFormDialog({
  open,
  onOpenChange,
  onSubmit,
  initialData,
  projects = [],
  lifeAreas = [],
  allTasks = [],
}: TaskFormDialogProps) {
  const [title, setTitle] = React.useState('')
  const [description, setDescription] = React.useState('')
  const [projectId, setProjectId] = React.useState('')
  const [lifeAreaId, setLifeAreaId] = React.useState('')
  const [priority, setPriority] = React.useState('Medium')
  const [status, setStatus] = React.useState('Inbox')
  const [dueDate, setDueDate] = React.useState('')
  const [dueTime, setDueTime] = React.useState('')
  const [startDate, setStartDate] = React.useState('')
  const [startTime, setStartTime] = React.useState('')
  const [estimatedMinutes, setEstimatedMinutes] = React.useState('')
  const [actualMinutes, setActualMinutes] = React.useState('')
  const [location, setLocation] = React.useState('')
  const [notes, setNotes] = React.useState('')
  const [color, setColor] = React.useState('#3b82f6')
  const [icon, setIcon] = React.useState('')
  const [tagsInput, setTagsInput] = React.useState('')
  
  // Advanced options toggle
  const [showAdvanced, setShowAdvanced] = React.useState(false)

  // Checklist items
  const [checklist, setChecklist] = React.useState<{ id: string; title: string; completed: boolean }[]>([])
  const [newChecklistTitle, setNewChecklistTitle] = React.useState('')

  // Recurring Rule
  const [recurrence, setRecurrence] = React.useState('none')

  // Dependencies
  const [selectedDependencies, setSelectedDependencies] = React.useState<string[]>([])

  React.useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || '')
      setDescription(initialData.description || '')
      setProjectId(initialData.project_id || '')
      setLifeAreaId(initialData.life_area_id || '')
      setPriority(initialData.priority || 'Medium')
      setStatus(initialData.status || 'Inbox')
      
      if (initialData.due_date) {
        const d = new Date(initialData.due_date)
        setDueDate(d.toLocaleDateString('sv-SE'))
        setDueTime(initialData.due_time || d.toTimeString().substring(0, 5))
      } else {
        setDueDate('')
        setDueTime('')
      }
      
      setStartDate(initialData.start_date || '')
      setStartTime(initialData.start_time || '')
      setEstimatedMinutes(initialData.estimated_minutes?.toString() || '')
      setActualMinutes(initialData.actual_minutes?.toString() || '')
      setLocation(initialData.location || '')
      setNotes(initialData.notes || '')
      setColor(initialData.color || '#3b82f6')
      setIcon(initialData.icon || '')
      setTagsInput(initialData.tags?.join(', ') || '')
      setChecklist(initialData.checklist || [])
      setRecurrence(initialData.recurring_rule?.frequency || 'none')
      setSelectedDependencies(initialData.dependencies || [])
      setShowAdvanced(true) // Expand advanced options automatically if editing an existing task
    } else {
      setTitle('')
      setDescription('')
      setProjectId('')
      setLifeAreaId('')
      setPriority('Medium')
      setStatus('Inbox')
      setDueDate('')
      setDueTime('')
      setStartDate('')
      setStartTime('')
      setEstimatedMinutes('')
      setActualMinutes('')
      setLocation('')
      setNotes('')
      setColor('#3b82f6')
      setIcon('')
      setTagsInput('')
      setChecklist([])
      setRecurrence('none')
      setSelectedDependencies([])
      setShowAdvanced(false) // Collapse advanced options by default for new tasks
    }
  }, [initialData, open])

  const handleAddChecklistItem = () => {
    if (!newChecklistTitle.trim()) return
    setChecklist([
      ...checklist,
      { id: crypto.randomUUID(), title: newChecklistTitle.trim(), completed: false },
    ])
    setNewChecklistTitle('')
  }

  const handleRemoveChecklistItem = (id: string) => {
    setChecklist(checklist.filter((item) => item.id !== id))
  }

  const handleToggleChecklistItem = (id: string) => {
    setChecklist(
      checklist.map((item) => (item.id === id ? { ...item, completed: !item.completed } : item))
    )
  }

  const handleToggleDependency = (id: string) => {
    setSelectedDependencies((prev) =>
      prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id]
    )
  }

  const handleFormSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (!title.trim()) return

    const parsedTags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0)

    const due_date = dueDate ? new Date(`${dueDate}T${dueTime || '12:00'}:00`).toISOString() : null

    onSubmit({
      id: initialData?.id,
      title: title.trim(),
      description: description.trim(),
      project_id: projectId || null,
      life_area_id: lifeAreaId || null,
      priority,
      status,
      due_date,
      due_time: dueTime || null,
      start_date: startDate || null,
      start_time: startTime || null,
      estimated_minutes: estimatedMinutes ? parseInt(estimatedMinutes) : 0,
      actual_minutes: actualMinutes ? parseInt(actualMinutes) : 0,
      location: location.trim() || null,
      notes: notes.trim() || null,
      color,
      icon: icon.trim() || null,
      tags: parsedTags,
      checklist,
      recurring_rule: recurrence !== 'none' ? { frequency: recurrence } : null,
      dependencies: selectedDependencies,
      completed: status === 'Completed' || status === 'completed',
      completed_at: status === 'Completed' || status === 'completed' ? new Date().toISOString() : null,
    })
    onOpenChange(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.currentTarget.tagName !== 'TEXTAREA') {
      e.preventDefault()
      handleFormSubmit()
    }
  }

  // Filter out the current editing task from dependency list
  const dependencyCandidates = allTasks.filter((t) => !initialData || t.id !== initialData.id)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-card max-w-xl w-full p-8 shadow-2xl z-50 overflow-y-auto max-h-[90vh] scrollbar-none transition-all duration-300">
        <DialogHeader className="pb-4 border-b border-border/20">
          <DialogTitle className="text-xl font-bold tracking-tight text-foreground">
            {initialData ? 'Edit Task' : 'Create Task'}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Define task parameters, priorities, and checklist steps.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleFormSubmit} onKeyDown={handleKeyDown} className="space-y-6 pt-4 text-base">
          {/* Primary single field */}
          <div className="space-y-2">
            <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block">Task Title</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs to be done?"
              className="text-lg h-12 bg-secondary/20 border-border/40 focus:border-primary/30 font-semibold rounded-xl"
              required
              autoFocus
            />
          </div>

          {/* Advanced toggle button */}
          <div className="flex justify-center border-t border-border/10 pt-4">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="gap-1.5 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
            >
              {showAdvanced ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              <span>Advanced Options</span>
            </Button>
          </div>

          {/* Collapsible Advanced Form */}
          {showAdvanced && (
            <div className="space-y-5 animate-in fade-in slide-in-from-top-2 duration-300">
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block">Description</label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Details of task..."
                  className="text-sm min-h-[70px] bg-secondary/20 border-border/40 focus:border-primary/30 rounded-xl"
                />
              </div>

              {/* Grids for Dropdowns */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block">Project</label>
                  <select
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                    className="w-full text-sm h-11 bg-secondary/20 border border-border/40 rounded-xl px-3.5 outline-none focus:border-primary/30 dark:bg-zinc-900/50"
                  >
                    <option value="">No Project</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block">Life Area</label>
                  <select
                    value={lifeAreaId}
                    onChange={(e) => setLifeAreaId(e.target.value)}
                    className="w-full text-sm h-11 bg-secondary/20 border border-border/40 rounded-xl px-3.5 outline-none focus:border-primary/30 dark:bg-zinc-900/50"
                  >
                    <option value="">No Life Area</option>
                    {lifeAreas.map((la) => (
                      <option key={la.id} value={la.id}>{la.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full text-sm h-11 bg-secondary/20 border border-border/40 rounded-xl px-3.5 outline-none focus:border-primary/30 dark:bg-zinc-900/50"
                  >
                    <option value="Critical">🚨 Critical</option>
                    <option value="High">🔴 High</option>
                    <option value="Medium">🟡 Medium</option>
                    <option value="Low">🔵 Low</option>
                    <option value="Optional">⚪ Optional</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full text-sm h-11 bg-secondary/20 border border-border/40 rounded-xl px-3.5 outline-none focus:border-primary/30 dark:bg-zinc-900/50"
                  >
                    <option value="Inbox">📥 Inbox</option>
                    <option value="Planned">📅 Planned</option>
                    <option value="In Progress">⚡ In Progress</option>
                    <option value="Waiting">⏳ Waiting</option>
                    <option value="Completed">✓ Completed</option>
                    <option value="Cancelled">✕ Cancelled</option>
                    <option value="Archived">🗄️ Archived</option>
                  </select>
                </div>
              </div>

              {/* Time management grids */}
              <div className="grid grid-cols-2 gap-4 border-t border-border/10 pt-4">
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                    <Calendar className="h-4.5 w-4.5 text-blue-500" /> Start Date
                  </label>
                  <Input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="text-sm h-11 bg-secondary/20 border-border/40 px-3 rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                    <Clock className="h-4.5 w-4.5 text-blue-500" /> Start Time
                  </label>
                  <Input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="text-sm h-11 bg-secondary/20 border-border/40 px-3 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                    <Calendar className="h-4.5 w-4.5 text-emerald-500" /> Due Date
                  </label>
                  <Input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="text-sm h-11 bg-secondary/20 border-border/40 px-3 rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                    <Clock className="h-4.5 w-4.5 text-emerald-500" /> Due Time
                  </label>
                  <Input
                    type="time"
                    value={dueTime}
                    onChange={(e) => setDueTime(e.target.value)}
                    className="text-sm h-11 bg-secondary/20 border-border/40 px-3 rounded-xl"
                  />
                </div>
              </div>

              {/* Pomodoro targets */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block">Estimated Minutes</label>
                  <Input
                    type="number"
                    placeholder="25"
                    value={estimatedMinutes}
                    onChange={(e) => setEstimatedMinutes(e.target.value)}
                    className="text-sm h-11 bg-secondary/20 border-border/40 rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block">Actual Minutes</label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={actualMinutes}
                    onChange={(e) => setActualMinutes(e.target.value)}
                    className="text-sm h-11 bg-secondary/20 border-border/40 rounded-xl"
                  />
                </div>
              </div>

              {/* Location & Tags & Recurrence */}
              <div className="grid grid-cols-3 gap-3 border-t border-border/10 pt-4">
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block">Location</label>
                  <Input
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Room A"
                    className="text-sm h-11 bg-secondary/20 border-border/40 rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block">Tags (csv)</label>
                  <Input
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    placeholder="tag1, tag2"
                    className="text-sm h-11 bg-secondary/20 border-border/40 rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                    <RefreshCw className="h-3.5 w-3.5" /> Recurrence
                  </label>
                  <select
                    value={recurrence}
                    onChange={(e) => setRecurrence(e.target.value)}
                    className="w-full text-sm h-11 bg-secondary/20 border border-border/40 rounded-xl px-2 outline-none focus:border-primary/30 dark:bg-zinc-900/50"
                  >
                    <option value="none">None</option>
                    <option value="daily">Daily</option>
                    <option value="weekdays">Weekdays</option>
                    <option value="weekends">Weekends</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                    <Palette className="h-4 w-4" /> Color
                  </label>
                  <Input
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="text-sm h-11 bg-secondary/20 border-border/40 p-1.5 w-full rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                    <Smile className="h-4 w-4" /> Icon/Emoji
                  </label>
                  <Input
                    value={icon}
                    onChange={(e) => setIcon(e.target.value)}
                    placeholder="🎯"
                    className="text-sm h-11 bg-secondary/20 border-border/40 text-center rounded-xl"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block">Internal Notes</label>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Enter markdown notes..."
                  className="text-sm min-h-[50px] bg-secondary/20 border-border/40 focus:border-primary/30 rounded-xl"
                />
              </div>

              {/* Dependencies */}
              {dependencyCandidates.length > 0 && (
                <div className="space-y-2 border-t border-border/10 pt-4">
                  <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5 block">
                    <Link className="h-4 w-4" /> Blocked By (Dependencies)
                  </label>
                  <div className="max-h-28 overflow-y-auto space-y-1.5 pr-1 border border-border/20 p-3 rounded-xl bg-secondary/10">
                    {dependencyCandidates.map((dep) => (
                      <div
                        key={dep.id}
                        onClick={() => handleToggleDependency(dep.id)}
                        className="flex items-center gap-2.5 p-1.5 rounded-lg hover:bg-accent/40 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={selectedDependencies.includes(dep.id)}
                          onChange={() => {}}
                          className="h-4 w-4 rounded text-primary focus:ring-primary/20 accent-primary cursor-pointer"
                        />
                        <span className="text-xs text-foreground truncate">{dep.title}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Checklist */}
              <div className="space-y-2 border-t border-border/10 pt-4">
                <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5 block">
                  <ListChecks className="h-4.5 w-4.5" /> Checklist Items
                </label>
                <div className="flex gap-2">
                  <Input
                    value={newChecklistTitle}
                    onChange={(e) => setNewChecklistTitle(e.target.value)}
                    placeholder="e.g. Setup API endpoints"
                    className="text-sm h-10 bg-secondary/15 border-border/40 rounded-xl"
                  />
                  <Button type="button" onClick={handleAddChecklistItem} className="h-10 text-xs px-4 shrink-0 cursor-pointer">
                    Add
                  </Button>
                </div>
                <div className="space-y-2 max-h-32 overflow-y-auto pr-1">
                  {checklist.map((item) => (
                    <div key={item.id} className="flex items-center justify-between gap-3 p-2 rounded-xl bg-secondary/25 border border-border/20 text-xs">
                      <div className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={item.completed}
                          onChange={() => handleToggleChecklistItem(item.id)}
                          className="h-4 w-4 rounded text-primary focus:ring-primary/20 accent-primary cursor-pointer"
                        />
                        <span className={item.completed ? 'line-through text-muted-foreground font-medium' : 'text-foreground font-semibold'}>
                          {item.title}
                        </span>
                      </div>
                      <button type="button" onClick={() => handleRemoveChecklistItem(item.id)} className="text-muted-foreground hover:text-destructive transition-colors cursor-pointer">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="border-t border-border/20 pt-5 flex gap-3 justify-end">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="h-10 text-xs px-5 rounded-xl border-border/50 cursor-pointer">
              Cancel
            </Button>
            <Button type="submit" className="h-10 text-xs px-5 rounded-xl cursor-pointer">
              {initialData ? 'Save Changes' : 'Add Task'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
