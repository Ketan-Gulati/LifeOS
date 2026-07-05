'use client'

import * as React from 'react'
import Link from 'next/link'
import { Brain, Mail, AlertCircle, ArrowRight, CheckCircle2, ChevronLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { resetPassword } from '@/services/auth-service'

export default function ForgotPasswordPage() {
  const [email, setEmail] = React.useState('')
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [success, setSuccess] = React.useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const { error: resetError } = await resetPassword(email)
      if (resetError) {
        setError(resetError.message)
      } else {
        setSuccess(true)
      }
    } catch (err: any) {
      setError(err?.message || 'Something went wrong while requesting reset link.')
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
          <CardTitle className="text-xl font-bold tracking-tight text-foreground">Reset Password</CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            We will send you a link to recover your account access.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {success ? (
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-center space-y-3 flex flex-col items-center">
              <CheckCircle2 className="h-8 w-8 text-emerald-500" />
              <h3 className="text-xs font-semibold text-foreground">Reset Link Sent</h3>
              <p className="text-[10px] text-muted-foreground leading-relaxed max-w-[200px]">
                Check your inbox at <span className="font-semibold">{email}</span>. Click the link inside to set a new password.
              </p>
              <Link href="/login" className="text-[10px] text-primary font-bold hover:underline block pt-2">
                Back to sign in
              </Link>
            </div>
          ) : (
            <>
              {error && (
                <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-[10px] font-medium flex items-start gap-2.5">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}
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
                <Button type="submit" disabled={loading} className="w-full h-9 rounded-xl text-xs font-semibold gap-1.5 mt-2 cursor-pointer justify-center">
                  {loading ? 'Sending Link...' : 'Send Reset Link'}
                  {!loading && <ArrowRight className="h-3.5 w-3.5" />}
                </Button>
              </form>
            </>
          )}
        </CardContent>
        {!success && (
          <CardFooter className="flex flex-col text-center border-t border-border/20 pt-4 bg-secondary/5">
            <Link href="/login" className="text-[10px] text-muted-foreground hover:text-foreground font-semibold flex items-center justify-center gap-1 w-full">
              <ChevronLeft className="h-3 w-3" />
              <span>Back to sign in</span>
            </Link>
          </CardFooter>
        )}
      </Card>
    </div>
  )
}
