import { supabase } from '@/lib/supabase'

export async function login(email: string, password: string) {
  return await supabase.auth.signInWithPassword({
    email,
    password,
  })
}

export async function signUp(email: string, password: string, fullName: string) {
  const origin = typeof window !== 'undefined' ? window.location.origin : ''
  return await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
      },
      emailRedirectTo: `${origin}/auth/callback`,
    },
  })
}

export async function resetPassword(email: string) {
  const origin = typeof window !== 'undefined' ? window.location.origin : ''
  return await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?next=/settings`,
  })
}

export async function logout() {
  return await supabase.auth.signOut()
}

export async function signInWithGoogle() {
  const origin = typeof window !== 'undefined' ? window.location.origin : ''
  return await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${origin}/auth/callback`,
    },
  })
}
