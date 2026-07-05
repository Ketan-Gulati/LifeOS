'use client'

import * as React from 'react'
import { Search } from 'lucide-react'

interface SearchBarProps {
  onClick: () => void
}

export function SearchBar({ onClick }: SearchBarProps) {
  return (
    <button
      onClick={onClick}
      className="flex items-center justify-between w-full max-w-sm px-3 py-1.5 text-xs text-muted-foreground bg-secondary/50 border border-border/40 rounded-lg hover:bg-secondary hover:text-foreground transition-all duration-200 focus:outline-none focus:ring-1 focus:ring-primary/20"
    >
      <div className="flex items-center gap-2">
        <Search className="h-3.5 w-3.5" />
        <span>Search LifeOS...</span>
      </div>
      <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-0.5 rounded border bg-background px-1.5 font-mono text-[9px] font-medium text-muted-foreground opacity-100">
        <span className="text-[10px]">Ctrl</span>K
      </kbd>
    </button>
  )
}
