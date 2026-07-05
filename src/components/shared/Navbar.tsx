'use client'

import * as React from 'react'
import { SearchBar } from './SearchBar'
import { NotificationCenter } from './NotificationCenter'
import { ThemeToggle } from './ThemeToggle'
import { UserAvatar } from './UserAvatar'
import { CommandPalette } from './CommandPalette'
import { Brain, Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface NavbarProps {
  onMenuClick?: () => void
}

export function Navbar({ onMenuClick }: NavbarProps) {
  const [commandPaletteOpen, setCommandPaletteOpen] = React.useState(false)

  return (
    <>
      <header className="h-14 border-b border-border/40 bg-card/10 backdrop-blur-md sticky top-0 z-40 flex items-center justify-between px-4 md:px-6 w-full">
        {/* Left Section: Mobile Menu Trigger & Brand logo */}
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden h-9 w-9 rounded-md hover:bg-accent/40 text-muted-foreground hover:text-foreground"
            onClick={onMenuClick}
          >
            <Menu className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-2 md:hidden">
            <Brain className="h-5 w-5 text-primary" />
            <span className="text-sm font-bold leading-none tracking-tight">LifeOS</span>
          </div>
          <h1 className="hidden md:block text-xs font-semibold text-muted-foreground/80">
            Control Center / <span className="text-foreground font-bold">Dashboard</span>
          </h1>
        </div>

        {/* Right Section: Search, Theme, Notifications, User Avatar */}
        <div className="flex items-center gap-2 md:gap-4 justify-end">
          <div className="w-full max-w-[140px] sm:max-w-xs">
            <SearchBar onClick={() => setCommandPaletteOpen(true)} />
          </div>
          <div className="flex items-center gap-1 border-l border-border/30 pl-2 sm:pl-4">
            <ThemeToggle />
            <NotificationCenter />
            <UserAvatar />
          </div>
        </div>
      </header>

      {/* Global Command Palette */}
      <CommandPalette open={commandPaletteOpen} setOpen={setCommandPaletteOpen} />
    </>
  )
}
