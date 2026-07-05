'use client'

import * as React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Landmark, ShieldAlert } from 'lucide-react'

export function FinanceSnapshot() {
  return (
    <Card className="glass-card h-full flex flex-col">
      <CardHeader className="pb-3 border-b border-border/20">
        <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground/85 flex items-center gap-1.5">
          <Landmark className="h-3.5 w-3.5" />
          Finance Snapshot
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-4 flex-1 flex flex-col items-center justify-center text-center p-6 min-h-[140px]">
        <ShieldAlert className="h-7 w-7 text-muted-foreground/50 mb-2" />
        <h4 className="text-xs font-bold text-foreground">Finance Integration Pending</h4>
        <p className="text-[10px] text-muted-foreground max-w-xs mt-1 leading-relaxed">
          No transaction accounts connected. Your monthly income, expense ledgers, and budget balances will sync here once the Finance module is deployed.
        </p>
      </CardContent>
    </Card>
  )
}
