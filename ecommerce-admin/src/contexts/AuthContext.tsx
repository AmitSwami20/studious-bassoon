import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { getCredentials } from '../lib/credentials'
import { getSupabaseClient, resetSupabaseClient } from '../lib/supabase'

interface AuthContextValue {
  hasCredentials: boolean
  session: Session | null
  user: User | null
  isAdmin: boolean
  loading: boolean
  authError: string | null
  signIn: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>
  signOut: () => Promise<void>
  refreshConnection: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

async function checkAdminAccess(userId: string): Promise<boolean> {
  try {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', userId)
      .maybeSingle()

    if (error) {
      return false
    }
    return Boolean(data?.user_id)
  } catch {
    return false
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [hasCredentials, setHasCredentials] = useState<boolean>(() => Boolean(getCredentials()))
  const [session, setSession] = useState<Session | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)
  const [authError, setAuthError] = useState<string | null>(null)

  const syncSession = useCallback(async () => {
    const creds = getCredentials()
    setHasCredentials(Boolean(creds))

    if (!creds) {
      setSession(null)
      setIsAdmin(false)
      setLoading(false)
      return
    }

    setLoading(true)
    setAuthError(null)
    try {
      const supabase = getSupabaseClient()
      const { data, error } = await supabase.auth.getSession()
      if (error) {
        setSession(null)
        setIsAdmin(false)
        setAuthError(error.message)
        return
      }

      const activeSession = data.session
      setSession(activeSession)

      if (activeSession?.user) {
        const adminOk = await checkAdminAccess(activeSession.user.id)
        setIsAdmin(adminOk)
        if (!adminOk) {
          setAuthError('Your account is signed in, but not listed in admin_users.')
        }
      } else {
        setIsAdmin(false)
      }
    } catch (err) {
      setSession(null)
      setIsAdmin(false)
      setAuthError(err instanceof Error ? err.message : 'Failed to initialize auth.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void syncSession()

    const creds = getCredentials()
    if (!creds) return

    const supabase = getSupabaseClient()
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      if (nextSession?.user) {
        void checkAdminAccess(nextSession.user.id).then((adminOk) => {
          setIsAdmin(adminOk)
          if (!adminOk) {
            setAuthError('Your account is not listed in admin_users.')
          } else {
            setAuthError(null)
          }
        })
      } else {
        setIsAdmin(false)
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [syncSession, hasCredentials])

  const signIn = useCallback(async (email: string, password: string) => {
    setAuthError(null)
    try {
      const supabase = getSupabaseClient()
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })

      if (error) {
        return { ok: false, error: error.message }
      }

      if (!data.user) {
        return { ok: false, error: 'Authentication failed.' }
      }

      const adminOk = await checkAdminAccess(data.user.id)
      if (!adminOk) {
        await supabase.auth.signOut()
        const msg = 'Access denied: this user is not registered in the admin_users table.'
        setAuthError(msg)
        return { ok: false, error: msg }
      }

      setSession(data.session)
      setIsAdmin(true)
      return { ok: true }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Login failed.'
      return { ok: false, error: msg }
    }
  }, [])

  const signOut = useCallback(async () => {
    try {
      if (getCredentials()) {
        const supabase = getSupabaseClient()
        await supabase.auth.signOut()
      }
    } finally {
      setSession(null)
      setIsAdmin(false)
      setAuthError(null)
    }
  }, [])

  const refreshConnection = useCallback(() => {
    resetSupabaseClient()
    void syncSession()
  }, [syncSession])

  return (
    <AuthContext.Provider
      value={{
        hasCredentials,
        session,
        user: session?.user ?? null,
        isAdmin,
        loading,
        authError,
        signIn,
        signOut,
        refreshConnection,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return ctx
}
