'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { WelcomeHeader } from '@/components/dashboard/WelcomeHeader'
import { AiBrief } from '@/components/dashboard/AiBrief'
import { QuickActions } from '@/components/dashboard/QuickActions'
import { ScheduleTimeline } from '@/components/dashboard/ScheduleTimeline'
import { TodayTasks } from '@/components/dashboard/TodayTasks'
import { GoalsProgress } from '@/components/dashboard/GoalsProgress'
import { HabitsTracker } from '@/components/dashboard/HabitsTracker'
import { HealthSnapshot } from '@/components/dashboard/HealthSnapshot'
import { FinanceSnapshot } from '@/components/dashboard/FinanceSnapshot'
import { AnalyticsWidget } from '@/components/dashboard/AnalyticsWidget'
import { RecentActivity } from '@/components/dashboard/RecentActivity'
import { Skeleton } from '@/components/ui/skeleton'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Sparkles } from 'lucide-react'

export default function DashboardPage() {
  const router = useRouter()
  const [loading, setLoading] = React.useState(true)
  const [profile, setProfile] = React.useState<any>(null)
  const [tasks, setTasks] = React.useState<any[]>([])
  const [events, setEvents] = React.useState<any[]>([])
  const [goals, setGoals] = React.useState<any[]>([])
  const [habits, setHabits] = React.useState<any[]>([])
  const [routineInstances, setRoutineInstances] = React.useState<any[]>([])
  const [routines, setRoutines] = React.useState<any[]>([])
  const [habitLogs, setHabitLogs] = React.useState<any[]>([])
  const [user, setUser] = React.useState<any>(null)

  const fetchData = async () => {
    try {
      const { data: { user: authUser }, error: authError } = await supabase.auth.getUser()
      if (authError || !authUser) {
        router.push('/login')
        return
      }
      setUser(authUser)

      const startOfDay = new Date()
      startOfDay.setHours(0, 0, 0, 0)
      const endOfDay = new Date()
      endOfDay.setHours(23, 59, 59, 999)
      const todayDateString = startOfDay.toLocaleDateString('sv-SE')

      // Parallel Supabase queries
      const [
        profileRes,
        tasksRes,
        eventsRes,
        goalsRes,
        habitsRes,
        routinesRes,
        routineInstancesRes,
        habitLogsRes
      ] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', authUser.id).maybeSingle(),
        supabase.from('tasks').select('*, priority:task_priorities(name, color), status:task_statuses(name)').eq('user_id', authUser.id).is('deleted_at', null),
        supabase.from('calendar_events').select('*').eq('user_id', authUser.id).is('deleted_at', null).gte('start_time', startOfDay.toISOString()).lte('start_time', endOfDay.toISOString()),
        supabase.from('goals').select('*').eq('user_id', authUser.id).is('deleted_at', null).eq('status', 'active'),
        supabase.from('habits').select('*').eq('user_id', authUser.id).is('deleted_at', null),
        supabase.from('routines').select('*').eq('user_id', authUser.id).is('deleted_at', null),
        supabase.from('routine_instances').select('*').eq('user_id', authUser.id).eq('completed_date', todayDateString),
        supabase.from('habit_logs').select('*').eq('user_id', authUser.id).eq('completed_date', todayDateString)
      ])

      if (profileRes.data) setProfile(profileRes.data)
      if (tasksRes.data) setTasks(tasksRes.data)
      if (eventsRes.data) setEvents(eventsRes.data)
      if (goalsRes.data) setGoals(goalsRes.data)
      if (habitsRes.data) setHabits(habitsRes.data)
      if (routinesRes.data) setRoutines(routinesRes.data)
      if (routineInstancesRes.data) setRoutineInstances(routineInstancesRes.data)
      if (habitLogsRes.data) setHabitLogs(habitLogsRes.data)

    } catch (err) {
      console.error('Error fetching dashboard data:', err)
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="space-y-6 w-full animate-pulse">
        <Skeleton className="h-44 w-full rounded-2xl bg-secondary/20" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-32 rounded-2xl bg-secondary/20" />
          <Skeleton className="h-32 rounded-2xl bg-secondary/20" />
          <Skeleton className="h-32 rounded-2xl bg-secondary/20" />
        </div>
        <Skeleton className="h-20 w-full rounded-2xl bg-secondary/20" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Skeleton className="h-[300px] rounded-2xl bg-secondary/20" />
          <Skeleton className="h-[300px] rounded-2xl bg-secondary/20" />
          <Skeleton className="h-[300px] rounded-2xl bg-secondary/20" />
          <Skeleton className="h-[300px] rounded-2xl bg-secondary/20" />
        </div>
      </div>
    )
  }

  // Calculate local day tasks and elements
  const startOfDay = new Date()
  startOfDay.setHours(0, 0, 0, 0)
  const endOfDay = new Date()
  endOfDay.setHours(23, 59, 59, 999)

  const todayTasks = tasks.filter(t => {
    if (!t.due_date) return false
    const d = new Date(t.due_date)
    return d >= startOfDay && d <= endOfDay
  })

  // Monday = 1, Sunday = 0... routines are indexed same way
  const todayWeekday = new Date().getDay()
  const todayRoutines = routines.filter(r => r.days_of_week?.includes(todayWeekday))

  const completedTasksCount = todayTasks.filter(t => t.completed).length
  const completedRoutinesCount = routineInstances.length
  const completedHabitsCount = habitLogs.length

  const totalItems = todayTasks.length + todayRoutines.length + habits.length
  const completedItems = completedTasksCount + completedRoutinesCount + completedHabitsCount

  const scoreText = totalItems > 0 
    ? `${Math.round((completedItems / totalItems) * 100)}%` 
    : "Let's get started."

  const isNewUser = tasks.length === 0 && habits.length === 0 && goals.length === 0

  return (
    <div className="space-y-6 w-full animate-in fade-in slide-in-from-bottom-2 duration-500 max-w-6xl mx-auto p-4">
      {/* 1. Welcome Header */}
      <WelcomeHeader profile={profile} email={user?.email} userMetadataName={user?.user_metadata?.full_name} productivityScore={scoreText} />

      {isNewUser ? (
        <div className="space-y-6">
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-muted-foreground/80 uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="h-4.5 w-4.5 text-primary" />
              Onboarding Setup
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="p-5 bg-gradient-to-br from-primary/5 to-transparent flex flex-col justify-between min-h-[140px] border border-primary/20 hover:scale-[1.01] transition-transform">
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-foreground">Create your first task</h3>
                  <p className="text-[10px] text-muted-foreground leading-relaxed">
                    Add daily tasks, set priorities, and start organizing your schedule block.
                  </p>
                </div>
                <Button size="sm" className="mt-4 text-[10px] w-fit rounded-lg cursor-pointer" onClick={() => router.push('/tasks')}>
                  Create Task
                </Button>
              </Card>

              <Card className="p-5 bg-gradient-to-br from-amber-500/5 to-transparent flex flex-col justify-between min-h-[140px] border border-amber-500/20 hover:scale-[1.01] transition-transform">
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-foreground">Start your first habit</h3>
                  <p className="text-[10px] text-muted-foreground leading-relaxed">
                    Configure habit streaks to build consistent daily routines.
                  </p>
                </div>
                <Button size="sm" variant="outline" className="mt-4 text-[10px] w-fit rounded-lg border-border/40 cursor-pointer" onClick={() => router.push('/routines')}>
                  Configure Habits
                </Button>
              </Card>

              <Card className="p-5 bg-gradient-to-br from-emerald-500/5 to-transparent flex flex-col justify-between min-h-[140px] border border-emerald-500/20 hover:scale-[1.01] transition-transform">
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-foreground">Add your first goal</h3>
                  <p className="text-[10px] text-muted-foreground leading-relaxed">
                    Set milestones, targets, and track your long-term success metrics.
                  </p>
                </div>
                <Button size="sm" variant="outline" className="mt-4 text-[10px] w-fit rounded-lg border-border/40 cursor-pointer" onClick={() => router.push('/productivity')}>
                  Create Goal
                </Button>
              </Card>
            </div>
          </div>

          <QuickActions />
        </div>
      ) : (
        <>
          {/* 2. AI Briefing & Action Center */}
          <div className="space-y-4">
            <AiBrief tasks={tasks} />
            <QuickActions />
          </div>

          {/* 3. Core Trackers Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <ScheduleTimeline events={events} routines={todayRoutines} routineInstances={routineInstances} onRefresh={fetchData} />
            <TodayTasks tasks={todayTasks} onRefresh={fetchData} />
            <GoalsProgress goals={goals} />
            <HabitsTracker habits={habits} habitLogs={habitLogs} onRefresh={fetchData} />
          </div>

          {/* 4. Snapshots & Analytics */}
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <HealthSnapshot />
              <FinanceSnapshot />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <AnalyticsWidget tasks={tasks} />
              </div>
              <div>
                <RecentActivity tasks={tasks} habits={habits} habitLogs={habitLogs} />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
