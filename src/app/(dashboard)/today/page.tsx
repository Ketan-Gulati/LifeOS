'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import {
  Clock,
  Droplet,
  Play,
  Smile,
  Compass,
  Trash2,
  Edit,
  Plus,
  ListTodo,
  Dumbbell,
  Calendar,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Zap,
  TrendingUp,
  Brain
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { supabase } from '@/lib/supabase'
import { TaskFormDialog } from '@/components/productivity/TaskFormDialog'
import { TaskFocusMode } from '@/components/productivity/TaskFocusMode'
import { cn } from '@/lib/utils'

export default function TodayPlannerPage() {
  const router = useRouter()
  const [loading, setLoading] = React.useState(true)
  const [user, setUser] = React.useState<any>(null)
  const [profile, setProfile] = React.useState<any>(null)
  
  // Data States
  const [tasks, setTasks] = React.useState<any[]>([])
  const [events, setEvents] = React.useState<any[]>([])
  const [habits, setHabits] = React.useState<any[]>([])
  const [habitLogs, setHabitLogs] = React.useState<any[]>([])
  
  // NLP Quick Add
  const [quickInput, setQuickInput] = React.useState('')
  const [nlpMessage, setNlpMessage] = React.useState<string | null>(null)

  // Scores (Focus, Energy)
  const [focusScore, setFocusScore] = React.useState(7)
  const [energyScore, setEnergyScore] = React.useState(8)

  // Hydration Log (ml)
  const [waterIntake, setWaterIntake] = React.useState(0)

  // Countdown clock state
  const [timeLeftToday, setTimeLeftToday] = React.useState('')

  // Brief states
  const [showEveningReview, setShowEveningReview] = React.useState(false)

  // Editor Dialogs & Focus Mode
  const [isFormOpen, setIsFormOpen] = React.useState(false)
  const [editingTask, setEditingTask] = React.useState<any | null>(null)
  const [focusTask, setFocusTask] = React.useState<any | null>(null)

  // Load scores & water from local storage
  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedFocus = localStorage.getItem('today_focus_score')
      const savedEnergy = localStorage.getItem('today_energy_score')
      const savedWater = localStorage.getItem('today_water_intake')
      const savedWaterDate = localStorage.getItem('today_water_date')
      const todayStr = new Date().toLocaleDateString('sv-SE')

      if (savedFocus) setFocusScore(parseInt(savedFocus))
      if (savedEnergy) setEnergyScore(parseInt(savedEnergy))
      
      if (savedWaterDate === todayStr && savedWater) {
        setWaterIntake(parseInt(savedWater))
      } else {
        localStorage.setItem('today_water_date', todayStr)
        localStorage.setItem('today_water_intake', '0')
      }
    }
  }, [])

  // Timer Countdown loop
  React.useEffect(() => {
    const updateCountdown = () => {
      const now = new Date()
      const midnight = new Date()
      midnight.setHours(24, 0, 0, 0)
      const diffMs = midnight.getTime() - now.getTime()

      const hrs = Math.floor(diffMs / (1000 * 60 * 60))
      const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))
      const secs = Math.floor((diffMs % (1000 * 60)) / 1000)

      setTimeLeftToday(`${hrs}h ${mins}m ${secs}s`)
    }

    updateCountdown()
    const timer = setInterval(updateCountdown, 1000)
    return () => clearInterval(timer)
  }, [])

  const fetchData = async () => {
    try {
      const { data: { user: authUser } } = await supabase.auth.getUser()
      if (!authUser) {
        router.push('/login')
        return
      }
      setUser(authUser)

      const startOfDay = new Date()
      startOfDay.setHours(0, 0, 0, 0)
      const endOfDay = new Date()
      endOfDay.setHours(23, 59, 59, 999)
      const todayDateString = startOfDay.toLocaleDateString('sv-SE')

      const [profileRes, tasksRes, eventsRes, habitsRes, habitLogsRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', authUser.id).maybeSingle(),
        supabase.from('tasks').select('*').eq('user_id', authUser.id).is('deleted_at', null),
        supabase.from('calendar_events').select('*').eq('user_id', authUser.id).is('deleted_at', null).gte('start_datetime', startOfDay.toISOString()).lte('start_datetime', endOfDay.toISOString()),
        supabase.from('habits').select('*').eq('user_id', authUser.id).is('deleted_at', null),
        supabase.from('habit_logs').select('*').eq('user_id', authUser.id).eq('date', todayDateString)
      ])

      if (profileRes.data) setProfile(profileRes.data)
      if (tasksRes.data) setTasks(tasksRes.data)
      if (eventsRes.data) setEvents(eventsRes.data)
      if (habitsRes.data) setHabits(habitsRes.data)
      if (habitLogsRes.data) setHabitLogs(habitLogsRes.data)

    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    fetchData()
  }, [])

  // Persist focus & energy scores
  const handleFocusChange = (val: number) => {
    setFocusScore(val)
    localStorage.setItem('today_focus_score', val.toString())
  }

  const handleEnergyChange = (val: number) => {
    setEnergyScore(val)
    localStorage.setItem('today_energy_score', val.toString())
  }

  // Water increment logs
  const addWater = (amount: number) => {
    const newVal = waterIntake + amount
    setWaterIntake(newVal)
    localStorage.setItem('today_water_intake', newVal.toString())
  }

  // Advanced NLP Quick Add Parser
  const handleQuickAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!quickInput.trim() || !user) return

    const input = quickInput.toLowerCase()
    let titleStr = quickInput
    let dueDateObj = new Date()
    let startTimeStr = '12:00'
    let isRecurring = false
    let recurrenceFreq = 'none'

    // 1. Parse 'tomorrow'
    if (input.includes('tomorrow')) {
      dueDateObj.setDate(dueDateObj.getDate() + 1)
      titleStr = titleStr.replace(/tomorrow/i, '')
    }

    // 2. Parse weekday names (e.g. friday, monday)
    const weekdays = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
    weekdays.forEach((day, index) => {
      if (input.includes(day)) {
        const todayIdx = new Date().getDay()
        let offset = index - todayIdx
        if (offset <= 0) offset += 7
        dueDateObj.setDate(dueDateObj.getDate() + offset)
        titleStr = titleStr.replace(new RegExp(day, 'gi'), '')
      }
    })

    // 3. Parse times (e.g. 6pm, 3pm, 10am, at 6:30)
    const timeMatch = input.match(/(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(pm|am)?/i)
    if (timeMatch && (timeMatch[3] || input.includes('pm') || input.includes('am') || input.includes(':'))) {
      let hrs = parseInt(timeMatch[1])
      const mins = timeMatch[2] ? timeMatch[2] : '00'
      const meridiem = timeMatch[3]

      if (meridiem && meridiem.toLowerCase() === 'pm' && hrs < 12) hrs += 12
      if (meridiem && meridiem.toLowerCase() === 'am' && hrs === 12) hrs = 0

      startTimeStr = `${hrs.toString().padStart(2, '0')}:${mins}`
      titleStr = titleStr.replace(timeMatch[0], '')
    }

    // 4. Parse recurring indicators ('every night', 'every day')
    if (input.includes('every') || input.includes('daily')) {
      isRecurring = true
      recurrenceFreq = 'daily'
      titleStr = titleStr.replace(/every\s+(night|day)?/gi, '').replace(/daily/gi, '')
    }

    // Clean text helpers
    titleStr = titleStr.trim().replace(/\s+/g, ' ')
    const finalDueStr = `${dueDateObj.toLocaleDateString('sv-SE')}T${startTimeStr}:00.000Z`

    await supabase.from('tasks').insert({
      user_id: user.id,
      title: titleStr,
      due_date: finalDueStr,
      start_time: `${startTimeStr}:00`,
      recurring_rule: isRecurring ? { frequency: recurrenceFreq } : null,
      status: 'Inbox'
    })

    setQuickInput('')
    setNlpMessage(`Task added: "${titleStr}" scheduled for ${dueDateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} at ${startTimeStr}`)
    setTimeout(() => setNlpMessage(null), 5000)

    fetchData()
  }

  // Checklist updates inside timeline tasks
  const handleToggleComplete = async (id: string) => {
    const task = tasks.find(t => t.id === id)
    if (!task) return

    const newCompleted = !task.completed
    const newStatus = newCompleted ? 'Completed' : 'In Progress'

    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: newCompleted, status: newStatus } : t))

    await supabase
      .from('tasks')
      .update({
        completed: newCompleted,
        status: newStatus,
        completed_at: newCompleted ? new Date().toISOString() : null
      })
      .eq('id', id)

    fetchData()
  }

  const handleCreateOrUpdateTask = async (data: any) => {
    if (data.id) {
      await supabase.from('tasks').update(data).eq('id', data.id)
    } else {
      await supabase.from('tasks').insert({ ...data, user_id: user.id })
    }
    setIsFormOpen(false)
    fetchData()
  }

  const handleDeleteTask = async (id: string) => {
    await supabase.from('tasks').update({ deleted_at: new Date().toISOString() }).eq('id', id)
    fetchData()
  }

  // Mapped stats today
  const todayTasks = React.useMemo(() => {
    const todayStr = new Date().toLocaleDateString('sv-SE')
    return tasks.filter(t => t.due_date && t.due_date.substring(0, 10) === todayStr)
  }, [tasks])

  const focusTasks = React.useMemo(() => {
    return todayTasks.filter(t => !t.completed).slice(0, 3)
  }, [todayTasks])

  const timelineTasks = React.useMemo(() => {
    return todayTasks.filter(t => t.start_time)
  }, [todayTasks])

  const unscheduledTasks = React.useMemo(() => {
    return tasks.filter(t => !t.completed && !t.start_time)
  }, [tasks])

  // Drag tasks onto timeline hour blocks
  const handleDragStart = (e: React.DragEvent, id: string) => {
    e.dataTransfer.setData('text/plain', id)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = async (e: React.DragEvent, hour: number) => {
    e.preventDefault()
    const taskId = e.dataTransfer.getData('text/plain')
    const timeStr = `${hour.toString().padStart(2, '0')}:00`
    const endStr = `${(hour + 1).toString().padStart(2, '0')}:00`

    // Optimistic local update
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, start_time: timeStr, end_time: endStr } : t))

    await supabase
      .from('tasks')
      .update({
        start_time: timeStr,
        end_time: endStr,
        due_date: new Date().toISOString()
      })
      .eq('id', taskId)

    fetchData()
  }

  // Calculate deep work total hours overload warning
  const deepWorkHours = React.useMemo(() => {
    return timelineTasks.reduce((acc, t) => acc + (t.estimated_minutes || 60), 0) / 60
  }, [timelineTasks])

  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })

  // Derive user initials
  const displayName = profile?.full_name || user?.email?.split('@')[0] || 'User'

  // Calculate overall day progress percentage
  const dayProgressPercent = React.useMemo(() => {
    const totalToday = todayTasks.length + habits.length
    if (totalToday === 0) return 0
    const completedToday = todayTasks.filter(t => t.completed).length + habitLogs.length
    return Math.round((completedToday / totalToday) * 100)
  }, [todayTasks, habits, habitLogs])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-xs text-muted-foreground animate-pulse">
        Loading Planner...
      </div>
    )
  }

  return (
    <div className="space-y-8 w-full animate-in fade-in slide-in-from-bottom-2 duration-500 max-w-6xl mx-auto p-4 sm:p-6 lg:p-8">
      
      {/* 1. Header Hero Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
        <Card className="lg:col-span-2 glass-card relative overflow-hidden flex flex-col justify-between p-8 bg-gradient-to-br from-primary/5 via-transparent to-transparent shadow-xl rounded-2xl border-border/30">
          <div className="flex items-start justify-between gap-6">
            <div className="space-y-2">
              <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-foreground leading-tight">
                Plan Your Day, {displayName}
              </h1>
              <p className="text-base text-muted-foreground font-bold uppercase tracking-wider">{formattedDate}</p>
            </div>
            {/* Countdown clock */}
            <div className="flex flex-col items-end shrink-0">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-amber-500" /> Time Remaining
              </span>
              <span className="text-xl font-black text-foreground font-mono mt-1">{timeLeftToday}</span>
            </div>
          </div>

          {/* Quick NLP Add Input */}
          <form onSubmit={handleQuickAdd} className="mt-8 space-y-3">
            <div className="relative">
              <Sparkles className="absolute left-4 top-4.5 h-5 w-5 text-primary animate-pulse" />
              <Input
                value={quickInput}
                onChange={(e) => setQuickInput(e.target.value)}
                placeholder="NLP Quick Add: 'Gym tomorrow 6pm' or 'Read every night'"
                className="pl-12 pr-32 text-base h-14 bg-secondary/30 border-border/40 focus:border-primary/20 rounded-xl shadow-inner"
              />
              <Button type="submit" className="absolute right-1.5 top-1.5 h-11 text-xs px-5 rounded-lg font-bold">
                Quick Add
              </Button>
            </div>
            {nlpMessage && (
              <p className="text-sm text-primary font-bold flex items-center gap-1.5 animate-in fade-in">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> {nlpMessage}
              </p>
            )}
          </form>
        </Card>

        {/* Dynamic Progress Indicator Ring */}
        <Card className="glass-card flex p-8 items-center justify-between bg-gradient-to-br from-emerald-500/5 to-transparent shadow-xl rounded-2xl border-border/30">
          <div className="space-y-2.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Day Completion</span>
            <h3 className="text-3xl font-black font-mono text-foreground leading-none">{dayProgressPercent}%</h3>
            <p className="text-xs font-semibold text-emerald-500">Tasks & habits logged today</p>
          </div>
          <div className="relative h-24 w-24 shrink-0 flex items-center justify-center">
            <svg className="absolute inset-0 w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle className="text-border/10" strokeWidth="6" stroke="currentColor" fill="transparent" r="40" cx="50" cy="50" />
              <circle className="text-emerald-500 transition-all duration-300" strokeWidth="6" strokeDasharray="251" strokeDashoffset={251 - (251 * dayProgressPercent) / 100} strokeLinecap="round" stroke="currentColor" fill="transparent" r="40" cx="50" cy="50" />
            </svg>
            <span className="text-xs font-extrabold font-mono text-foreground z-10">{dayProgressPercent}%</span>
          </div>
        </Card>
      </div>

      {/* 2. Interactive Focus & Energy Scorers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card className="glass-card p-6 space-y-4 shadow-md rounded-2xl border-border/30">
          <div className="flex justify-between items-center">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Brain className="h-4.5 w-4.5 text-blue-400" /> Focus Rating
            </span>
            <span className="text-sm font-black font-mono">{focusScore}/10</span>
          </div>
          <input
            type="range"
            min="1"
            max="10"
            value={focusScore}
            onChange={(e) => handleFocusChange(parseInt(e.target.value))}
            className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
        </Card>

        <Card className="glass-card p-6 space-y-4 shadow-md rounded-2xl border-border/30">
          <div className="flex justify-between items-center">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Zap className="h-4.5 w-4.5 text-amber-400" /> Energy Rating
            </span>
            <span className="text-sm font-black font-mono">{energyScore}/10</span>
          </div>
          <input
            type="range"
            min="1"
            max="10"
            value={energyScore}
            onChange={(e) => handleEnergyChange(parseInt(e.target.value))}
            className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-amber-500"
          />
        </Card>
      </div>

      {/* 3. Brief & Review Tabs Selector */}
      <Card className="glass-card overflow-hidden shadow-xl rounded-2xl border-border/30">
        <div className="flex border-b border-border/10">
          <button
            onClick={() => setShowEveningReview(false)}
            className={cn(
              "px-8 py-4 text-xs font-bold uppercase tracking-wider border-r border-border/10 cursor-pointer",
              !showEveningReview ? "bg-primary/5 text-primary" : "text-muted-foreground hover:text-foreground"
            )}
          >
            ☀️ Morning Briefing
          </button>
          <button
            onClick={() => setShowEveningReview(true)}
            className={cn(
              "px-8 py-4 text-xs font-bold uppercase tracking-wider cursor-pointer",
              showEveningReview ? "bg-primary/5 text-primary" : "text-muted-foreground hover:text-foreground"
            )}
          >
            🌙 Evening Review
          </button>
        </div>
        <CardContent className="p-6">
          {!showEveningReview ? (
            /* Morning Brief View */
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
              <div className="space-y-2.5">
                <h4 className="font-bold text-foreground flex items-center gap-1.5 text-base">🎯 Today's Focus</h4>
                {focusTasks.length > 0 ? (
                  <ul className="list-disc pl-5 text-muted-foreground space-y-1.5">
                    {focusTasks.map(t => <li key={t.id}>{t.title}</li>)}
                  </ul>
                ) : (
                  <p className="italic text-muted-foreground text-xs">No core focus items scheduled.</p>
                )}
              </div>
              <div className="space-y-2.5">
                <h4 className="font-bold text-foreground flex items-center gap-1.5 text-base">📅 Today's Workload</h4>
                <p className="text-muted-foreground leading-relaxed">
                  You have <span className="font-bold text-foreground">{todayTasks.length} tasks</span> due today and <span className="font-bold text-foreground">{habits.length} habits</span> to maintain consistency streaks.
                </p>
              </div>
              <div className="space-y-2.5">
                <h4 className="font-bold text-foreground flex items-center gap-1.5 text-base">⌚ Free Time Estimate</h4>
                <p className="text-muted-foreground leading-relaxed">
                  Based on sleep blocks and scheduled tasks, you have approximately <span className="font-bold text-foreground">{Math.max(0, 16 - deepWorkHours).toFixed(1)} hours</span> of free slot blocks.
                </p>
              </div>
            </div>
          ) : (
            /* Evening Review View */
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
              <div className="space-y-2.5">
                <h4 className="font-bold text-foreground text-base">✓ Tasks Completed</h4>
                <p className="text-muted-foreground leading-relaxed">
                  You checked off <span className="font-bold text-foreground">{todayTasks.filter(t => t.completed).length} / {todayTasks.length} tasks</span> scheduled for today.
                </p>
              </div>
              <div className="space-y-2.5">
                <h4 className="font-bold text-foreground text-base">🔥 Habits Logged</h4>
                <p className="text-muted-foreground leading-relaxed">
                  You checked off <span className="font-bold text-foreground">{habitLogs.length} / {habits.length} habits</span> scheduled for today.
                </p>
              </div>
              <div className="space-y-2.5">
                <h4 className="font-bold text-foreground text-base">✍️ Journal Reflection</h4>
                <p className="text-muted-foreground leading-relaxed">
                  Log your gratitude thoughts inside the Journal panel to complete your evening shutdown checklist.
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 4. Scheduling Workspace: Timeline Block & Unscheduled Task Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Timeline Grid */}
        <Card className="lg:col-span-2 glass-card shadow-xl rounded-2xl border-border/30">
          <CardHeader className="pb-4 border-b border-border/10 flex flex-row items-center justify-between p-6">
            <div>
              <CardTitle className="text-base font-bold uppercase tracking-wider text-muted-foreground/80 flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                Schedule Time Blocks
              </CardTitle>
              <CardDescription className="text-xs">Drag tasks onto hour slots to construct your day schedule.</CardDescription>
            </div>
            {deepWorkHours > 8 && (
              <span className="text-[10px] font-bold text-rose-500 bg-rose-500/10 px-3 py-1 rounded-full border border-rose-500/20 animate-pulse flex items-center gap-1.5">
                <AlertTriangle className="h-3.5 w-3.5" /> Overloaded ({deepWorkHours.toFixed(1)}h)
              </span>
            )}
          </CardHeader>
          <CardContent className="pt-6 p-6 space-y-3 max-h-[600px] overflow-y-auto scrollbar-none">
            {[7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22].map((hour) => {
              const hourTasks = timelineTasks.filter(t => {
                if (!t.start_time) return false
                const startHour = parseInt(t.start_time.split(':')[0])
                return startHour === hour
              })

              return (
                <div
                  key={hour}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, hour)}
                  className="flex gap-6 items-center p-3 rounded-2xl border border-border/10 bg-secondary/5 hover:bg-secondary/15 transition-colors"
                >
                  <span className="text-xs font-black font-mono text-muted-foreground/80 w-12 shrink-0">
                    {hour.toString().padStart(2, '0')}:00
                  </span>
                  <div className="flex-1 flex flex-col gap-3 min-h-[44px] justify-center">
                    {hourTasks.length === 0 ? (
                      <span className="text-xs text-muted-foreground/50 italic pl-1">Empty Slot</span>
                    ) : (
                      hourTasks.map((t) => (
                        <div
                          key={t.id}
                          className="flex items-center justify-between p-3 rounded-xl text-xs font-bold border border-border/30 shadow-sm transition-transform active:scale-99"
                          style={{ backgroundColor: t.color || '#3b82f6', color: '#fff' }}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <button
                              onClick={() => handleToggleComplete(t.id)}
                              className="text-white hover:text-white/80 focus:outline-none shrink-0"
                            >
                              {t.completed ? <CheckCircle2 className="h-4.5 w-4.5" /> : <div className="h-4.5 w-4.5 rounded-full border border-white/50" />}
                            </button>
                            <span className={t.completed ? 'line-through opacity-80' : ''}>{t.title}</span>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <span className="text-[10px] font-mono opacity-80 bg-black/10 px-1.5 py-0.5 rounded">{t.estimated_minutes || 60}m</span>
                            <button onClick={() => setFocusTask(t)} className="text-white/80 hover:text-white" title="Start Focus Session">
                              <Play className="h-3.5 w-3.5 fill-current" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>

        {/* Unscheduled Tasks List Bar */}
        <Card className="glass-card shadow-xl rounded-2xl border-border/30">
          <CardHeader className="pb-4 border-b border-border/10 p-6">
            <CardTitle className="text-base font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
              <ListTodo className="h-5 w-5 text-amber-500" />
              Unscheduled Tasks
            </CardTitle>
            <CardDescription className="text-xs">Drag cards to time block slots.</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 p-6 space-y-4 max-h-[600px] overflow-y-auto scrollbar-none">
            {unscheduledTasks.length === 0 ? (
              <div className="py-16 text-center text-xs text-muted-foreground italic">
                All tasks time-blocked!
              </div>
            ) : (
              unscheduledTasks.map((t) => (
                <div
                  key={t.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, t.id)}
                  className="p-4 rounded-2xl border border-border/30 bg-secondary/15 hover:bg-accent/40 cursor-grab active:cursor-grabbing transition-all space-y-2 relative group"
                >
                  <div className="flex justify-between items-start gap-3">
                    <span className="text-sm font-bold text-foreground leading-tight truncate pr-4">{t.title}</span>
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-secondary/50 border border-border/30 text-muted-foreground">{t.priority}</span>
                  </div>
                  {t.estimated_minutes > 0 && (
                    <span className="text-[10px] font-mono text-muted-foreground block">{t.estimated_minutes}m duration</span>
                  )}
                  {/* Focus actions on hover */}
                  <div className="absolute right-3 top-3 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-background dark:bg-zinc-900 border border-border/30 p-1.5 rounded-lg shadow-md">
                    <button onClick={() => setFocusTask(t)} className="text-primary p-0.5 cursor-pointer">
                      <Play className="h-3.5 w-3.5 fill-current" />
                    </button>
                    <button onClick={() => handleDeleteTask(t.id)} className="text-muted-foreground hover:text-destructive p-0.5 cursor-pointer">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* 5. Quick Tracker widgets (Hydration, Daily Quote) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Hydration tracker */}
        <Card className="glass-card p-6 flex flex-col justify-between min-h-[160px] relative group shadow-md rounded-2xl border-border/30">
          <div className="flex justify-between items-start">
            <div className="p-2.5 bg-blue-500/10 rounded-xl text-blue-500 border border-blue-500/20">
              <Droplet className="h-6 w-6" />
            </div>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Hydration</span>
          </div>
          <div className="space-y-2 mt-4">
            <h4 className="text-sm font-bold text-foreground">Intake: {waterIntake} ml</h4>
            <div className="flex gap-2.5">
              <Button size="sm" variant="outline" className="h-9 text-xs rounded-xl border-border/40 cursor-pointer px-4" onClick={() => addWater(250)}>
                +250ml
              </Button>
              <Button size="sm" variant="outline" className="h-9 text-xs rounded-xl border-border/40 cursor-pointer px-4" onClick={() => addWater(500)}>
                +500ml
              </Button>
              <Button size="icon" variant="outline" className="h-9 w-9 rounded-xl border-border/40 cursor-pointer text-muted-foreground hover:text-foreground flex items-center justify-center" onClick={() => {
                setWaterIntake(0)
                localStorage.setItem('today_water_intake', '0')
              }}>
                <RotateCcw className="h-4.5 w-4.5" />
              </Button>
            </div>
          </div>
        </Card>

        {/* Daily quote */}
        <Card className="glass-card p-6 flex flex-col justify-between min-h-[160px] shadow-md rounded-2xl border-border/30">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Daily Motivation</span>
          </div>
          <div className="mt-4 space-y-1.5">
            <p className="text-xs font-semibold italic text-foreground leading-relaxed">
              "Focus is a muscle, and you build it by choosing what to ignore."
            </p>
            <p className="text-[10px] text-muted-foreground">— Unknown</p>
          </div>
        </Card>

        {/* Routine Adherence metrics summary */}
        <Card className="glass-card p-6 flex flex-col justify-between min-h-[160px] shadow-md rounded-2xl border-border/30">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Streaks Insight</span>
          </div>
          <div className="mt-4 space-y-2">
            <p className="text-sm font-bold text-foreground">Performance Metric</p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              You usually complete Deep Work blocks before lunch! Keep up the morning focus consistency.
            </p>
          </div>
        </Card>
      </div>

      {/* dialogs */}
      <TaskFormDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSubmit={handleCreateOrUpdateTask}
        initialData={editingTask}
        allTasks={tasks}
      />

      {/* Focus Mode overlay */}
      {focusTask && (
        <TaskFocusMode
          task={focusTask}
          onClose={() => setFocusTask(null)}
          onRefresh={fetchData}
        />
      )}
    </div>
  )
}
