'use client'

import * as React from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { CheckSquare, Square, Edit, Trash2, Calendar, Clock, ListChecks, Play, MapPin, Tag, Lock } from 'lucide-react'
import { cn } from '@/lib/utils'

interface TaskCardProps {
  task: any
  onToggleComplete: (id: string) => void
  onEdit: (task: any) => void
  onDelete: (id: string) => void
  onFocus?: (task: any) => void
  isBlocked?: boolean
}

export function TaskCard({ task, onToggleComplete, onEdit, onDelete, onFocus, isBlocked }: TaskCardProps) {
  const [dragged, setDragged] = React.useState(false)

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('text/plain', task.id)
    e.dataTransfer.effectAllowed = 'move'
    setDragged(true)
  }

  const handleDragEnd = () => {
    setDragged(false)
  }

  const checklistItems = task.checklist || []
  const completedChecklist = checklistItems.filter((c: any) => c.completed).length
  const totalChecklist = checklistItems.length

  const formattedDueDate = task.due_date
    ? new Date(task.due_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    : null

  return (
    <Card
      draggable={!isBlocked}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDoubleClick={() => onEdit(task)}
      className={cn(
        "glass-card hover:shadow-lg transition-all duration-300 cursor-grab active:cursor-grabbing relative select-none group w-full border border-border/40 hover:border-primary/20 hover:scale-[1.01] p-1.5",
        dragged && "opacity-40",
        task.completed && "border-emerald-500/30 bg-emerald-500/5 dark:bg-emerald-500/2",
        isBlocked && "opacity-60 border-rose-500/10 cursor-not-allowed bg-rose-500/[0.02]"
      )}
    >
      <CardContent className="p-4 space-y-3.5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            {isBlocked ? (
              <span title="Blocked by dependencies" className="mt-1 shrink-0">
                <Lock className="h-5 w-5 text-rose-500/60" />
              </span>
            ) : (
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onToggleComplete(task.id)
                }}
                className="text-muted-foreground hover:text-foreground mt-1 shrink-0 transition-colors focus:outline-none cursor-pointer"
              >
                {task.completed ? (
                  <CheckSquare className="h-5.5 w-5.5 text-emerald-500 transition-transform duration-200 active:scale-95" />
                ) : (
                  <Square className="h-5.5 w-5.5 transition-transform duration-200 active:scale-95" />
                )}
              </button>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                {task.icon && <span className="text-base shrink-0">{task.icon}</span>}
                <h4
                  className={cn(
                    "text-base font-bold leading-snug break-words tracking-tight",
                    task.completed ? "line-through text-muted-foreground" : "text-foreground"
                  )}
                >
                  {task.title}
                </h4>
              </div>
              {task.description && (
                <p className="text-sm text-muted-foreground line-clamp-2 mt-1 leading-relaxed">
                  {task.description}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Metadata display */}
        {(formattedDueDate || task.estimated_minutes || totalChecklist > 0 || task.location || (task.tags && task.tags.length > 0)) && (
          <div className="flex flex-wrap items-center gap-2.5 text-xs text-muted-foreground/80 border-t border-border/10 pt-3">
            {formattedDueDate && (
              <div className="flex items-center gap-1.5 shrink-0 font-medium">
                <Calendar className="h-4 w-4 text-primary/70" />
                <span>{formattedDueDate}</span>
              </div>
            )}

            {task.estimated_minutes > 0 && (
              <div className="flex items-center gap-1.5 shrink-0 font-medium">
                <Clock className="h-4 w-4 text-amber-500/80" />
                <span>{task.actual_minutes || 0}/{task.estimated_minutes}m</span>
              </div>
            )}

            {totalChecklist > 0 && (
              <div className="flex items-center gap-1.5 shrink-0 font-medium">
                <ListChecks className="h-4 w-4 text-emerald-500/80" />
                <span>{completedChecklist}/{totalChecklist}</span>
              </div>
            )}

            {task.location && (
              <div className="flex items-center gap-1.5 shrink-0 max-w-[100px] font-medium">
                <MapPin className="h-4 w-4 text-red-400" />
                <span className="truncate">{task.location}</span>
              </div>
            )}

            {task.tags && task.tags.map((tag: string) => (
              <div key={tag} className="flex items-center gap-1 shrink-0 bg-secondary/50 px-2 py-0.5 rounded border border-border/30 text-[10px] font-bold text-muted-foreground">
                <Tag className="h-2.5 w-2.5" />
                <span>{tag}</span>
              </div>
            ))}

            {/* Blocked state badge */}
            {isBlocked && (
              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-500 border border-rose-500/20">
                Blocked
              </span>
            )}

            {/* Priority badges */}
            {task.priority && (
              <span
                className={cn(
                  "text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ml-auto border",
                  task.priority === 'Critical' && 'bg-rose-500/15 text-rose-500 border-rose-500/30 animate-pulse',
                  task.priority === 'High' && 'bg-orange-500/10 text-orange-500 border-orange-500/20',
                  task.priority === 'Medium' && 'bg-amber-500/10 text-amber-500 border-amber-500/20',
                  task.priority === 'Low' && 'bg-blue-500/10 text-blue-500 border-blue-500/20',
                  task.priority === 'Optional' && 'bg-zinc-500/10 text-muted-foreground border-zinc-500/20'
                )}
              >
                {task.priority}
              </span>
            )}
          </div>
        )}

        {/* Hover Action Controls */}
        <div className="absolute right-3 top-3 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-background/95 dark:bg-zinc-900/95 rounded-lg p-1.5 border border-border/30 shadow-md z-10">
          {!task.completed && !isBlocked && onFocus && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                onFocus(task)
              }}
              className="p-1.5 text-primary hover:text-primary-foreground hover:bg-primary/20 rounded transition-colors cursor-pointer"
              title="Start Focus Session"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
            </button>
          )}
          <button
            onClick={(e) => {
              e.stopPropagation()
              onEdit(task)
            }}
            className="p-1.5 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <Edit className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation()
              onDelete(task.id)
            }}
            className="p-1.5 text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </CardContent>
    </Card>
  )
}
