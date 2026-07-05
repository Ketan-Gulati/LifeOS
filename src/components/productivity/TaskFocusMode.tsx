'use client'

import * as React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Play, Pause, RotateCcw, CheckCircle2, ArrowLeft, Clock, ListChecks } from 'lucide-react'
import { supabase } from '@/lib/supabase'

interface TaskFocusModeProps {
  task: any
  onClose: () => void
  onRefresh: () => void
}

export function TaskFocusMode({ task, onClose, onRefresh }: TaskFocusModeProps) {
  const initialDuration = (task.estimated_minutes || 25) * 60
  const [timeLeft, setTimeLeft] = React.useState(initialDuration)
  const [isRunning, setIsRunning] = React.useState(false)
  const [checklist, setChecklist] = React.useState<any[]>(task.checklist || [])
  const timerRef = React.useRef<NodeJS.Timeout | null>(null)

  React.useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!)
            setIsRunning(false)
            logFocusDuration()
            return 0
          }
          return prev - 1
        })
      }, 1000)
    } else {
      if (timerRef.current) clearInterval(timerRef.current)
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [isRunning])

  const toggleChecklistItem = async (itemId: string) => {
    const updated = checklist.map((item) =>
      item.id === itemId ? { ...item, completed: !item.completed } : item
    )
    setChecklist(updated)
    
    await supabase
      .from('tasks')
      .update({ checklist: updated })
      .eq('id', task.id)
      
    onRefresh()
  }

  const logFocusDuration = async () => {
    const actualElapsed = Math.floor((initialDuration - timeLeft) / 60)
    if (actualElapsed <= 0) return

    const newActual = (task.actual_minutes || 0) + actualElapsed
    await supabase
      .from('tasks')
      .update({ actual_minutes: newActual })
      .eq('id', task.id)

    onRefresh()
  }

  const handleCompleteTask = async () => {
    setIsRunning(false)
    await logFocusDuration()

    await supabase
      .from('tasks')
      .update({
        completed: true,
        status: 'completed',
        completed_at: new Date().toISOString()
      })
      .eq('id', task.id)

    onRefresh()
    onClose()
  }

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60)
    const s = secs % 60
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  const progressPercent = ((initialDuration - timeLeft) / initialDuration) * 100

  return (
    <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-300">
      <div className="max-w-2xl w-full flex flex-col items-center space-y-6">
        <div className="w-full flex items-center justify-between">
          <Button
            variant="outline"
            onClick={async () => {
              await logFocusDuration()
              onClose()
            }}
            className="gap-1.5 text-xs h-9 rounded-xl font-semibold border-border/40 hover:bg-accent/40"
          >
            <ArrowLeft className="h-4 w-4" />
            Exit Focus
          </Button>
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground bg-secondary/40 px-3 py-1 rounded-full border border-border/20">
            Focus Session
          </span>
        </div>

        <div className="text-center space-y-1">
          <h2 className="text-3xl font-extrabold text-foreground tracking-tight max-w-lg truncate">{task.title}</h2>
          {task.description && (
            <p className="text-xs text-muted-foreground max-w-md leading-relaxed">{task.description}</p>
          )}
        </div>

        <div className="relative w-72 h-72 flex items-center justify-center">
          <svg className="absolute inset-0 w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            <circle
              className="text-border/10"
              strokeWidth="4"
              stroke="currentColor"
              fill="transparent"
              r="44"
              cx="50"
              cy="50"
            />
            <circle
              className="text-primary transition-all duration-300"
              strokeWidth="4"
              strokeDasharray="276"
              strokeDashoffset={276 - (276 * progressPercent) / 100}
              strokeLinecap="round"
              stroke="currentColor"
              fill="transparent"
              r="44"
              cx="50"
              cy="50"
            />
          </svg>

          <div className="text-center space-y-1 z-10">
            <Clock className="h-6 w-6 text-muted-foreground/60 mx-auto animate-pulse" />
            <h1 className="text-5xl font-black font-mono tracking-tight text-foreground">
              {formatTime(timeLeft)}
            </h1>
            <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest animate-pulse">
              {isRunning ? 'Flowing' : 'Paused'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="icon"
            onClick={() => {
              setIsRunning(false)
              setTimeLeft(initialDuration)
            }}
            className="h-11 w-11 rounded-full border-border/40 hover:bg-accent/40"
          >
            <RotateCcw className="h-4 w-4" />
          </Button>

          <Button
            onClick={() => setIsRunning(!isRunning)}
            className="h-12 px-8 rounded-full text-xs font-bold gap-2 shadow-lg"
          >
            {isRunning ? (
              <>
                <Pause className="h-4 w-4 fill-current" />
                Pause Focus
              </>
            ) : (
              <>
                <Play className="h-4 w-4 fill-current" />
                Start Focus
              </>
            )}
          </Button>

          <Button
            onClick={handleCompleteTask}
            className="h-11 px-6 rounded-full text-xs font-bold bg-emerald-500 hover:bg-emerald-600 text-white gap-2 shadow-lg"
          >
            <CheckCircle2 className="h-4 w-4" />
            Done
          </Button>
        </div>

        {checklist.length > 0 && (
          <Card className="glass-card max-w-md w-full border-border/30">
            <CardHeader className="pb-2 flex flex-row items-center gap-2">
              <ListChecks className="h-4 w-4 text-primary" />
              <CardTitle className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Session Checklists
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {checklist.map((item) => (
                <div
                  key={item.id}
                  onClick={() => toggleChecklistItem(item.id)}
                  className="flex items-center gap-3 p-2 rounded-lg bg-secondary/15 hover:bg-accent/30 border border-border/20 cursor-pointer transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={item.completed}
                    onChange={() => {}}
                    className="h-3.5 w-3.5 rounded border-gray-300 text-primary accent-primary cursor-pointer"
                  />
                  <span className={`text-xs ${item.completed ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                    {item.title}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
