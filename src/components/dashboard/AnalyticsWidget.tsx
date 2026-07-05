'use client'

import * as React from 'react'
import { Card, CardDescription, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { BarChart3 } from 'lucide-react'

interface AnalyticsWidgetProps {
  tasks: any[]
}

const chartConfig = {
  completed: {
    label: 'Completed Tasks',
    color: 'oklch(0.65 0.15 240)',
  },
  planned: {
    label: 'Planned Tasks',
    color: 'oklch(0.85 0.06 30)',
  },
}

export function AnalyticsWidget({ tasks }: AnalyticsWidgetProps) {
  // Generate chart data based on active tasks for the last 7 days
  const chartData = React.useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    const result = []

    for (let i = 6; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const dayName = days[d.getDay()]

      const startOfDay = new Date(d)
      startOfDay.setHours(0, 0, 0, 0)
      const endOfDay = new Date(d)
      endOfDay.setHours(23, 59, 59, 999)

      const dayTasks = tasks.filter(t => {
        if (!t.due_date) return false
        const due = new Date(t.due_date)
        return due >= startOfDay && due <= endOfDay
      })

      const planned = dayTasks.length
      const completed = dayTasks.filter(t => t.completed).length

      result.push({ day: dayName, completed, planned })
    }

    return result
  }, [tasks])

  const hasTasksWithDates = tasks.some(t => t.due_date)

  return (
    <Card className="glass-card h-full flex flex-col">
      <CardHeader className="pb-3 border-b border-border/20 flex flex-row items-center justify-between space-y-0">
        <div className="space-y-0.5">
          <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground/85 flex items-center gap-1.5">
            <BarChart3 className="h-3.5 w-3.5" />
            Weekly Productivity
          </CardTitle>
          <CardDescription className="text-[9px] text-muted-foreground">Task performance over past 7 days</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="pt-4 flex-1">
        {!hasTasksWithDates ? (
          <div className="flex flex-col items-center justify-center text-center p-6 min-h-[160px] text-muted-foreground text-xs italic">
            No productivity data available yet. Create tasks with due dates to populate charts.
          </div>
        ) : (
          <ChartContainer config={chartConfig} className="w-full aspect-[2/1] min-h-[160px]">
            <BarChart data={chartData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="day"
                tickLine={false}
                axisLine={false}
                tickMargin={6}
                className="text-[9px] font-medium"
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tickMargin={6}
                className="text-[9px] font-medium"
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar
                dataKey="completed"
                fill={chartConfig.completed.color}
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="planned"
                fill={chartConfig.planned.color}
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  )
}
