import { createClient, SupabaseClient } from '@supabase/supabase-js'

let supabaseInstance: SupabaseClient | null = null

function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  return { url, key }
}

export function isSupabaseConfigured(): boolean {
  const { url, key } = getSupabaseConfig()
  return !!(url && key && 
    url !== 'your_supabase_project_url' &&
    key !== 'your_supabase_anon_key' &&
    url.startsWith('http'))
}

export function getSupabase() {
  if (supabaseInstance) return supabaseInstance
  
  const { url, key } = getSupabaseConfig()
  if (!url || !key || !url.startsWith('http')) {
    return null
  }
  
  supabaseInstance = createClient(url, key)
  return supabaseInstance
}
