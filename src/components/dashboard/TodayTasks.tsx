'use client'

import * as React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ListChecks, CheckCircle2 } from 'lucide-react'
import { EmptyState } from './EmptyState'
import { cn } from '@/lib/utils'
import { supabase } from '@/lib/supabase'

interface TodayTasksProps {
  tasks: any[]
  onRefresh: () => void
}

export function TodayTasks({ tasks, onRefresh }: TodayTasksProps) {
  const toggleTask = async (id: string, currentCompleted: boolean) => {
    const newCompleted = !currentCompleted
    const { error } = await supabase
      .from('tasks')
      .update({
        completed: newCompleted,
        completed_at: newCompleted ? new Date().toISOString() : null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
    if (!error) {
      onRefresh()
    }
  }

  // Sort: High -> Medium -> Low
  const priorityOrder: Record<string, number> = { 'High': 1, 'Medium': 2, 'Low': 3 }
  const sortedTasks = [...tasks].sort((a, b) => {
    const pA = a.priority?.name || 'Low'
    const pB = b.priority?.name || 'Low'
    return (priorityOrder[pA] || 3) - (priorityOrder[pB] || 3)
  })

  return (
    <Card className="glass-card h-full flex flex-col">
      <CardHeader className="pb-3 border-b border-border/20 flex flex-row items-center justify-between space-y-0">
        <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground/85 flex items-center gap-1.5">
          <ListChecks className="h-3.5 w-3.5" />
          Today's Tasks
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-4 flex-1 overflow-y-auto max-h-[300px] scrollbar-none">
        {sortedTasks.length === 0 ? (
          <EmptyState
            icon={CheckCircle2}
            title="No tasks today"
            description="You don't have any tasks scheduled for today."
          />
        ) : (
          <div className="space-y-2">
            {sortedTasks.map((task) => (
              <div
                key={task.id}
                onClick={() => toggleTask(task.id, task.completed)}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-secondary/35 border border-border/30 hover:bg-accent/40 transition-colors duration-150 cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => {}} // handled by click container
                    className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary/20 accent-primary cursor-pointer"
                  />
                  <span
                    className={cn(
                      "text-xs font-semibold leading-snug",
                      task.completed ? "line-through text-muted-foreground" : "text-foreground"
                    )}
                  >
                    {task.title}
                  </span>
                </div>
                {task.priority?.name && (
                  <span
                    className={cn(
                      "text-[9px] font-bold px-2 py-0.5 rounded-md uppercase shrink-0",
                      task.priority.name === 'High' && "bg-rose-500/10 text-rose-500 border border-rose-500/20",
                      task.priority.name === 'Medium' && "bg-amber-500/10 text-amber-500 border border-amber-500/20",
                      task.priority.name === 'Low' && "bg-blue-500/10 text-blue-500 border border-blue-500/20"
                    )}
                  >
                    {task.priority.name}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
