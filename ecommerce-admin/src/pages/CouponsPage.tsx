import { useEffect, useState, type FormEvent } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { StatusBadge } from '../components/ui/StatusBadge'
import { formatCurrency, formatDateShort } from '../lib/format'
import { createCoupon, deleteCoupon, listCoupons, updateCouponStatus } from '../services/catalog'
import type { Coupon } from '../types/database'

export function CouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [code, setCode] = useState('')
  const [type, setType] = useState('percentage')
  const [value, setValue] = useState('')
  const [minOrder, setMinOrder] = useState('')
  const [maxUses, setMaxUses] = useState('')
  const [expiresAt, setExpiresAt] = useState('')
  const [creating, setCreating] = useState(false)

  async function load() {
    setLoading(true)
    setError(null)
    try {
      setCoupons(await listCoupons())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load coupons.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  async function handleCreate(e: FormEvent) {
    e.preventDefault()
    if (!code.trim() || !value) return
    setCreating(true)
    setError(null)
    try {
      await createCoupon({
        code: code.trim().toUpperCase(),
        type,
        value: Number(value),
        min_order: minOrder ? Number(minOrder) : null,
        max_uses: maxUses ? Number(maxUses) : null,
        expires_at: expiresAt ? new Date(expiresAt).toISOString() : null,
        status: 'active',
      })
      setCode('')
      setValue('')
      setMinOrder('')
      setMaxUses('')
      setExpiresAt('')
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create coupon.')
    } finally {
      setCreating(false)
    }
  }

  async function toggleStatus(c: Coupon) {
    const next = c.status === 'active' ? 'inactive' : 'active'
    try {
      const updated = await updateCouponStatus(c.id, next)
      setCoupons((prev) => prev.map((item) => (item.id === updated.id ? updated : item)))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update coupon.')
    }
  }

  async function handleDelete(c: Coupon) {
    if (!window.confirm(`Delete coupon "${c.code}"?`)) return
    try {
      await deleteCoupon(c.id)
      setCoupons((prev) => prev.filter((item) => item.id !== c.id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete coupon.')
    }
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
      >
        <h2 className="mb-4 text-base font-semibold text-slate-900">Create Coupon</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <input
            type="text"
            required
            placeholder="Code (e.g. FESTIVE10)"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm uppercase"
          />
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
          >
            <option value="percentage">Percentage (%)</option>
            <option value="fixed">Fixed Amount (₹)</option>
          </select>
          <input
            type="number"
            required
            min={1}
            placeholder="Discount Value"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
          <input
            type="number"
            min={0}
            placeholder="Min Order (₹)"
            value={minOrder}
            onChange={(e) => setMinOrder(e.target.value)}
            className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
          <input
            type="number"
            min={1}
            placeholder="Max Uses"
            value={maxUses}
            onChange={(e) => setMaxUses(e.target.value)}
            className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
          <input
            type="date"
            value={expiresAt}
            onChange={(e) => setExpiresAt(e.target.value)}
            className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            disabled={creating}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            {creating ? 'Creating...' : 'Create Coupon'}
          </button>
        </div>
      </form>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="h-32 animate-pulse rounded-2xl bg-white" />
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {coupons.map((c) => (
            <div
              key={c.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-base font-bold text-indigo-600">{c.code}</span>
                  <p className="mt-0.5 text-sm font-medium text-slate-800">
                    {c.type === 'percentage' ? `${c.value ?? 0}% OFF` : `${formatCurrency(c.value)} OFF`}
                  </p>
                </div>
                <button type="button" onClick={() => void toggleStatus(c)}>
                  <StatusBadge status={c.status ?? 'active'} />
                </button>
              </div>
              <div className="mt-3 space-y-1 text-xs text-slate-500">
                <p>Min order: {c.min_order ? formatCurrency(c.min_order) : 'None'}</p>
                <p>
                  Used: {c.used_count ?? 0}
                  {c.max_uses ? ` / ${c.max_uses}` : ''}
                </p>
                <p>Expires: {formatDateShort(c.expires_at)}</p>
              </div>
              <div className="mt-3 flex justify-end border-t border-slate-100 pt-2.5">
                <button
                  type="button"
                  onClick={() => void handleDelete(c)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
