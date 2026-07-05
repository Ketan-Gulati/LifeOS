'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { User, Settings, LogOut, Key } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { logout } from '@/services/auth-service'

export function UserAvatar() {
  const router = useRouter()
  const [name, setName] = React.useState('User')
  const [email, setEmail] = React.useState('user@lifeos.ai')

  React.useEffect(() => {
    async function loadUserData() {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const fullName = user.user_metadata?.full_name
        const rawName = fullName || user.email?.split('@')[0] || 'User'
        
        // Capitalize first letter of each word
        const formattedName = rawName
          .split(' ')
          .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' ')
          
        setName(formattedName)
        setEmail(user.email || 'user@lifeos.ai')
      }
    }
    loadUserData()
  }, [])

  const handleLogout = async () => {
    await logout()
    router.push('/login')
    router.refresh()
  }

  const initials = name.slice(0, 2).toUpperCase()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="focus:outline-none">
        <Avatar className="h-9 w-9 border border-border/50 ring-offset-background transition-transform hover:scale-105 cursor-pointer">
          <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
            {initials}
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="glass-card min-w-[14rem] z-50">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-semibold leading-none">{name}</p>
              <p className="text-xs leading-none text-muted-foreground">{email}</p>
            </div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="cursor-pointer gap-2 focus:bg-accent/50" onClick={() => router.push('/settings')}>
          <User className="h-4 w-4 text-muted-foreground" />
          <span>Profile Settings</span>
        </DropdownMenuItem>
        <DropdownMenuItem className="cursor-pointer gap-2 focus:bg-accent/50" onClick={() => router.push('/settings')}>
          <Settings className="h-4 w-4 text-muted-foreground" />
          <span>Workspace Preferences</span>
        </DropdownMenuItem>
        <DropdownMenuItem className="cursor-pointer gap-2 focus:bg-accent/50" onClick={() => router.push('/settings')}>
          <Key className="h-4 w-4 text-muted-foreground" />
          <span>Security & Keys</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="cursor-pointer gap-2 focus:bg-destructive/10 text-destructive focus:text-destructive" onClick={handleLogout}>
          <LogOut className="h-4 w-4" />
          <span>Log out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
