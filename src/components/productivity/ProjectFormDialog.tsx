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
import { Palette, Briefcase, Calendar } from 'lucide-react'

interface ProjectFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: any) => void
  initialData?: any
  lifeAreas?: any[]
}

const colors = [
  '#3b82f6', // blue
  '#10b981', // emerald
  '#f43f5e', // rose
  '#f59e0b', // amber
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#f97316', // orange
]

const icons = ['Folder', 'Briefcase', 'Code', 'Heart', 'DollarSign', 'BookOpen', 'Dumbbell']

export function ProjectFormDialog({
  open,
  onOpenChange,
  onSubmit,
  initialData,
  lifeAreas = [],
}: ProjectFormDialogProps) {
  const [name, setName] = React.useState('')
  const [description, setDescription] = React.useState('')
  const [status, setStatus] = React.useState('not_started')
  const [lifeAreaId, setLifeAreaId] = React.useState('')
  const [color, setColor] = React.useState('#3b82f6')
  const [icon, setIcon] = React.useState('Folder')
  const [dueDate, setDueDate] = React.useState('')

  React.useEffect(() => {
    if (initialData) {
      setName(initialData.name || '')
      setDescription(initialData.description || '')
      setStatus(initialData.status || 'not_started')
      setLifeAreaId(initialData.life_area_id || '')
      setColor(initialData.color || '#3b82f6')
      setIcon(initialData.icon || 'Folder')
      setDueDate(initialData.due_date ? initialData.due_date.substring(0, 10) : '')
    } else {
      setName('')
      setDescription('')
      setStatus('not_started')
      setLifeAreaId('')
      setColor('#3b82f6')
      setIcon('Folder')
      setDueDate('')
    }
  }, [initialData, open])

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return

    onSubmit({
      id: initialData?.id,
      name: name.trim(),
      description: description.trim(),
      status,
      life_area_id: lifeAreaId || null,
      color,
      icon,
      due_date: dueDate || null,
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-card max-w-sm w-full p-6 shadow-2xl z-50 overflow-y-auto max-h-[90vh]">
        <DialogHeader className="pb-3 border-b border-border/20">
          <DialogTitle className="text-sm font-bold tracking-tight text-foreground">
            {initialData ? 'Edit Project' : 'New Project'}
          </DialogTitle>
          <DialogDescription className="text-[10px] text-muted-foreground">
            Group workflows, track completions, and organize goals.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleFormSubmit} className="space-y-4 pt-4">
          <div className="space-y-1">
            <label className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">Project Name</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. LifeOS Launch MVP"
              className="text-xs h-9 bg-secondary/20 border-border/40 focus:border-primary/30"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">Description</label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain the scope..."
              className="text-xs h-9 bg-secondary/20 border-border/40 focus:border-primary/30"
            />
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full text-xs h-9 bg-secondary/20 border border-border/40 rounded-lg px-2.5 outline-none focus:border-primary/30 dark:bg-zinc-900/50"
              >
                <option value="not_started">Not Started</option>
                <option value="in_progress">In Progress</option>
                <option value="on_hold">On Hold</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">Life Area</label>
              <select
                value={lifeAreaId}
                onChange={(e) => setLifeAreaId(e.target.value)}
                className="w-full text-xs h-9 bg-secondary/20 border border-border/40 rounded-lg px-2.5 outline-none focus:border-primary/30 dark:bg-zinc-900/50"
              >
                <option value="">No Life Area</option>
                {lifeAreas.map((la) => (
                  <option key={la.id} value={la.id}>{la.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
              <Calendar className="h-3 w-3" /> Due Date
            </label>
            <Input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="text-xs h-9 bg-secondary/20 border-border/40 px-2"
            />
          </div>

          {/* Color Presets */}
          <div className="space-y-2">
            <label className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
              <Palette className="h-3 w-3" /> Theme Color
            </label>
            <div className="flex gap-2">
              {colors.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className="h-5 w-5 rounded-full border border-white/20 transition-all shrink-0 cursor-pointer"
                  style={{
                    backgroundColor: c,
                    transform: color === c ? 'scale(1.2)' : 'none',
                    boxShadow: color === c ? `0 0 8px ${c}` : 'none',
                  }}
                />
              ))}
            </div>
          </div>

          {/* Icon Presets */}
          <div className="space-y-2">
            <label className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
              <Briefcase className="h-3 w-3" /> Icon Symbol
            </label>
            <div className="flex flex-wrap gap-1.5">
              {icons.map((ic) => (
                <button
                  key={ic}
                  type="button"
                  onClick={() => setIcon(ic)}
                  className={`px-2 py-1 border rounded-lg text-[9px] font-medium transition-all cursor-pointer ${
                    icon === ic
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-secondary/40 text-muted-foreground border-border/40 hover:bg-secondary'
                  }`}
                >
                  {ic}
                </button>
              ))}
            </div>
          </div>

          <DialogFooter className="border-t border-border/20 pt-4 flex gap-2 justify-end">
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)} className="h-8 text-[10px] px-3.5 rounded-lg border-border/50 cursor-pointer">
              Cancel
            </Button>
            <Button type="submit" size="sm" className="h-8 text-[10px] px-3.5 rounded-lg cursor-pointer">
              {initialData ? 'Save Changes' : 'Create Project'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
