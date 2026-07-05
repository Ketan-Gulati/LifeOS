'use client'

import * as React from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { CheckSquare, AlertCircle, Calendar, RefreshCw, BarChart2, TrendingUp, Sparkles } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { supabase } from '@/lib/supabase'

const chartConfig = {
  completed: {
    label: 'Completed Tasks',
    color: 'oklch(0.65 0.15 240)',
  },
  total: {
    label: 'Total Tasks',
    color: 'oklch(0.85 0.06 30)',
  },
}

export default function ProductivityDashboardPage() {
  const [tasks, setTasks] = React.useState<any[]>([])
  const [projects, setProjects] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    async function loadProductivityData() {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        const [tasksRes, projectsRes] = await Promise.all([
          supabase.from('tasks').select('*').eq('user_id', user.id).is('deleted_at', null),
          supabase.from('projects').select('*').eq('user_id', user.id).is('deleted_at', null)
        ])

        if (tasksRes.data) setTasks(tasksRes.data)
        if (projectsRes.data) setProjects(projectsRes.data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    loadProductivityData()
  }, [])

  // Calculate live statistics
  const stats = React.useMemo(() => {
    const todayStr = new Date().toLocaleDateString('sv-SE')
    const completedTasks = tasks.filter(t => t.completed)
    const completedToday = tasks.filter(t => t.completed && t.completed_at && t.completed_at.substring(0, 10) === todayStr).length

    const overdue = tasks.filter(t => t.due_date && new Date(t.due_date) < new Date() && !t.completed && t.due_date.substring(0, 10) !== todayStr).length

    // Upcoming in next 7 days
    const nextWeek = new Date()
    nextWeek.setDate(nextWeek.getDate() + 7)
    const upcoming = tasks.filter(t => t.due_date && !t.completed && new Date(t.due_date) <= nextWeek).length

    // Routine adherence (ratio of completed routine tasks to total routine tasks)
    const routineTasks = tasks.filter(t => t.routine_id)
    const routineAdherence = routineTasks.length > 0
      ? Math.round((routineTasks.filter(t => t.completed).length / routineTasks.length) * 100)
      : 100

    return {
      completedToday,
      overdue,
      upcoming,
      routineAdherence,
    }
  }, [tasks])

  // Calculate project completion percent breakdown
  const projectBreakdown = React.useMemo(() => {
    return projects.map(proj => {
      const projTasks = tasks.filter(t => t.project_id === proj.id)
      const completed = projTasks.filter(t => t.completed).length
      const total = projTasks.length
      const percent = total > 0 ? Math.round((completed / total) * 100) : 0
      return {
        id: proj.id,
        name: proj.name,
        completed,
        total,
        percent,
        color: proj.color || '#3b82f6'
      }
    }).filter(p => p.total > 0)
  }, [projects, tasks])

  // Calculate weekly performance chart over past 4 weeks
  const chartData = React.useMemo(() => {
    const data = []
    for (let i = 3; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - (i * 7))
      
      const startOfWeek = new Date(d)
      startOfWeek.setDate(d.getDate() - d.getDay())
      startOfWeek.setHours(0,0,0,0)
      
      const endOfWeek = new Date(startOfWeek)
      endOfWeek.setDate(startOfWeek.getDate() + 6)
      endOfWeek.setHours(23,59,59,999)

      const weekTasks = tasks.filter(t => {
        if (!t.due_date) return false
        const due = new Date(t.due_date)
        return due >= startOfWeek && due <= endOfWeek
      })

      const completed = weekTasks.filter(t => t.completed).length
      const total = weekTasks.length

      data.push({
        week: `W-${i}`,
        completed,
        total
      })
    }
    return data
  }, [tasks])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-xs text-muted-foreground animate-pulse">
        Loading productivity dashboard...
      </div>
    )
  }

  const hasChartData = chartData.some(d => d.total > 0)

  return (
    <div className="space-y-6 w-full animate-in fade-in slide-in-from-bottom-2 duration-400">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold tracking-tight bg-gradient-to-r from-foreground via-foreground/90 to-muted-foreground bg-clip-text text-transparent">
          Productivity Dashboard
        </h2>
        <p className="text-[10px] text-muted-foreground">Detailed metrics, project status progress, and weekly completion summaries.</p>
      </div>

      {/* Grid Indicators */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="glass-card">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 bg-blue-500/10 rounded-xl text-blue-500 border border-blue-500/20">
              <CheckSquare className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider block">Tasks Completed</span>
              <p className="text-sm font-bold text-foreground leading-none font-mono">{stats.completedToday} <span className="text-[8px] font-normal text-muted-foreground">today</span></p>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 bg-rose-500/10 rounded-xl text-rose-500 border border-rose-500/20">
              <AlertCircle className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider block">Overdue Tasks</span>
              <p className="text-sm font-bold text-foreground leading-none font-mono">{stats.overdue} <span className="text-[8px] font-normal text-muted-foreground">tasks</span></p>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 bg-purple-500/10 rounded-xl text-purple-500 border border-purple-500/20">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider block">Upcoming Items</span>
              <p className="text-sm font-bold text-foreground leading-none font-mono">{stats.upcoming} <span className="text-[8px] font-normal text-muted-foreground font-mono">this week</span></p>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-500 border border-emerald-500/20">
              <RefreshCw className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider block">Routine Adherence</span>
              <p className="text-sm font-bold text-foreground leading-none font-mono">{stats.routineAdherence}% <span className="text-[8px] font-normal text-emerald-500">consistency</span></p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Projects Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="glass-card lg:col-span-2">
          <div className="p-4 border-b border-border/20">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground/80 flex items-center gap-1.5">
              <TrendingUp className="h-3.5 w-3.5" />
              Weekly Goal Performance
            </h3>
          </div>
          <CardContent className="pt-4">
            {!hasChartData ? (
              <div className="flex flex-col items-center justify-center text-center py-12 text-xs italic text-muted-foreground">
                No active performance logs. Add tasks with due dates to compile weekly progress chart.
              </div>
            ) : (
              <ChartContainer config={chartConfig} className="w-full aspect-[3/1] min-h-[160px]">
                <BarChart data={chartData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="week" tickLine={false} axisLine={false} tickMargin={6} className="text-[9px]" />
                  <YAxis tickLine={false} axisLine={false} tickMargin={6} className="text-[9px]" />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="completed" fill="var(--color-completed)" radius={[4, 4, 0, 0]} maxBarSize={20} />
                  <Bar dataKey="total" fill="var(--color-total)" radius={[4, 4, 0, 0]} maxBarSize={20} opacity={0.3} />
                </BarChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        {/* Project breakdown */}
        <Card className="glass-card">
          <div className="p-4 border-b border-border/20">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground/80 flex items-center gap-1.5">
              <BarChart2 className="h-3.5 w-3.5" />
              Project Breakdown
            </h3>
          </div>
          <CardContent className="pt-4 space-y-4">
            {projectBreakdown.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-center py-12 text-xs italic text-muted-foreground">
                No linked projects progress to display. Add tasks to active projects to display completion meters.
              </div>
            ) : (
              projectBreakdown.map((proj) => (
                <div key={proj.id} className="space-y-1.5">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="font-semibold text-foreground truncate max-w-[150px]">{proj.name}</span>
                    <span className="text-muted-foreground font-mono">{proj.completed}/{proj.total} ({proj.percent}%)</span>
                  </div>
                  <div className="h-1.5 w-full bg-secondary/80 rounded-full overflow-hidden border border-border/20">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        backgroundColor: proj.color,
                        width: `${proj.percent}%`,
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
