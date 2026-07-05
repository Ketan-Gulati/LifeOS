'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Brain, Lock, Mail, AlertCircle, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { login, signInWithGoogle } from '@/services/auth-service'

const GoogleIcon = () => (
  <svg className="h-3.5 w-3.5" aria-hidden="true" focusable="false" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512">
    <path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"></path>
  </svg>
)

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [loading, setLoading] = React.useState(false)
  const [googleLoading, setGoogleLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true)
    setError(null)
    try {
      const { error: googleError } = await signInWithGoogle()
      if (googleError) {
        setError(googleError.message)
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to authenticate with Google.')
    } finally {
      setGoogleLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const { error: authError } = await login(email, password)
      if (authError) {
        setError(authError.message)
      } else {
        router.push('/')
        router.refresh()
      }
    } catch (err: any) {
      setError(err?.message || 'Something went wrong during login.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-6 bg-background ambient-gradient">
      <Card className="glass-card max-w-sm w-full shadow-2xl border-border/40 overflow-hidden">
        <CardHeader className="space-y-2 text-center pb-4">
          <div className="flex justify-center mb-1">
            <div className="p-2.5 bg-primary/10 rounded-2xl border border-primary/20">
              <Brain className="h-6 w-6 text-primary" />
            </div>
          </div>
          <CardTitle className="text-xl font-bold tracking-tight text-foreground">Welcome to LifeOS</CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            Sign in to access your personal control center.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-[10px] font-medium flex items-start gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <Button
            type="button"
            variant="outline"
            disabled={googleLoading || loading}
            onClick={handleGoogleSignIn}
            className="w-full h-9 rounded-xl text-xs font-semibold gap-2 border-border/40 hover:bg-accent/40 cursor-pointer justify-center transition-all duration-200 hover:-translate-y-0.5"
          >
            {googleLoading ? (
              <span className="h-4 w-4 border-2 border-primary border-t-transparent rounded-full animate-spin shrink-0" />
            ) : (
              <GoogleIcon />
            )}
            Continue with Google
          </Button>

          <div className="relative flex items-center justify-center">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border/15" />
            </div>
            <span className="relative bg-card px-2.5 text-[9px] uppercase font-bold text-muted-foreground tracking-wider z-10">
              Or continue with email
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-9 text-xs h-9 bg-secondary/20 border-border/40 focus:border-primary/30"
                  required
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Password</label>
                <Link href="/forgot-password" className="text-[10px] text-muted-foreground hover:text-primary hover:underline">
                  Forgot?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-9 text-xs h-9 bg-secondary/20 border-border/40 focus:border-primary/30"
                  required
                />
              </div>
            </div>
            <Button type="submit" disabled={loading} className="w-full h-9 rounded-xl text-xs font-semibold gap-1.5 mt-2 cursor-pointer justify-center">
              {loading ? 'Signing in...' : 'Sign In'}
              {!loading && <ArrowRight className="h-3.5 w-3.5" />}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col text-center border-t border-border/20 pt-4 bg-secondary/5">
          <p className="text-[10px] text-muted-foreground">
            Don't have an account?{' '}
            <Link href="/signup" className="text-primary font-semibold hover:underline">
              Sign up
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  )
}
