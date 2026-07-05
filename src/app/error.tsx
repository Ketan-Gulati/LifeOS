'use client'

import * as React from 'react'
import { AlertOctagon, RotateCcw, Home } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import Link from 'next/link'

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  React.useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-6 text-center bg-background ambient-gradient">
      <div className="glass-card max-w-md w-full p-8 space-y-6 flex flex-col items-center shadow-xl">
        <div className="p-4 bg-rose-500/10 rounded-full border border-rose-500/20 text-rose-500">
          <AlertOctagon className="h-10 w-10 animate-bounce" />
        </div>
        <div className="space-y-2">
          <h2 className="text-lg font-bold tracking-tight text-foreground">Something went wrong</h2>
          <p className="text-xs text-muted-foreground leading-relaxed">
            An unexpected error occurred while processing your request. Our assistant is looking into it.
          </p>
        </div>

        {error.message && (
          <div className="w-full p-3 rounded-lg bg-secondary/50 border border-border/40 text-left font-mono text-[9px] text-muted-foreground overflow-x-auto max-h-24 whitespace-pre-wrap select-all">
            {error.message}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 w-full justify-center">
          <Button onClick={reset} className="gap-2 text-xs h-9 px-4 rounded-xl cursor-pointer">
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Try Again</span>
          </Button>
          <Link
            href="/"
            className={buttonVariants({
              variant: 'outline',
              className: 'gap-2 text-xs h-9 px-4 rounded-xl border-border/50 cursor-pointer',
            })}
          >
            <Home className="h-3.5 w-3.5" />
            <span>Back Home</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
