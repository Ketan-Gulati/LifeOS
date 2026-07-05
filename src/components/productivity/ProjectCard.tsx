'use client'

import * as React from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Archive, Edit, Trash2, Calendar } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ProjectCardProps {
  project: any
  onEdit: (project: any) => void
  onDelete: (id: string) => void
  onArchive: (id: string) => void
}

export function ProjectCard({ project, onEdit, onDelete, onArchive }: ProjectCardProps) {
  const totalTasks = project.tasks?.length || 0
  const completedTasks = project.tasks?.filter((t: any) => t.completed).length || 0
  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

  return (
    <Card className="glass-card hover:shadow-md transition-all duration-200 overflow-hidden relative group w-full">
      {/* Color Accent bar */}
      <div className="h-1.5 w-full" style={{ backgroundColor: project.color || '#3b82f6' }} />
      
      <CardContent className="p-4 space-y-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-0.5">
            <h3 className="text-xs font-bold text-foreground truncate max-w-[160px] flex items-center gap-1.5">
              <span className="text-[10px]" style={{ color: project.color || '#3b82f6' }}>■</span>
              {project.name}
            </h3>
            {project.description && (
              <p className="text-[10px] text-muted-foreground line-clamp-2 leading-relaxed">
                {project.description}
              </p>
            )}
          </div>
        </div>

        {/* Progress bar */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-center text-[9px] text-muted-foreground font-medium">
            <span>Progress ({progressPercent}%)</span>
            <span>{completedTasks}/{totalTasks} tasks</span>
          </div>
          <div className="h-1.5 w-full bg-secondary/80 rounded-full overflow-hidden border border-border/20">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                backgroundColor: project.color || '#3b82f6',
                width: `${progressPercent}%`,
              }}
            />
          </div>
        </div>

        {/* Footer fields */}
        <div className="flex items-center justify-between text-[9px] text-muted-foreground/80 border-t border-border/10 pt-2.5">
          {project.due_date ? (
            <div className="flex items-center gap-1 font-mono">
              <Calendar className="h-3 w-3" />
              <span>Due {new Date(project.due_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
            </div>
          ) : (
            <div />
          )}

          <span
            className={cn(
              "text-[8px] font-bold px-1.5 py-0.5 rounded-full capitalize",
              project.status === 'completed' && 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20',
              project.status === 'in_progress' && 'bg-blue-500/10 text-blue-500 border border-blue-500/20',
              project.status === 'on_hold' && 'bg-amber-500/10 text-amber-500 border border-amber-500/20',
              project.status === 'not_started' && 'bg-zinc-500/10 text-zinc-500 border border-zinc-500/20'
            )}
          >
            {project.status?.replace('_', ' ')}
          </span>
        </div>

        {/* Hover Controls */}
        <div className="absolute right-2 top-4 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-background/95 dark:bg-zinc-900/95 rounded-md p-1 border border-border/30 shadow-sm z-10">
          <button
            onClick={() => onEdit(project)}
            className="p-1 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <Edit className="h-3 w-3" />
          </button>
          <button
            onClick={() => onArchive(project.id)}
            className={cn(
              "p-1 transition-colors cursor-pointer",
              project.is_archived
                ? "text-amber-500 hover:text-amber-600"
                : "text-muted-foreground hover:text-foreground"
            )}
            title={project.is_archived ? "Unarchive Project" : "Archive Project"}
          >
            <Archive className="h-3 w-3" />
          </button>
          <button
            onClick={() => onDelete(project.id)}
            className="p-1 text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
          >
            <Trash2 className="h-3 w-3" />
          </button>
        </div>
      </CardContent>
    </Card>
  )
}
