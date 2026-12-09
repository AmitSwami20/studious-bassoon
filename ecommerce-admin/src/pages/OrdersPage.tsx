import { useEffect, useMemo, useState } from 'react'
import { RefreshCw, Search } from 'lucide-react'
import { OrderDetailDrawer } from '../components/orders/OrderDetailDrawer'
import { StatusBadge } from '../components/ui/StatusBadge'
import {
  formatCurrency,
  formatDateShort,
  formatLabel,
  getEffectiveOrderStatus,
  ORDER_STATUS_OPTIONS,
} from '../lib/format'
import { listOrders } from '../services/orders'
import type { Order } from '../types/database'
import { SkeletonTable } from '../components/ui/Skeleton'
import { useToast } from '../contexts/ToastContext'

export function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { error: toastError, success: toastSuccess } = useToast()

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)

  async function load() {
    setLoading(true)
    setError(null)
    try {
      const data = await listOrders()
      setOrders(data)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load orders.'
      setError(message)
      toastError('Failed to load orders', message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const filtered = useMemo(() => {
    return orders.filter((order) => {
      const matchesSearch =
        !search.trim() ||
        order.id.toLowerCase().includes(search.toLowerCase()) ||
        (order.order_id && order.order_id.toLowerCase().includes(search.toLowerCase())) ||
        (order.customer_name && order.customer_name.toLowerCase().includes(search.toLowerCase())) ||
        (order.customer_email && order.customer_email.toLowerCase().includes(search.toLowerCase()))

      const effectiveStatus = getEffectiveOrderStatus(order)
      const matchesStatus =
        statusFilter === 'all' || effectiveStatus.toLowerCase() === statusFilter.toLowerCase()

      return matchesSearch && matchesStatus
    })
  }, [orders, search, statusFilter])

  if (loading) {
    return <SkeletonTable rows={8} columns={6} stickyFirstColumn />
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3 flex-1">
          <div className="relative flex-1 max-w-sm">
            <input
              type="text"
              placeholder="Search by order ID, customer name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
            />
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">All Statuses</option>
            {ORDER_STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {formatLabel(status)}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={() => void load()}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <RefreshCw className="h-4 w-4 text-slate-500" />
          <span>Refresh</span>
        </button>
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
                <th className="px-4 py-3">Order ID</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-700">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-slate-500">
                    No orders match your filter criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((order) => {
                  const effective = getEffectiveOrderStatus(order)
                  return (
                    <tr
                      key={order.id}
                      onClick={() => setSelectedOrder(order)}
                      className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                    >
                      <td className="px-4 py-3.5 font-semibold text-slate-900">
                        #{order.order_id || order.id.slice(0, 8)}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-medium text-slate-900">{order.customer_name || 'Guest'}</div>
                        <div className="text-xs text-slate-500">{order.customer_email || '—'}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={effective} />
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge
                          status={order.payment_status}
                        />
                      </td>
                      <td className="px-4 py-3.5 font-bold text-slate-900">
                        {formatCurrency(order.total)}
                      </td>
                      <td className="px-4 py-3.5 text-slate-500">{formatDateShort(order.created_at)}</td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedOrder && (
        <OrderDetailDrawer
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onUpdated={() => {
            void load()
            setSelectedOrder(null)
            toastSuccess('Order updated successfully')
          }}
        />
      )}
    </div>
  )
}
