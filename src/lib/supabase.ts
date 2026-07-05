import { createBrowserClient } from '@supabase/ssr'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder-project.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-anon-key'

console.log('LifeOS Supabase Init URL:', supabaseUrl)

export const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey)
