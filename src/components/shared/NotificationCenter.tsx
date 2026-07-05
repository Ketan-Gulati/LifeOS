'use client'

import * as React from 'react'
import { Bell, Info, ShieldAlert, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { supabase } from '@/lib/supabase'

export function NotificationCenter() {
  const [notifications, setNotifications] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    async function loadNotifications() {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        const list: any[] = []

        // 1. Fetch due tasks due today
        const { data: tasks } = await supabase
          .from('tasks')
          .select('*')
          .eq('user_id', user.id)
          .eq('completed', false)
          .is('deleted_at', null)
          
        if (tasks) {
          const todayStr = new Date().toLocaleDateString('sv-SE')
          tasks.forEach((t) => {
            if (t.due_date && t.due_date.substring(0, 10) === todayStr) {
              list.push({
                id: `task-${t.id}`,
                title: 'Task due today',
                description: `"${t.title}" is due today.`,
                time: t.due_time ? `At ${t.due_time.substring(0, 5)}` : 'Today',
                type: 'warning',
                read: false,
              })
            }
          })
        }

        // 2. Fetch habits with active streaks >= 5 days
        const { data: habits } = await supabase
          .from('habits')
          .select('*')
          .eq('user_id', user.id)
          .is('deleted_at', null)

        if (habits) {
          habits.forEach((h) => {
            if (h.streak_current >= 5) {
              list.push({
                id: `habit-${h.id}`,
                title: 'Habit streak milestone',
                description: `"${h.title || h.name}" streak reached ${h.streak_current} days!`,
                time: 'Milestone reached',
                type: 'success',
                read: false,
              })
            }
          })
        }

        setNotifications(list)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    loadNotifications()
  }, [])

  const unreadCount = notifications.filter((n) => !n.read).length

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }

  const getIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="h-4 w-4 text-emerald-500" />
      case 'warning':
        return <ShieldAlert className="h-4 w-4 text-amber-500" />
      default:
        return <Info className="h-4 w-4 text-blue-500" />
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="relative h-9 w-9 rounded-md transition-colors duration-200 hover:bg-accent/40 flex items-center justify-center cursor-pointer focus:outline-none border-0 bg-transparent">
        <Bell className="h-[1.2rem] w-[1.2rem] text-muted-foreground hover:text-foreground" />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
          </span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="glass-card w-80 z-50 p-2">
        <div className="flex items-center justify-between px-2 py-1.5">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Notifications</span>
          {unreadCount > 0 && (
            <button
              onClick={markAllRead}
              className="text-xs text-primary hover:underline font-medium focus:outline-none cursor-pointer"
            >
              Mark all read
            </button>
          )}
        </div>
        <DropdownMenuSeparator className="my-1" />
        <div className="max-h-72 overflow-y-auto space-y-1">
          {notifications.length === 0 ? (
            <div className="py-8 text-center text-xs text-muted-foreground flex flex-col items-center justify-center gap-2">
              <Bell className="h-8 w-8 text-muted-foreground/35 animate-bounce" />
              <span>No new notifications.</span>
            </div>
          ) : (
            notifications.map((n) => (
              <DropdownMenuItem
                key={n.id}
                className={cn(
                  "flex items-start gap-2.5 p-2 rounded-lg cursor-pointer focus:bg-accent/40",
                  !n.read ? "bg-accent/15" : ""
                )}
              >
                <div className="mt-0.5 shrink-0">{getIcon(n.type)}</div>
                <div className="space-y-0.5 min-w-0">
                  <p className="text-xs font-bold text-foreground leading-snug">{n.title}</p>
                  <p className="text-[10px] text-muted-foreground leading-normal break-words">{n.description}</p>
                  <span className="text-[8px] text-muted-foreground block font-mono mt-0.5">{n.time}</span>
                </div>
              </DropdownMenuItem>
            ))
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function cn(...classes: any[]) {
  return classes.filter(Boolean).join(' ')
}
