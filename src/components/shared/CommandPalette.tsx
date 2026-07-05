'use client'

import * as React from 'react'
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command'
import {
  Calendar,
  CreditCard,
  Settings,
  User,
  Plus,
  Activity,
  Award,
  BookOpen,
} from 'lucide-react'

interface CommandPaletteProps {
  open: boolean
  setOpen: (open: boolean) => void
}

export function CommandPalette({ open, setOpen }: CommandPaletteProps) {
  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen(!open)
      }
    }
    document.addEventListener('keydown', down)
    return () => document.removeEventListener('keydown', down)
  }, [open, setOpen])


  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Type a command or search..." />
      <CommandList className="max-h-[300px] overflow-y-auto">
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Quick Actions">
          <CommandItem className="cursor-pointer gap-2 p-2" onSelect={() => setOpen(false)}>
            <Plus className="h-4 w-4 text-muted-foreground" />
            <span>Create new task</span>
          </CommandItem>
          <CommandItem className="cursor-pointer gap-2 p-2" onSelect={() => setOpen(false)}>
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span>Schedule event</span>
          </CommandItem>
          <CommandItem className="cursor-pointer gap-2 p-2" onSelect={() => setOpen(false)}>
            <Award className="h-4 w-4 text-muted-foreground" />
            <span>Set a daily goal</span>
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Modules">
          <CommandItem className="cursor-pointer gap-2 p-2" onSelect={() => setOpen(false)}>
            <Activity className="h-4 w-4 text-muted-foreground" />
            <span>Go to Fitness & Health</span>
          </CommandItem>
          <CommandItem className="cursor-pointer gap-2 p-2" onSelect={() => setOpen(false)}>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
            <span>Go to Finance Hub</span>
          </CommandItem>
          <CommandItem className="cursor-pointer gap-2 p-2" onSelect={() => setOpen(false)}>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
            <span>Open Journal / Notes</span>
          </CommandItem>
          <CommandItem className="cursor-pointer gap-2 p-2" onSelect={() => setOpen(false)}>
            <Settings className="h-4 w-4 text-muted-foreground" />
            <span>System Settings</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  )
}
