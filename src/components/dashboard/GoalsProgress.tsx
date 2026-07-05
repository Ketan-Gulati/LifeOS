'use client'

import * as React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Target, Trophy } from 'lucide-react'
import { EmptyState } from './EmptyState'

interface GoalsProgressProps {
  goals: any[]
}

export function GoalsProgress({ goals }: GoalsProgressProps) {
  return (
    <Card className="glass-card h-full flex flex-col">
      <CardHeader className="pb-3 border-b border-border/20 flex flex-row items-center justify-between space-y-0">
        <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground/85 flex items-center gap-1.5">
          <Target className="h-3.5 w-3.5" />
          Active Goals
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-4 flex-1 overflow-y-auto max-h-[300px] scrollbar-none">
        {goals.length === 0 ? (
          <EmptyState
            icon={Trophy}
            title="No active goals"
            description="You don't have any active goals configured for this period."
          />
        ) : (
          <div className="space-y-4">
            {goals.map((goal) => {
              const current = parseFloat(goal.current_value) || 0
              const target = parseFloat(goal.target_value) || 1
              const percentage = Math.min(100, Math.round((current / target) * 100))
              return (
                <div key={goal.id} className="space-y-1.5">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="font-semibold text-foreground truncate max-w-[140px] sm:max-w-xs">
                      {goal.name}
                    </span>
                    <span className="text-muted-foreground shrink-0 font-mono">
                      {current}/{target} {goal.unit || ''} ({percentage}%)
                    </span>
                  </div>
                  {/* Progress track */}
                  <div className="h-2 w-full bg-secondary/80 rounded-full overflow-hidden border border-border/30">
                    <div
                      className="h-full bg-primary rounded-full transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
