import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  IndianRupee,
  Package,
  RefreshCw,
  ShoppingBag,
  Users,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { StatusBadge } from '../components/ui/StatusBadge'
import { formatCurrency, formatDateShort, getEffectiveOrderStatus } from '../lib/format'
import { fetchDashboardSummary, type DashboardSummary } from '../services/analytics'
import { SkeletonDashboard } from '../components/ui/Skeleton'
import { useToast } from '../contexts/ToastContext'

export function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { error: toastError } = useToast()

  async function load() {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchDashboardSummary()
      setSummary(data)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load dashboard summary.'
      setError(message)
      toastError('Failed to load dashboard', message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  if (loading) {
    return <SkeletonDashboard />
  }

  if (error && !summary) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-rose-700">
        <p className="font-semibold">Failed to load dashboard summary</p>
        <p className="mt-1 text-sm">{error}</p>
        <button
          onClick={() => void load()}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-rose-500 transition-colors"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Retry</span>
        </button>
      </div>
    )
  }

  const totalRevenue = summary?.totalRevenue ?? 0
  const totalOrders = summary?.totalOrders ?? 0
  const totalProducts = summary?.totalProducts ?? 0
  const totalCustomers = summary?.totalCustomers ?? 0
  const lowStockProducts = summary?.lowStockProducts ?? []
  const recentOrders = summary?.recentOrders ?? []
  const salesChartData = summary?.revenueSeries ?? []
  const statusBreakdown = summary?.statusBreakdown ?? []

  const lowStockCount = lowStockProducts.length

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Total Revenue</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <IndianRupee className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {formatCurrency(totalRevenue)}
          </div>
          <p className="mt-1 text-xs text-emerald-600 font-medium">Real-time store metrics</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Total Orders</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <ShoppingBag className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{totalOrders}</div>
          <p className="mt-1 text-xs text-slate-500">Processed orders</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Products & Inventory</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
              <Package className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{totalProducts}</div>
          <p className="mt-1 text-xs text-amber-600 font-medium">
            {lowStockCount} items low in stock
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Total Customers</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{totalCustomers}</div>
          <p className="mt-1 text-xs text-emerald-600 font-medium">Registered profiles</p>
        </div>
      </div>

      {/* Revenue Chart + Status Breakdown */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs xl:col-span-2 flex flex-col">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Revenue Over Time</h2>
            <button
              onClick={() => void load()}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Refresh</span>
            </button>
          </div>
          <div className="h-64 w-full flex-1">
            {salesChartData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                No revenue data available.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={salesChartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="date" tickLine={false} axisLine={false} fontSize={12} stroke="#64748b" />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    fontSize={12}
                    stroke="#64748b"
                    tickFormatter={(val) => `₹${val}`}
                  />
                  <Tooltip
                    formatter={(val: any) => [formatCurrency(Number(val)), 'Revenue']}
                    contentStyle={{ borderRadius: '0.75rem', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#4f46e5"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorRevenue)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <h2 className="mb-4 text-base font-semibold text-slate-900">Order Status Breakdown</h2>
          <div className="space-y-3">
            {statusBreakdown.length === 0 ? (
              <p className="text-sm text-slate-400">No orders recorded.</p>
            ) : (
              statusBreakdown.map(({ status, count }) => {
                const effective = getEffectiveOrderStatus({ order_status: status })
                return (
                  <div key={status} className="flex items-center justify-between">
                    <StatusBadge status={effective} />
                    <span className="text-sm font-semibold text-slate-900">{count}</span>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>

      {/* Recent Orders + Low Stock */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Recent Orders</h2>
            <Link
              to="/orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-500 transition-colors"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {recentOrders.length === 0 ? (
              <p className="py-4 text-center text-sm text-slate-400">No recent orders.</p>
            ) : (
              recentOrders.map((order) => {
                const effective = getEffectiveOrderStatus(order)
                return (
                  <div key={order.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        #{order.order_id || order.id.slice(0, 8)} — {order.customer_name || 'Guest'}
                      </p>
                      <p className="text-xs text-slate-500">{formatDateShort(order.created_at)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={effective} />
                      <span className="text-sm font-bold text-slate-900">
                        {formatCurrency(order.total)}
                      </span>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Low Stock Alerts</h2>
            <Link
              to="/products"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-500 transition-colors"
            >
              <span>Manage</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {lowStockProducts.length === 0 ? (
              <div className="py-6 text-center text-sm text-slate-400">
                All inventory levels are healthy!
              </div>
            ) : (
              lowStockProducts.map((product) => (
                <div key={product.id} className="flex items-center justify-between gap-2 py-2.5">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{product.name}</p>
                    <p className="text-xs text-rose-600 font-medium">
                      Stock left: {product.stock ?? 0}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    <span>Low</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
