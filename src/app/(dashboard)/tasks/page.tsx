'use client'

import * as React from 'react'
import {
  List,
  Kanban,
  Plus,
  Search,
  Filter,
  CheckCircle,
  Calendar,
  Clock,
  Zap,
  TrendingUp,
  AlertTriangle,
  Play,
  CheckSquare,
  Square,
  Lock,
  ChevronLeft,
  ChevronRight,
  Sparkles
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { TaskCard } from '@/components/productivity/TaskCard'
import { TaskFormDialog } from '@/components/productivity/TaskFormDialog'
import { TaskFocusMode } from '@/components/productivity/TaskFocusMode'
import { EmptyState } from '@/components/dashboard/EmptyState'
import { cn } from '@/lib/utils'
import { supabase } from '@/lib/supabase'

const columns = ['Inbox', 'Planned', 'In Progress', 'Waiting', 'Completed']

export default function TasksPage() {
  const [tasks, setTasks] = React.useState<any[]>([])
  const [projects, setProjects] = React.useState<any[]>([])
  const [lifeAreas, setLifeAreas] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)

  // Layout View Tabs
  const [viewMode, setViewMode] = React.useState<'board' | 'list' | 'calendar' | 'insights'>('board')
  const [activeTab, setActiveTab] = React.useState<'all' | 'today' | 'upcoming' | 'overdue' | 'completed'>('all')

  // Search & Filter
  const [searchQuery, setSearchQuery] = React.useState('')
  const [priorityFilter, setPriorityFilter] = React.useState('all')
  const [categoryFilter, setCategoryFilter] = React.useState('all')

  // Editor Dialogs & Focus Sessions
  const [isFormOpen, setIsFormOpen] = React.useState(false)
  const [editingTask, setEditingTask] = React.useState<any | null>(null)
  const [focusTask, setFocusTask] = React.useState<any | null>(null)

  // Calendar state
  const [currentDate, setCurrentDate] = React.useState(new Date())

  const fetchData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const [tasksRes, projectsRes, lifeAreasRes] = await Promise.all([
        supabase.from('tasks').select('*').eq('user_id', user.id).is('deleted_at', null),
        supabase.from('projects').select('*').eq('user_id', user.id).is('deleted_at', null),
        supabase.from('life_areas').select('*').eq('user_id', user.id)
      ])

      if (tasksRes.data) setTasks(tasksRes.data)
      if (projectsRes.data) setProjects(projectsRes.data)
      if (lifeAreasRes.data) setLifeAreas(lifeAreasRes.data)
    } catch (err) {
      console.error('Error loading tasks:', err)
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    fetchData()
  }, [])

  const isTaskBlocked = (task: any) => {
    if (!task.dependencies || task.dependencies.length === 0) return false
    return task.dependencies.some((depId: string) => {
      const depTask = tasks.find(t => t.id === depId)
      return depTask ? !depTask.completed : false
    })
  }

  const handleToggleComplete = async (id: string) => {
    const task = tasks.find((t) => t.id === id)
    if (!task || isTaskBlocked(task)) return

    const newCompleted = !task.completed
    const newStatus = newCompleted ? 'Completed' : 'In Progress'

    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              completed: newCompleted,
              status: newStatus,
              completed_at: newCompleted ? new Date().toISOString() : null,
            }
          : t
      )
    )

    await supabase
      .from('tasks')
      .update({
        completed: newCompleted,
        status: newStatus,
        completed_at: newCompleted ? new Date().toISOString() : null,
      })
      .eq('id', id)

    if (task.parent_id) {
      updateParentProgress(task.parent_id)
    } else {
      fetchData()
    }
  }

  const updateParentProgress = async (parentId: string) => {
    const { data: siblings } = await supabase
      .from('tasks')
      .select('*')
      .eq('parent_id', parentId)
      .is('deleted_at', null)

    if (siblings && siblings.length > 0) {
      const completedCount = siblings.filter((s: any) => s.completed).length
      const totalCount = siblings.length
      const allCompleted = completedCount === totalCount

      await supabase
        .from('tasks')
        .update({
          completed: allCompleted,
          status: allCompleted ? 'Completed' : 'In Progress',
          completed_at: allCompleted ? new Date().toISOString() : null,
        })
        .eq('id', parentId)

      fetchData()
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = async (e: React.DragEvent, targetStatus: string) => {
    e.preventDefault()
    const taskId = e.dataTransfer.getData('text/plain')
    const task = tasks.find(t => t.id === taskId)
    
    if (!task || isTaskBlocked(task)) return

    const isDone = targetStatus === 'Completed'

    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status: targetStatus,
              completed: isDone,
              completed_at: isDone ? new Date().toISOString() : null,
            }
          : t
      )
    )

    await supabase
      .from('tasks')
      .update({
        status: targetStatus,
        completed: isDone,
        completed_at: isDone ? new Date().toISOString() : null,
      })
      .eq('id', taskId)

    if (task.parent_id) {
      updateParentProgress(task.parent_id)
    } else {
      fetchData()
    }
  }

  const handleCreateOrUpdateTask = async (data: any) => {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    if (data.id) {
      await supabase.from('tasks').update(data).eq('id', data.id)
    } else {
      await supabase.from('tasks').insert({ ...data, user_id: user.id })
    }

    setEditingTask(null)
    fetchData()
  }

  const handleEditClick = (task: any) => {
    setEditingTask(task)
    setIsFormOpen(true)
  }

  const handleDeleteClick = async (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id))
    await supabase.from('tasks').update({ deleted_at: new Date().toISOString() }).eq('id', id)
    fetchData()
  }

  const filteredTasks = React.useMemo(() => {
    return tasks.filter((task) => {
      const matchesSearch =
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.notes?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.tags?.some((t: string) => t.toLowerCase().includes(searchQuery.toLowerCase()))

      const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter
      const matchesCategory = categoryFilter === 'all' || task.category === categoryFilter

      let matchesTab = true
      const todayStr = new Date().toLocaleDateString('sv-SE')
      const taskDateStr = task.due_date ? task.due_date.substring(0, 10) : ''

      if (activeTab === 'today') {
        matchesTab = taskDateStr === todayStr && !task.completed
      } else if (activeTab === 'upcoming') {
        matchesTab = task.due_date && new Date(task.due_date) > new Date() && !task.completed
      } else if (activeTab === 'completed') {
        matchesTab = task.completed
      } else if (activeTab === 'overdue') {
        matchesTab = task.due_date && new Date(task.due_date) < new Date() && !task.completed && taskDateStr !== todayStr
      }

      return matchesSearch && matchesPriority && matchesCategory && matchesTab
    })
  }, [tasks, searchQuery, priorityFilter, categoryFilter, activeTab])

  const getSubtaskProgress = (task: any) => {
    const subs = tasks.filter(t => t.parent_id === task.id)
    if (subs.length === 0) return null
    const done = subs.filter(s => s.completed).length
    return Math.round((done / subs.length) * 100)
  }

  const getCalendarDays = () => {
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()
    const firstDay = new Date(year, month, 1).getDay()
    const totalDays = new Date(year, month + 1, 0).getDate()

    const cells = []
    for (let i = 0; i < firstDay; i++) {
      cells.push(null)
    }
    for (let i = 1; i <= totalDays; i++) {
      cells.push(new Date(year, month, i))
    }
    return cells
  }

  const insights = React.useMemo(() => {
    const total = tasks.length
    if (total === 0) return { completedPercent: 0, overduePercent: 0, completedToday: 0, avgFocusTime: 0 }

    const completed = tasks.filter(t => t.completed).length
    const todayStr = new Date().toLocaleDateString('sv-SE')
    const completedToday = tasks.filter(t => t.completed && t.completed_at && t.completed_at.substring(0, 10) === todayStr).length

    const overdue = tasks.filter(t => t.due_date && new Date(t.due_date) < new Date() && !t.completed && t.due_date.substring(0, 10) !== todayStr).length

    const completedWithDuration = tasks.filter(t => t.completed && t.actual_minutes > 0)
    const avgFocusTime = completedWithDuration.length > 0
      ? Math.round(completedWithDuration.reduce((acc, t) => acc + (t.actual_minutes || 0), 0) / completedWithDuration.length)
      : 0

    return {
      completedPercent: Math.round((completed / total) * 100),
      overduePercent: Math.round((overdue / total) * 100),
      completedToday,
      avgFocusTime
    }
  }, [tasks])

  return (
    <div className="space-y-8 w-full animate-in fade-in slide-in-from-bottom-2 duration-400 max-w-6xl mx-auto p-4 sm:p-6 lg:p-8">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="space-y-1.5">
          <h2 className="text-4xl sm:text-5xl font-black tracking-tight bg-gradient-to-r from-foreground via-foreground/90 to-muted-foreground bg-clip-text text-transparent leading-none">
            Smart Task Engine
          </h2>
          <p className="text-sm text-muted-foreground font-semibold">Manage your priorities, track subtasks, dependencies, and enter deep focus session blocks.</p>
        </div>
        <Button
          onClick={() => {
            setEditingTask(null)
            setIsFormOpen(true)
          }}
          className="gap-2 text-sm h-12 px-6 rounded-xl font-bold cursor-pointer shrink-0 shadow-lg"
        >
          <Plus className="h-5 w-5" />
          <span>New Task</span>
        </Button>
      </div>

      {/* Navigation View Tabs */}
      <div className="flex border-b border-border/20 pb-0.5 justify-between items-center">
        <div className="flex gap-6">
          {(['board', 'list', 'calendar', 'insights'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className={cn(
                "pb-3.5 text-xs font-black uppercase tracking-widest relative transition-all cursor-pointer",
                viewMode === mode
                  ? "text-primary border-b-2 border-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {mode === 'board' ? 'Kanban Board' : mode === 'list' ? 'List View' : mode === 'calendar' ? 'Calendar View' : 'Insights'}
            </button>
          ))}
        </div>
      </div>

      {/* Filters */}
      {viewMode !== 'insights' && (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-border/20 pb-6">
          <div className="flex gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {(['all', 'today', 'upcoming', 'overdue', 'completed'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "px-4 py-2.5 rounded-xl text-xs font-bold capitalize border transition-all cursor-pointer",
                  activeTab === tab
                    ? "bg-primary/10 border-primary/20 text-primary"
                    : "bg-secondary/20 border-border/30 text-muted-foreground hover:bg-secondary/40 hover:text-foreground"
                )}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3.5">
            <div className="relative w-full max-w-xs">
              <Search className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tags, checklist..."
                className="pl-10 text-xs h-11 bg-secondary/20 border-border/40 focus:border-primary/20 rounded-xl"
              />
            </div>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="text-xs font-bold h-11 bg-secondary/20 border border-border/40 rounded-xl px-3.5 outline-none cursor-pointer focus:border-primary/20 dark:bg-zinc-900/50 text-muted-foreground"
            >
              <option value="all">Priorities</option>
              <option value="Critical">🚨 Critical</option>
              <option value="High">🔴 High</option>
              <option value="Medium">🟡 Medium</option>
              <option value="Low">🔵 Low</option>
              <option value="Optional">⚪ Optional</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="text-xs font-bold h-11 bg-secondary/20 border border-border/40 rounded-xl px-3.5 outline-none cursor-pointer focus:border-primary/20 dark:bg-zinc-900/50 text-muted-foreground"
            >
              <option value="all">Categories</option>
              <option value="Work">Work</option>
              <option value="Study">Study</option>
              <option value="Gym">Gym</option>
              <option value="Personal">Personal</option>
            </select>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      {loading ? (
        <div className="flex items-center justify-center py-20 text-xs text-muted-foreground animate-pulse">
          Loading tasks engine...
        </div>
      ) : filteredTasks.length === 0 && viewMode !== 'insights' && viewMode !== 'calendar' ? (
        <EmptyState
          icon={CheckCircle}
          title="Nothing scheduled"
          description="Your task board is clear. Let's plan your day's objectives."
          actionLabel="Add Task"
          onAction={() => {
            setEditingTask(null)
            setIsFormOpen(true)
          }}
        />
      ) : viewMode === 'board' ? (
        /* Kanban Columns */
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 items-start">
          {columns.map((col) => {
            const columnTasks = filteredTasks.filter((t) => t.status === col)
            return (
              <div
                key={col}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, col)}
                className="flex flex-col gap-4.5 p-4.5 rounded-2xl border border-border/20 bg-secondary/10 backdrop-blur-xs min-h-[520px]"
              >
                <div className="flex justify-between items-center px-1.5">
                  <span className="text-xs font-black uppercase tracking-wider text-muted-foreground">
                    {col}
                  </span>
                  <span className="text-[10px] font-bold bg-secondary/50 text-muted-foreground px-2 py-0.5 rounded-full">
                    {columnTasks.length}
                  </span>
                </div>

                <div className="flex-1 space-y-4 overflow-y-auto max-h-[550px] scrollbar-none py-1.5">
                  {columnTasks.length === 0 ? (
                    <div className="py-16 border border-dashed border-border/30 rounded-2xl flex items-center justify-center text-center text-xs text-muted-foreground/60 italic">
                      Drop here
                    </div>
                  ) : (
                    columnTasks.map((task) => {
                      const isBlocked = isTaskBlocked(task)
                      return (
                        <TaskCard
                          key={task.id}
                          task={task}
                          onToggleComplete={handleToggleComplete}
                          onEdit={handleEditClick}
                          onDelete={handleDeleteClick}
                          onFocus={setFocusTask}
                          isBlocked={isBlocked}
                        />
                      )
                    })
                  )}
                </div>
              </div>
            )
          })}
        </div>
      ) : viewMode === 'list' ? (
        /* List View */
        <div className="border border-border/30 rounded-2xl overflow-hidden bg-card/45 backdrop-blur-xs shadow-lg">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-border/30 bg-secondary/10 text-xs text-muted-foreground font-black uppercase tracking-wider">
                <th className="p-4 pl-5 w-12">Done</th>
                <th className="p-4">Task Title</th>
                <th className="p-4">Priority</th>
                <th className="p-4">Status</th>
                <th className="p-4">Due Date</th>
                <th className="p-4">Category</th>
                <th className="p-4">Duration</th>
                <th className="p-4">Progress</th>
                <th className="p-4 pr-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTasks.map((task) => {
                const isBlocked = isTaskBlocked(task)
                const subProg = getSubtaskProgress(task)
                return (
                  <tr key={task.id} className="border-b border-border/20 hover:bg-accent/15 transition-colors">
                    <td className="p-4 pl-5">
                      {isBlocked ? (
                        <span title="Blocked by dependencies">
                          <Lock className="h-5 w-5 text-rose-500/60" />
                        </span>
                      ) : (
                        <button
                          onClick={() => handleToggleComplete(task.id)}
                          className="text-muted-foreground hover:text-foreground cursor-pointer focus:outline-none"
                        >
                          {task.completed ? (
                            <CheckSquare className="h-5.5 w-5.5 text-emerald-500" />
                          ) : (
                            <Square className="h-5.5 w-5.5" />
                          )}
                        </button>
                      )}
                    </td>
                    <td className="p-4 font-bold text-foreground">
                      <div className="flex items-center gap-2">
                        {task.icon && <span className="text-base shrink-0">{task.icon}</span>}
                        <span className={task.completed ? 'line-through text-muted-foreground font-semibold' : ''}>{task.title}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={cn(
                        "text-[10px] font-extrabold px-2 py-0.5 rounded-full border",
                        task.priority === 'Critical' && 'bg-rose-500/10 text-rose-500 border-rose-500/20',
                        task.priority === 'High' && 'bg-orange-500/10 text-orange-500 border-orange-500/20',
                        task.priority === 'Medium' && 'bg-amber-500/10 text-amber-500 border-amber-500/20',
                        task.priority === 'Low' && 'bg-blue-500/10 text-blue-500 border-blue-500/20',
                        task.priority === 'Optional' && 'bg-zinc-500/10 text-muted-foreground border-zinc-500/20'
                      )}>
                        {task.priority}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className="text-xs font-bold text-muted-foreground">{task.status}</span>
                    </td>
                    <td className="p-4 font-mono text-xs">
                      {task.due_date ? new Date(task.due_date).toLocaleDateString() : '—'}
                    </td>
                    <td className="p-4">
                      <span className="text-xs bg-secondary/40 border border-border/30 px-2 py-0.5 rounded-lg text-muted-foreground font-bold">{task.category || 'None'}</span>
                    </td>
                    <td className="p-4 font-mono text-xs">
                      {task.estimated_minutes ? `${task.actual_minutes || 0}/${task.estimated_minutes}m` : '—'}
                    </td>
                    <td className="p-4">
                      {subProg !== null ? (
                        <div className="flex items-center gap-2.5">
                          <div className="h-2 w-14 bg-secondary rounded-full overflow-hidden border border-border/30">
                            <div className="h-full bg-emerald-500" style={{ width: `${subProg}%` }} />
                          </div>
                          <span className="text-[10px] font-black font-mono">{subProg}%</span>
                        </div>
                      ) : '—'}
                    </td>
                    <td className="p-4 pr-5 text-right space-x-3">
                      {!task.completed && !isBlocked && (
                        <button onClick={() => setFocusTask(task)} className="text-primary hover:text-primary-foreground p-1 cursor-pointer">
                          <Play className="h-4.5 w-4.5 fill-current inline" />
                        </button>
                      )}
                      <button onClick={() => handleEditClick(task)} className="text-muted-foreground hover:text-foreground cursor-pointer font-bold">Edit</button>
                      <button onClick={() => handleDeleteClick(task.id)} className="text-muted-foreground hover:text-destructive cursor-pointer font-bold">Delete</button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : viewMode === 'calendar' ? (
        /* Calendar view */
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-base font-black uppercase tracking-wider text-muted-foreground">
              {currentDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
            </h3>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() - 1)))}
                className="h-10 w-10 rounded-xl border-border/40 hover:bg-accent/40"
              >
                <ChevronLeft className="h-5 w-5" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() + 1)))}
                className="h-10 w-10 rounded-xl border-border/40 hover:bg-accent/40"
              >
                <ChevronRight className="h-5 w-5" />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-3 text-center text-xs font-bold uppercase tracking-wider text-muted-foreground">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <span key={d}>{d}</span>)}
          </div>

          <div className="grid grid-cols-7 gap-3 items-stretch">
            {getCalendarDays().map((day, idx) => {
              if (!day) return <div key={idx} className="h-24 bg-secondary/5 border border-transparent rounded-2xl opacity-40" />

              const dayTasks = tasks.filter(t => {
                if (!t.due_date) return false
                return t.due_date.substring(0, 10) === day.toLocaleDateString('sv-SE')
              })

              return (
                <div key={idx} className="h-24 p-2 rounded-2xl border border-border/30 bg-secondary/15 backdrop-blur-xs flex flex-col justify-between items-stretch">
                  <span className="text-xs font-black font-mono text-muted-foreground">{day.getDate()}</span>
                  <div className="space-y-1 overflow-y-auto scrollbar-none flex-1 mt-1.5">
                    {dayTasks.map(t => (
                      <div
                        key={t.id}
                        onClick={() => handleEditClick(t)}
                        className="text-[9px] font-bold text-white px-2 py-0.5 rounded-lg truncate cursor-pointer"
                        style={{ backgroundColor: t.color || '#3b82f6' }}
                      >
                        {t.title}
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      ) : (
        /* Insights Dashboard */
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="glass-card p-6 border border-border/20 bg-gradient-to-br from-primary/5 to-transparent rounded-2xl flex flex-col justify-between min-h-[140px] shadow-lg">
            <TrendingUp className="h-8 w-8 text-primary" />
            <div className="space-y-1">
              <h4 className="text-3xl font-black font-mono text-foreground leading-none">{insights.completedPercent}%</h4>
              <p className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Completion Rate</p>
            </div>
          </div>

          <div className="glass-card p-6 border border-border/20 bg-gradient-to-br from-rose-500/5 to-transparent rounded-2xl flex flex-col justify-between min-h-[140px] shadow-lg">
            <AlertTriangle className="h-8 w-8 text-rose-500" />
            <div className="space-y-1">
              <h4 className="text-3xl font-black font-mono text-foreground leading-none">{insights.overduePercent}%</h4>
              <p className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Overdue Rate</p>
            </div>
          </div>

          <div className="glass-card p-6 border border-border/20 bg-gradient-to-br from-emerald-500/5 to-transparent rounded-2xl flex flex-col justify-between min-h-[140px] shadow-lg">
            <CheckCircle className="h-8 w-8 text-emerald-500" />
            <div className="space-y-1">
              <h4 className="text-3xl font-black font-mono text-foreground leading-none">{insights.completedToday}</h4>
              <p className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Completed Today</p>
            </div>
          </div>

          <div className="glass-card p-6 border border-border/20 bg-gradient-to-br from-amber-500/5 to-transparent rounded-xl flex flex-col justify-between min-h-[140px] shadow-lg">
            <Clock className="h-8 w-8 text-amber-500" />
            <div className="space-y-1">
              <h4 className="text-3xl font-black font-mono text-foreground leading-none">{insights.avgFocusTime}m</h4>
              <p className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Avg Focus Session</p>
            </div>
          </div>
        </div>
      )}

      {/* Editor */}
      <TaskFormDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSubmit={handleCreateOrUpdateTask}
        initialData={editingTask}
        projects={projects}
        lifeAreas={lifeAreas}
        allTasks={tasks}
      />

      {/* Focus widget */}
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
