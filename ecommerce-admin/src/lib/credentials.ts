export interface SupabaseCredentials {
  url: string
  anonKey: string
  storageBucket: string
}

const STORAGE_KEYS = {
  url: 'sb_admin_url',
  anonKey: 'sb_admin_anon_key',
  storageBucket: 'sb_admin_bucket',
} as const

export const DEFAULT_STORAGE_BUCKET = 'product-images'

function safeLocalStorageGet(key: string): string {
  try {
    return window.localStorage.getItem(key)?.trim() ?? ''
  } catch {
    return ''
  }
}

export function getCredentials(): SupabaseCredentials | null {
  const localUrl = safeLocalStorageGet(STORAGE_KEYS.url)
  const localKey = safeLocalStorageGet(STORAGE_KEYS.anonKey)
  const localBucket = safeLocalStorageGet(STORAGE_KEYS.storageBucket)

  const envUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? ''
  const envKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? ''
  const envBucket =
    (import.meta.env.VITE_SUPABASE_STORAGE_BUCKET as string | undefined)?.trim() ?? ''

  const url = localUrl || envUrl
  const anonKey = localKey || envKey
  const storageBucket = localBucket || envBucket || DEFAULT_STORAGE_BUCKET

  if (!url || !anonKey) {
    return null
  }

  return { url, anonKey, storageBucket }
}

export function hasLocalCredentials(): boolean {
  return Boolean(safeLocalStorageGet(STORAGE_KEYS.url) && safeLocalStorageGet(STORAGE_KEYS.anonKey))
}

export function isServiceRoleJwt(key: string): boolean {
  const parts = key.split('.')
  if (parts.length !== 3) return false
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const json = atob(base64)
    const payload = JSON.parse(json) as { role?: string }
    return payload.role === 'service_role'
  } catch {
    return false
  }
}

export function validateCredentials(
  url: string,
  anonKey: string,
): { valid: boolean; error?: string } {
  const trimmedUrl = url.trim()
  const trimmedKey = anonKey.trim()

  if (!trimmedUrl) {
    return { valid: false, error: 'Supabase Project URL is required.' }
  }

  try {
    const parsed = new URL(trimmedUrl)
    if (parsed.protocol !== 'https:' && parsed.hostname !== 'localhost' && parsed.hostname !== '127.0.0.1') {
      return { valid: false, error: 'Supabase URL must use https://.' }
    }
  } catch {
    return { valid: false, error: 'Please enter a valid Supabase Project URL.' }
  }

  if (!trimmedKey || trimmedKey.length < 20) {
    return { valid: false, error: 'Please enter a valid Supabase Anon / Publishable key.' }
  }

  if (isServiceRoleJwt(trimmedKey)) {
    return {
      valid: false,
      error:
        'Security block: Do not use a service_role key in the browser. Use your public Anon / Publishable key instead.',
    }
  }

  return { valid: true }
}

export function saveCredentials(creds: SupabaseCredentials): void {
  window.localStorage.setItem(STORAGE_KEYS.url, creds.url.trim().replace(/\/+$/, ''))
  window.localStorage.setItem(STORAGE_KEYS.anonKey, creds.anonKey.trim())
  window.localStorage.setItem(
    STORAGE_KEYS.storageBucket,
    creds.storageBucket.trim() || DEFAULT_STORAGE_BUCKET,
  )
}

export function clearCredentials(): void {
  window.localStorage.removeItem(STORAGE_KEYS.url)
  window.localStorage.removeItem(STORAGE_KEYS.anonKey)
  window.localStorage.removeItem(STORAGE_KEYS.storageBucket)
}

export function maskKey(key: string): string {
  if (key.length <= 14) return '••••••••'
  return `${key.slice(0, 8)}••••••••${key.slice(-6)}`
}
