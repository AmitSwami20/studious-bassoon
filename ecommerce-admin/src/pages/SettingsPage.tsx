import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCircle2, KeyRound, Trash2, AlertTriangle } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import {
  clearCredentials,
  DEFAULT_STORAGE_BUCKET,
  getCredentials,
  maskKey,
  saveCredentials,
  validateCredentials,
} from '../lib/credentials'
import { resetSupabaseClient, testSupabaseConnection } from '../lib/supabase'

export function SettingsPage() {
  const current = getCredentials()
  const [url, setUrl] = useState(current?.url ?? '')
  const [anonKey, setAnonKey] = useState(current?.anonKey ?? '')
  const [storageBucket, setStorageBucket] = useState(
    current?.storageBucket ?? DEFAULT_STORAGE_BUCKET,
  )
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const { user, signOut, refreshConnection } = useAuth()
  const navigate = useNavigate()

  async function handleSave(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    const validation = validateCredentials(url, anonKey)
    if (!validation.valid) {
      setError(validation.error ?? 'Invalid credentials.')
      return
    }

    setSaving(true)
    const test = await testSupabaseConnection(url, anonKey)
    setSaving(false)

    if (!test.ok) {
      setError(test.error ?? 'Connection test failed.')
      return
    }

    saveCredentials({ url, anonKey, storageBucket })
    resetSupabaseClient()
    refreshConnection()
    setSuccess('Credentials verified and saved locally in browser storage.')
  }

  async function handleClear() {
    if (!window.confirm('Remove saved Supabase credentials from this browser and sign out?')) {
      return
    }
    await signOut()
    clearCredentials()
    resetSupabaseClient()
    refreshConnection()
    navigate('/setup', { replace: true })
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="mb-4 flex items-center gap-2.5">
          <KeyRound className="h-5 w-5 text-indigo-600" />
          <h2 className="text-base font-semibold text-slate-900">
            Local Supabase Credentials
          </h2>
        </div>

        {current && (
          <div className="mb-4 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
            <p>
              Active URL: <span className="font-mono text-slate-900">{current.url}</span>
            </p>
            <p className="mt-1">
              Active Key:{' '}
              <span className="font-mono text-slate-900">{maskKey(current.anonKey)}</span>
            </p>
            <p className="mt-1">
              Signed in as: <span className="font-medium text-slate-900">{user?.email}</span>
            </p>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Supabase Project URL
            </label>
            <input
              type="url"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Supabase Anon / Publishable Key
            </label>
            <textarea
              required
              rows={3}
              value={anonKey}
              onChange={(e) => setAnonKey(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-xs"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Storage Bucket Name
            </label>
            <input
              type="text"
              value={storageBucket}
              onChange={(e) => setStorageBucket(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <div className="flex flex-col gap-2.5 pt-2 sm:flex-row sm:justify-between">
            <button
              type="button"
              onClick={() => void handleClear()}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-rose-200 px-4 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50"
            >
              <Trash2 className="h-4 w-4" />
              Clear Local Credentials
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[44px] rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {saving ? 'Verifying...' : 'Update Credentials'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
