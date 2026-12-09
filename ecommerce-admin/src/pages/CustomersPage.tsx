import { useEffect, useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { StatusBadge } from '../components/ui/StatusBadge'
import { formatDateShort } from '../lib/format'
import { listCustomers } from '../services/catalog'
import type { Customer } from '../types/database'
import { SkeletonTable } from '../components/ui/Skeleton'
import { useToast } from '../contexts/ToastContext'
import { useRouteAnnouncer, useScreenReaderAnnouncer } from '../hooks/useAnnouncer'

export function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { error: toastError } = useToast()
  useRouteAnnouncer('Customers')
  const { announceLoaded } = useScreenReaderAnnouncer()

  useEffect(() => {
    void listCustomers()
      .then((data) => {
        setCustomers(data)
        announceLoaded('customers', data.length)
      })
      .catch((err) => {
        const message = err instanceof Error ? err.message : 'Failed to load customers.'
        setError(message)
        toastError('Failed to load customers', message)
      })
      .finally(() => setLoading(false))
  }, [announceLoaded, toastError])

  const filtered = useMemo(() => {
    if (!search.trim()) return customers
    const q = search.toLowerCase()
    return customers.filter(
      (c) =>
        c.full_name?.toLowerCase().includes(q) ||
        c.email?.toLowerCase().includes(q) ||
        c.phone?.toLowerCase().includes(q)
    )
  }, [customers, search])

  if (loading) {
    return <SkeletonTable rows={6} columns={5} />
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="relative flex-1 max-w-sm">
          <input
            type="text"
            placeholder="Search customers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
          />
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        </div>
        <div className="text-sm text-slate-500">
          Total Customers: <span className="font-semibold text-slate-900">{customers.length}</span>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead className="bg-slate-50 text-slate-700 text-xs font-semibold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-700">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                    No customers found.
                  </td>
                </tr>
              ) : (
                filtered.map((customer) => (
                  <tr key={customer.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-4 py-3.5 font-medium text-slate-900">
                      {customer.full_name || 'Guest'}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">{customer.email || '—'}</td>
                    <td className="px-4 py-3.5 text-slate-600">{customer.phone || '—'}</td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status="active" />
                    </td>
                    <td className="px-4 py-3.5 text-slate-500">{formatDateShort(customer.created_at)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
