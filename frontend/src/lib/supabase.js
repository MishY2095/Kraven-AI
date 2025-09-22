import { createClient } from '@supabase/supabase-js'

// Supabase project URL and anon key
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL || 'https://olpusbrxifngpvarhjgu.supabase.co'
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9scHVzYnJ4aWZuZ3B2YXJoamd1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg1NjQ3MjUsImV4cCI6MjA3NDE0MDcyNX0.AgapCYLQpcZWppUlqq8ye4RyAjuaOtb_PogV5xmE_c4'

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
})
