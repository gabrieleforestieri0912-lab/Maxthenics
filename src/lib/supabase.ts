import { createClient } from '@supabase/supabase-js'
import { getEnv } from './env'

let supabaseClient: ReturnType<typeof createClient> | null = null

export function getSupabase() {
  if (!supabaseClient) {
    const env = getEnv()
    if (!env.SUPABASE_SECRET_KEY) {
      console.error('SUPABASE_SECRET_KEY mancante: il server usa la chiave pubblica (vedi supabase-rls.sql)')
    }
    // shortcut: la chiave pubblica resta solo finché non c'è quella segreta; con la RLS attiva non legge nulla
    supabaseClient = createClient(env.SUPABASE_URL, env.SUPABASE_SECRET_KEY || env.SUPABASE_ANON_KEY, {
      auth: { persistSession: false },
    })
  }
  return supabaseClient
}
