import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCircle2, Database, ShieldCheck, AlertTriangle } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import {
  DEFAULT_STORAGE_BUCKET,
  getCredentials,
  saveCredentials,
  validateCredentials,
} from '../lib/credentials'
import { resetSupabaseClient, testSupabaseConnection } from '../lib/supabase'

export function SetupPage() {
  const existing = getCredentials()
  const [url, setUrl] = useState(existing?.url ?? '')
  const [anonKey, setAnonKey] = useState(existing?.anonKey ?? '')
  const [storageBucket, setStorageBucket] = useState(
    existing?.storageBucket ?? DEFAULT_STORAGE_BUCKET,
  )
  const [testing, setTesting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [testOk, setTestOk] = useState(false)

  const navigate = useNavigate()
  const { refreshConnection } = useAuth()

  async function handleTest() {
    setError(null)
    setTestOk(false)
    setTesting(true)
    const res = await testSupabaseConnection(url, anonKey)
    setTesting(false)
    if (!res.ok) {
      setError(res.error ?? 'Connection failed.')
      return
    }
    setTestOk(true)
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)

    const validation = validateCredentials(url, anonKey)
    if (!validation.valid) {
      setError(validation.error ?? 'Invalid credentials.')
      return
    }

    setTesting(true)
    const res = await testSupabaseConnection(url, anonKey)
    setTesting(false)
    if (!res.ok) {
      setError(res.error ?? 'Could not connect to Supabase.')
      return
    }

    saveCredentials({ url, anonKey, storageBucket })
    resetSupabaseClient()
    refreshConnection()
    navigate('/', { replace: true })
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <Database className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Connect Supabase Backend</h1>
            <p className="text-sm text-slate-500">
              Credentials are saved locally in your browser only.
            </p>
          </div>
        </div>

        <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
          <div className="flex items-start gap-2">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <p>
              Use your public <strong>Supabase Project URL</strong> and{' '}
              <strong>Anon / Publishable Key</strong>. Never paste a{' '}
              <code className="font-mono">service_role</code> key or Postgres{' '}
              <code className="font-mono">DATABASE_URL</code>.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Supabase Project URL
            </label>
            <input
              type="url"
              required
              placeholder="https://your-project-ref.supabase.co"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value)
                setTestOk(false)
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Supabase Anon / Publishable Key
            </label>
            <textarea
              required
              rows={3}
              placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6..."
              value={anonKey}
              onChange={(e) => {
                setAnonKey(e.target.value)
                setTestOk(false)
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-xs focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Storage Bucket Name
            </label>
            <input
              type="text"
              value={storageBucket}
              onChange={(e) => setStorageBucket(e.target.value)}
              placeholder="product-images"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {testOk && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Connection verified! Click Save & Continue to log in.</span>
            </div>
          )}

          <div className="flex flex-col gap-2.5 pt-2 sm:flex-row">
            <button
              type="button"
              disabled={testing}
              onClick={() => void handleTest()}
              className="min-h-[44px] flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >
              {testing ? 'Testing...' : 'Test Connection'}
            </button>
            <button
              type="submit"
              disabled={testing}
              className="min-h-[44px] flex-1 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              Save & Continue
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
