'use client'

import * as React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Flame } from 'lucide-react'
import { EmptyState } from './EmptyState'
import { cn } from '@/lib/utils'
import { supabase } from '@/lib/supabase'

interface HabitsTrackerProps {
  habits: any[]
  habitLogs: any[]
  onRefresh: () => void
}

export function HabitsTracker({ habits, habitLogs, onRefresh }: HabitsTrackerProps) {
  const todayDateString = new Date().toLocaleDateString('sv-SE')

  const toggleHabit = async (habitId: string, currentCompleted: boolean, currentStreak: number, longestStreak: number) => {
    if (currentCompleted) {
      // Untoggle: delete log
      const { error: deleteError } = await supabase
        .from('habit_logs')
        .delete()
        .eq('habit_id', habitId)
        .eq('completed_date', todayDateString)

      if (!deleteError) {
        const newStreak = Math.max(0, currentStreak - 1)
        await supabase
          .from('habits')
          .update({ streak_current: newStreak })
          .eq('id', habitId)
        onRefresh()
      }
    } else {
      // Toggle: insert log
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { error: insertError } = await supabase
          .from('habit_logs')
          .insert({
            user_id: user.id,
            habit_id: habitId,
            completed_date: todayDateString,
          })

        if (!insertError) {
          const newStreak = currentStreak + 1
          const newLongest = Math.max(longestStreak, newStreak)
          await supabase
            .from('habits')
            .update({ streak_current: newStreak, streak_longest: newLongest })
            .eq('id', habitId)
          onRefresh()
        }
      }
    }
  }

  return (
    <Card className="glass-card h-full flex flex-col">
      <CardHeader className="pb-3 border-b border-border/20 flex flex-row items-center justify-between space-y-0">
        <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground/85 flex items-center gap-1.5">
          <Flame className="h-3.5 w-3.5 text-amber-500" />
          Habits
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-4 flex-1 overflow-y-auto max-h-[300px] scrollbar-none">
        {habits.length === 0 ? (
          <EmptyState
            icon={Flame}
            title="No active habits"
            description="Create daily habits to start building consistency streaks."
          />
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {habits.map((habit) => {
              const completedToday = habitLogs.some(log => log.habit_id === habit.id)
              return (
                <div
                  key={habit.id}
                  onClick={() => toggleHabit(habit.id, completedToday, habit.streak_current, habit.streak_longest)}
                  className={cn(
                    "flex items-center justify-between p-3 rounded-xl border transition-all duration-150 cursor-pointer",
                    completedToday
                      ? "bg-emerald-500/10 border-emerald-500/35 hover:bg-emerald-500/15"
                      : "bg-secondary/35 border-border/30 hover:bg-accent/40"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={completedToday}
                      onChange={() => {}} // handled by click container
                      className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500/20 accent-emerald-500 cursor-pointer"
                    />
                    <span className={cn(
                      "text-xs font-semibold leading-none",
                      completedToday ? "line-through text-muted-foreground" : "text-foreground"
                    )}>
                      {habit.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Flame className={cn("h-4 w-4", completedToday ? "text-orange-500" : "text-muted-foreground/50")} />
                    <span className="text-[10px] font-bold font-mono">
                      {habit.streak_current}d <span className="text-[8px] text-muted-foreground font-normal">({habit.streak_longest} max)</span>
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
