'use client'

import * as React from 'react'
import { TrendingUp, Sparkles } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'

interface WelcomeHeaderProps {
  profile: any
  email: string | undefined
  productivityScore: string
  userMetadataName?: string
}

export function WelcomeHeader({ profile, email, productivityScore, userMetadataName }: WelcomeHeaderProps) {
  const [greeting, setGreeting] = React.useState('Hello')
  const [quote] = React.useState({
    text: "Your life doesn't get better by chance, it gets better by change.",
    author: "Jim Rohn",
  })

  React.useEffect(() => {
    const hrs = new Date().getHours()
    if (hrs < 12) setGreeting('Good morning')
    else if (hrs < 18) setGreeting('Good afternoon')
    else setGreeting('Good evening')
  }, [])

  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })

  // Derive display name, prioritizing full_name, display_name, username, userMetadataName, and email parts
  const rawDisplayName = profile?.full_name || profile?.display_name || profile?.username || userMetadataName || (email ? email.split('@')[0] : 'User')
  
  // Capitalize first letter of each word
  const displayName = React.useMemo(() => {
    return rawDisplayName
      .split(' ')
      .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')
  }, [rawDisplayName])

  const initials = displayName.slice(0, 2).toUpperCase()

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full items-stretch mb-2">
      {/* Greeting & Quote Card */}
      <Card className="lg:col-span-2 glass-card relative overflow-hidden flex flex-col justify-between p-6 bg-gradient-to-br from-primary/5 via-transparent to-transparent">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-foreground via-foreground/90 to-muted-foreground bg-clip-text text-transparent sm:text-4xl">
              {greeting}, {displayName}
            </h1>
            <p className="text-sm text-muted-foreground font-semibold uppercase tracking-wider">{formattedDate}</p>
          </div>
          {/* Generic initials avatar */}
          <Avatar className="h-12 w-12 border border-border/40 shadow-xs shrink-0">
            <AvatarFallback className="bg-primary/10 text-primary text-sm font-bold">
              {initials}
            </AvatarFallback>
          </Avatar>
        </div>

        <div className="mt-6 flex items-start gap-3 border-t border-border/10 pt-4 max-w-xl">
          <Sparkles className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-xs text-foreground font-medium italic leading-relaxed">
              "{quote.text}"
            </p>
            <p className="text-[10px] text-muted-foreground">— {quote.author}</p>
          </div>
        </div>
      </Card>

      {/* Productivity Score Widget */}
      <Card className="glass-card flex flex-col justify-between p-5 text-left bg-gradient-to-br from-emerald-500/5 to-transparent">
        <div className="flex justify-between items-start">
          <TrendingUp className="h-7 w-7 text-emerald-500" />
          <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">Productivity</span>
        </div>
        <div className="space-y-1">
          <h3 className="text-2xl font-bold font-mono text-foreground leading-none">{productivityScore}</h3>
          <p className="text-[10px] font-medium text-emerald-500 font-semibold">
            {productivityScore === "Let's get started." ? "Plan your day's tasks" : "Daily Actions Completed"}
          </p>
        </div>
      </Card>
    </div>
  )
}
