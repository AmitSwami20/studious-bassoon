import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { getCredentials, validateCredentials } from './credentials'

let cachedClient: SupabaseClient | null = null
let cachedSignature = ''

export function getSupabaseClient(): SupabaseClient {
  const creds = getCredentials()
  if (!creds) {
    throw new Error('Supabase credentials are not configured.')
  }

  const signature = `${creds.url}::${creds.anonKey}`
  if (cachedClient && cachedSignature === signature) {
    return cachedClient
  }

  cachedClient = createClient(creds.url, creds.anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
    },
  })
  cachedSignature = signature
  return cachedClient
}

export function resetSupabaseClient(): void {
  cachedClient = null
  cachedSignature = ''
}

export async function testSupabaseConnection(
  url: string,
  anonKey: string,
): Promise<{ ok: boolean; error?: string }> {
  const validation = validateCredentials(url, anonKey)
  if (!validation.valid) {
    return { ok: false, error: validation.error }
  }

  try {
    const client = createClient(url.trim().replace(/\/+$/, ''), anonKey.trim(), {
      auth: { persistSession: false, autoRefreshToken: false },
    })

    const { error: authError } = await client.auth.getSession()
    if (authError) {
      return { ok: false, error: authError.message }
    }

    const { error: restError } = await client
      .from('categories')
      .select('id', { count: 'exact', head: true })

    // If RLS blocks anonymous reads, Supabase returns 401/403 or PGRST301, which still proves the URL+key reached Postgres.
    if (restError && restError.message.toLowerCase().includes('fetch')) {
      return { ok: false, error: 'Could not reach Supabase URL. Check the project URL and network.' }
    }

    if (restError && restError.message.toLowerCase().includes('invalid api key')) {
      return { ok: false, error: 'Invalid Supabase API key.' }
    }

    return { ok: true }
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to connect to Supabase.',
    }
  }
}
