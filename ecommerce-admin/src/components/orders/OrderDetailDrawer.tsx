import { useEffect, useState, type FormEvent } from 'react'
import { ExternalLink, Package, Truck, X } from 'lucide-react'
import { StatusBadge } from '../ui/StatusBadge'
import {
  formatCurrency,
  formatDateTime,
  formatLabel,
  getEffectiveOrderStatus,
  ORDER_STATUS_OPTIONS,
  PAYMENT_STATUS_OPTIONS,
} from '../../lib/format'
import { getOrderItems, updateOrder } from '../../services/orders'
import type { Order, OrderItem } from '../../types/database'

interface Props {
  order: Order
  onClose: () => void
  onUpdated: (updated: Order) => void
}

export function OrderDetailDrawer({ order, onClose, onUpdated }: Props) {
  const [items, setItems] = useState<OrderItem[]>([])
  const [loadingItems, setLoadingItems] = useState(true)

  const [orderStatus, setOrderStatus] = useState(getEffectiveOrderStatus(order))
  const [paymentStatus, setPaymentStatus] = useState(
    (order.payment_status ?? 'pending').toLowerCase(),
  )
  const [customerName, setCustomerName] = useState(order.customer_name ?? '')
  const [customerPhone, setCustomerPhone] = useState(order.customer_phone ?? '')
  const [addressLine, setAddressLine] = useState(order.address_line ?? '')
  const [city, setCity] = useState(order.city ?? '')
  const [stateVal, setStateVal] = useState(order.state ?? '')
  const [pincode, setPincode] = useState(order.pincode ?? '')
  const [courier, setCourier] = useState(order.courier ?? '')
  const [awb, setAwb] = useState(order.awb ?? '')
  const [trackingUrl, setTrackingUrl] = useState(order.tracking_url ?? '')
  const [cancelReason, setCancelReason] = useState(order.cancel_reason ?? '')

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [savedMsg, setSavedMsg] = useState(false)

  useEffect(() => {
    setLoadingItems(true)
    void getOrderItems(order.id)
      .then(setItems)
      .catch(() => setItems([]))
      .finally(() => setLoadingItems(false))
  }, [order.id])

  const fallbackJsonItems = order.items ?? []

  async function handleSave(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    setSavedMsg(false)
    try {
      const updated = await updateOrder(order.id, {
        order_status: orderStatus,
        status: orderStatus,
        payment_status: paymentStatus,
        customer_name: customerName.trim() || null,
        customer_phone: customerPhone.trim() || null,
        address_line: addressLine.trim() || null,
        city: city.trim() || null,
        state: stateVal.trim() || null,
        pincode: pincode.trim() || null,
        courier: courier.trim() || null,
        awb: awb.trim() || null,
        tracking_url: trackingUrl.trim() || null,
        cancel_reason: orderStatus === 'cancelled' ? cancelReason.trim() || null : null,
      })
      onUpdated(updated)
      setSavedMsg(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update order.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/50">
      <div className="flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <h2 className="truncate text-lg font-bold text-slate-900">
                Order #{order.order_id || order.id.slice(0, 8)}
              </h2>
              <StatusBadge status={orderStatus} />
            </div>
            <p className="text-xs text-slate-500">Placed {formatDateTime(order.created_at)}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSave} className="flex-1 space-y-6 overflow-y-auto p-5">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
              {error}
            </div>
          )}
          {savedMsg && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
              Order updated successfully.
            </div>
          )}

          {/* Order Items */}
          <section className="rounded-2xl border border-slate-200 p-4">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Package className="h-4 w-4 text-indigo-600" />
              Order Items
            </h3>
            {loadingItems ? (
              <p className="text-xs text-slate-500">Loading items...</p>
            ) : items.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {item.product_name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {item.sku ? `SKU: ${item.sku} · ` : ''}
                        {formatCurrency(item.price)} × {item.quantity}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-slate-900">
                      {formatCurrency(item.total)}
                    </span>
                  </div>
                ))}
              </div>
            ) : fallbackJsonItems.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {fallbackJsonItems.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {item.product_name || item.name || 'Item'}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatCurrency(item.price)} × {item.quantity ?? 1}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-slate-900">
                      {formatCurrency(
                        item.total ?? Number(item.price ?? 0) * Number(item.quantity ?? 1),
                      )}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">No line items recorded.</p>
            )}

            <div className="mt-3 space-y-1 border-t border-slate-100 pt-3 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatCurrency(order.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>GST</span>
                <span>{formatCurrency(order.gst)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>{formatCurrency(order.shipping)}</span>
              </div>
              {Number(order.discount ?? 0) > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount</span>
                  <span>-{formatCurrency(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between pt-1 text-sm font-bold text-slate-900">
                <span>Total</span>
                <span>{formatCurrency(order.total)}</span>
              </div>
            </div>
          </section>

          {/* Payment Info */}
          <section className="rounded-2xl border border-slate-200 p-4 text-xs text-slate-600">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div>
                <span className="text-slate-400">Payment Method:</span>{' '}
                <strong className="text-slate-800">{order.payment_method || '—'}</strong>
              </div>
              <div>
                <span className="text-slate-400">Razorpay Order ID:</span>{' '}
                <span className="font-mono text-slate-800">{order.razorpay_order_id || '—'}</span>
              </div>
              <div className="sm:col-span-2">
                <span className="text-slate-400">Razorpay Payment ID:</span>{' '}
                <span className="font-mono text-slate-800">
                  {order.razorpay_payment_id || '—'}
                </span>
              </div>
            </div>
          </section>

          {/* Status & Controls */}
          <section className="space-y-4 rounded-2xl border border-slate-200 p-4">
            <h3 className="text-sm font-semibold text-slate-900">Order Controls</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Order Status
                </label>
                <select
                  value={orderStatus}
                  onChange={(e) => setOrderStatus(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
                >
                  {ORDER_STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {formatLabel(st)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Payment Status
                </label>
                <select
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
                >
                  {PAYMENT_STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {formatLabel(st)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {orderStatus === 'cancelled' && (
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Cancellation Reason
                </label>
                <input
                  type="text"
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="Reason for cancellation"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            )}
          </section>

          {/* Shipping & Tracking */}
          <section className="space-y-4 rounded-2xl border border-slate-200 p-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Truck className="h-4 w-4 text-indigo-600" />
              Shipment & Tracking
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Courier</label>
                <input
                  type="text"
                  value={courier}
                  onChange={(e) => setCourier(e.target.value)}
                  placeholder="Delhivery, BlueDart, DTDC..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">AWB Number</label>
                <input
                  type="text"
                  value={awb}
                  onChange={(e) => setAwb(e.target.value)}
                  placeholder="Tracking / AWB code"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-xs font-medium text-slate-700">Tracking URL</label>
                  {trackingUrl && (
                    <a
                      href={trackingUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-indigo-600 hover:underline"
                    >
                      Open link <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
                <input
                  type="url"
                  value={trackingUrl}
                  onChange={(e) => setTrackingUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
          </section>

          {/* Customer & Shipping Address */}
          <section className="space-y-3 rounded-2xl border border-slate-200 p-4">
            <h3 className="text-sm font-semibold text-slate-900">Customer & Delivery Address</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Name</label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Phone</label>
                <input
                  type="text"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Address Line
                </label>
                <input
                  type="text"
                  value={addressLine}
                  onChange={(e) => setAddressLine(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">State</label>
                  <input
                    type="text"
                    value={stateVal}
                    onChange={(e) => setStateVal(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">Pincode</label>
                  <input
                    type="text"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
            </div>
          </section>

          <div className="sticky bottom-0 flex flex-col-reverse gap-2.5 border-t border-slate-200 bg-white pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-xl border border-slate-300 px-5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[44px] rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Order Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
