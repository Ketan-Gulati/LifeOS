import { Card, CardContent, CardHeader } from '@/components/ui/card'

export default function DashboardLoading() {
  return (
    <div className="space-y-6 w-full animate-pulse">
      {/* Welcome Header Skeleton */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-2 border-b border-border/20 pb-4 mb-4">
        <div className="space-y-2">
          <div className="h-7 w-48 bg-secondary rounded-lg" />
          <div className="h-3 w-32 bg-secondary rounded-lg" />
        </div>
        <div className="h-14 w-80 bg-secondary rounded-xl" />
      </div>

      {/* AI Brief Skeleton */}
      <Card className="glass-card">
        <CardHeader className="h-10 bg-secondary/50 rounded-t-xl" />
        <CardContent className="pt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="h-24 bg-secondary/30 rounded-xl" />
          <div className="h-24 bg-secondary/30 rounded-xl" />
          <div className="h-24 bg-secondary/30 rounded-xl" />
        </CardContent>
      </Card>

      {/* Quick Actions Skeleton */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-20 bg-secondary/40 rounded-xl" />
        ))}
      </div>

      {/* Core Grid Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="glass-card h-[250px] bg-secondary/20" />
        ))}
      </div>
    </div>
  )
}
