import { createClient } from '@supabase/supabase-js'
import { getEnv } from './env'

/** Chiave lato server. Quella col vecchio nome si usa solo se è di questo progetto: il ruolo e il progetto sono scritti nel token. */
export function serverKey(url: string, secretKey?: string, serviceRoleKey?: string): string | null {
  if (secretKey) return secretKey
  try {
    const { ref, role } = JSON.parse(Buffer.from(serviceRoleKey!.split('.')[1], 'base64url').toString())
    return role === 'service_role' && new URL(url).hostname === `${ref}.supabase.co` ? serviceRoleKey! : null
  } catch {
    return null
  }
}

let supabaseClient: ReturnType<typeof createClient> | null = null

export function getSupabase() {
  if (!supabaseClient) {
    const env = getEnv()
    const key = serverKey(env.SUPABASE_URL, env.SUPABASE_SECRET_KEY, process.env.SUPABASE_SERVICE_ROLE_KEY)
    if (!key) {
      console.error('SUPABASE_SECRET_KEY mancante: il server usa la chiave pubblica (vedi supabase-rls.sql)')
    }
    // shortcut: la chiave pubblica resta solo finché non c'è quella segreta; con la RLS attiva non legge nulla
    supabaseClient = createClient(env.SUPABASE_URL, key ?? env.SUPABASE_ANON_KEY, {
      auth: { persistSession: false },
    })
  }
  return supabaseClient
}
