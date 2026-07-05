'use client'

import * as React from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { FileQuestion, Home } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-6 text-center bg-background ambient-gradient">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="glass-card max-w-md w-full p-8 space-y-6 flex flex-col items-center shadow-xl"
      >
        <div className="p-4 bg-primary/10 rounded-full border border-primary/20 text-primary">
          <FileQuestion className="h-10 w-10 text-primary" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold tracking-tight text-foreground">Page Not Found</h2>
          <p className="text-xs text-muted-foreground leading-relaxed">
            The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
          </p>
        </div>

        <Link
          href="/"
          className={buttonVariants({
            variant: 'default',
            className: 'gap-2 text-xs h-9 px-5 rounded-xl cursor-pointer w-full sm:w-auto',
          })}
        >
          <Home className="h-3.5 w-3.5" />
          <span>Go to Dashboard</span>
        </Link>
      </motion.div>
    </div>
  )
}
