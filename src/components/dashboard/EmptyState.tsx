import * as React from 'react'
import { LucideIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center p-6 border border-dashed border-border/60 rounded-xl bg-accent/5 backdrop-blur-xs min-h-[140px] transition-all w-full">
      <div className="p-2.5 bg-secondary/60 rounded-full mb-2.5 text-muted-foreground/80 border border-border/40">
        <Icon className="h-4.5 w-4.5" />
      </div>
      <h3 className="text-xs font-semibold text-foreground mb-1">{title}</h3>
      <p className="text-[10px] text-muted-foreground leading-relaxed max-w-[200px] mb-2.5">{description}</p>
      {actionLabel && onAction && (
        <Button variant="outline" size="sm" onClick={onAction} className="h-7 text-[10px] px-2.5 rounded-lg border-border/50 hover:bg-accent/40">
          {actionLabel}
        </Button>
      )}
    </div>
  )
}
