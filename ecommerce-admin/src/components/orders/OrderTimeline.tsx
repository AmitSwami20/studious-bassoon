import { useMemo } from 'react'
import { Clock, CheckCircle, AlertCircle, XCircle, Package, Truck, CreditCard } from 'lucide-react'
import { formatDateTime } from '../../lib/format'
import { cn } from '../../lib/utils'
import type { Order } from '../../types/database'

interface TimelineEvent {
  id: string
  timestamp: string
  status: string
  label: string
  description?: string
  icon: React.ReactNode
  color: string
  user?: string
}

interface OrderTimelineProps {
  order: Order
  events?: TimelineEvent[]
  className?: string
}

const STATUS_ICONS: Record<string, { icon: React.ReactNode; color: string; label: string }> = {
  pending: { icon: <Clock className="h-4 w-4 text-amber-500" />, color: 'text-amber-500', label: 'Pending' },
  confirmed: { icon: <CheckCircle className="h-4 w-4 text-blue-500" />, color: 'text-blue-500', label: 'Confirmed' },
  processing: { icon: <Package className="h-4 w-4 text-indigo-500" />, color: 'text-indigo-500', label: 'Processing' },
  shipped: { icon: <Truck className="h-4 w-4 text-sky-500" />, color: 'text-sky-500', label: 'Shipped' },
  out_for_delivery: { icon: <Truck className="h-4 w-4 text-sky-500" />, color: 'text-sky-500', label: 'Out for Delivery' },
  delivered: { icon: <CheckCircle className="h-4 w-4 text-emerald-500" />, color: 'text-emerald-500', label: 'Delivered' },
  cancelled: { icon: <XCircle className="h-4 w-4 text-rose-500" />, color: 'text-rose-500', label: 'Cancelled' },
  returned: { icon: <AlertCircle className="h-4 w-4 text-orange-500" />, color: 'text-orange-500', label: 'Returned' },
  refunded: { icon: <CreditCard className="h-4 w-4 text-emerald-500" />, color: 'text-emerald-500', label: 'Refunded' },
}

const PAYMENT_STATUS_ICONS: Record<string, { icon: React.ReactNode; color: string; label: string }> = {
  pending: { icon: <Clock className="h-4 w-4 text-amber-500" />, color: 'text-amber-500', label: 'Payment Pending' },
  paid: { icon: <CheckCircle className="h-4 w-4 text-emerald-500" />, color: 'text-emerald-500', label: 'Payment Received' },
  failed: { icon: <AlertCircle className="h-4 w-4 text-rose-500" />, color: 'text-rose-500', label: 'Payment Failed' },
  refunded: { icon: <CreditCard className="h-4 w-4 text-emerald-500" />, color: 'text-emerald-500', label: 'Refunded' },
  partially_refunded: { icon: <CreditCard className="h-4 w-4 text-amber-500" />, color: 'text-amber-500', label: 'Partially Refunded' },
}

function getStatusInfo(status: string) {
  return STATUS_ICONS[status.toLowerCase()] || { icon: <Clock className="h-4 w-4 text-slate-500" />, color: 'text-slate-500', label: status }
}

function getPaymentStatusInfo(status: string) {
  return PAYMENT_STATUS_ICONS[status.toLowerCase()] || { icon: <Clock className="h-4 w-4 text-slate-500" />, color: 'text-slate-500', label: status }
}

export function OrderTimeline({ order, events: customEvents, className = '' }: OrderTimelineProps) {
  const timelineEvents = useMemo(() => {
    const events: TimelineEvent[] = []

    // Order created event
    events.push({
      id: 'created',
      timestamp: order.created_at || new Date().toISOString(),
      status: 'created',
      label: 'Order Placed',
      description: `Order #${order.order_id || order.id?.slice(0, 8) || 'N/A'} placed by ${order.customer_name || 'Guest'}`,
      icon: <Package className="h-4 w-4 text-indigo-500" />,
      color: 'text-indigo-500',
      user: order.customer_name || 'Guest',
    })

    // Payment status events
    if (order.payment_status && order.payment_status !== 'pending') {
      const paymentInfo = getPaymentStatusInfo(order.payment_status)
      events.push({
        id: 'payment',
        timestamp: order.updated_at || order.created_at || new Date().toISOString(),
        status: `payment_${order.payment_status}`,
        label: paymentInfo.label,
        description: `Payment status updated to ${order.payment_status}`,
        icon: paymentInfo.icon,
        color: paymentInfo.color,
      })
    }

    // Order status events
    const orderStatus = order.order_status || order.status
    if (orderStatus && orderStatus !== 'pending') {
      const statusInfo = getStatusInfo(orderStatus)
      events.push({
        id: 'status',
        timestamp: order.updated_at || order.created_at || new Date().toISOString(),
        status: orderStatus,
        label: statusInfo.label,
        description: `Order status updated to ${orderStatus}`,
        icon: statusInfo.icon,
        color: statusInfo.color,
      })
    }

    // Shipping events
    if (order.courier || order.awb) {
      events.push({
        id: 'shipped',
        timestamp: order.updated_at || order.created_at || new Date().toISOString(),
        status: 'shipped',
        label: 'Shipped',
        description: `Shipped via ${order.courier || 'courier'}${order.awb ? ` (AWB: ${order.awb})` : ''}`,
        icon: <Truck className="h-4 w-4 text-sky-500" />,
        color: 'text-sky-500',
      })
    }

    // Custom events (if provided)
    if (customEvents) {
      events.push(...customEvents)
    }

    // Sort by timestamp descending (newest first)
    return events.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
  }, [order, customEvents])

  if (timelineEvents.length === 0) {
    return (
      <div className={cn('rounded-xl border border-slate-200 bg-white p-6 text-center', className)}>
        <Clock className="mx-auto h-12 w-12 text-slate-300" />
        <p className="mt-3 text-sm text-slate-500">No timeline events available.</p>
      </div>
    )
  }

  return (
    <div className={cn('space-y-4', className)}>
      {timelineEvents.map((event: TimelineEvent, index: number) => {
        const isLast = index === timelineEvents.length - 1
        return (
          <div key={event.id} className="relative flex gap-4">
            {/* Timeline line */}
            <div className="relative flex flex-col items-center">
              <div
                className={cn(
                  'relative flex h-10 w-10 items-center justify-center rounded-full border-4 z-10 transition-colors bg-white',
                  event.color.replace('text-', 'border-')
                )}
              >
                <span className={cn('h-2 w-2 rounded-full', event.color)} />
              </div>
              {!isLast && (
                <div className="hidden h-full w-0.5 bg-slate-200 dark:bg-slate-700 lg:block" />
              )}
            </div>

            {/* Event content */}
            <div className="flex-1 min-w-0 pt-1">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="text-sm font-semibold text-slate-900">{event.label}</h4>
                  {event.description && (
                    <p className="text-xs text-slate-600 mt-0.5">{event.description}</p>
                  )}
                </div>
                <time className="text-xs text-slate-400 whitespace-nowrap">
                  {formatDateTime(event.timestamp)}
                </time>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
