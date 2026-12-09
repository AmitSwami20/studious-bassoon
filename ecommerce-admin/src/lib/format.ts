export const ORDER_STATUS_OPTIONS = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'out_for_delivery',
  'delivered',
  'cancelled',
  'refunded',
] as const

export const PAYMENT_STATUS_OPTIONS = [
  'pending',
  'paid',
  'failed',
  'refunded',
  'cod',
] as const

export function formatCurrency(amount: number | null | undefined): string {
  const value = Number(amount ?? 0)
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number.isFinite(value) ? value : 0)
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export function formatDateShort(iso: string | null | undefined): string {
  if (!iso) return '—'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export function getEffectiveOrderStatus(order: {
  order_status?: string | null
  status?: string | null
}): string {
  return (order.order_status || order.status || 'pending').toLowerCase()
}

export function getStatusBadgeClasses(status: string | null | undefined): string {
  const normalized = (status ?? 'pending').toLowerCase()
  switch (normalized) {
    case 'delivered':
    case 'paid':
    case 'active':
      return 'bg-emerald-50 text-emerald-700 ring-emerald-600/20'
    case 'shipped':
    case 'out_for_delivery':
    case 'confirmed':
      return 'bg-sky-50 text-sky-700 ring-sky-600/20'
    case 'processing':
    case 'pending':
    case 'cod':
      return 'bg-amber-50 text-amber-700 ring-amber-600/20'
    case 'cancelled':
    case 'failed':
    case 'inactive':
    case 'draft':
      return 'bg-rose-50 text-rose-700 ring-rose-600/20'
    case 'refunded':
      return 'bg-purple-50 text-purple-700 ring-purple-600/20'
    default:
      return 'bg-slate-100 text-slate-700 ring-slate-500/20'
  }
}

export function formatLabel(value: string | null | undefined): string {
  if (!value) return '—'
  return value.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}
