import { beforeEach, describe, expect, it } from 'vitest'
import {
  clearCredentials,
  DEFAULT_STORAGE_BUCKET,
  getCredentials,
  isServiceRoleJwt,
  maskKey,
  saveCredentials,
  validateCredentials,
} from '../credentials'
import { formatCurrency, formatLabel, getEffectiveOrderStatus } from '../format'
import { buildDashboardSummary } from '../../services/analytics'
import type { Order, Product } from '../../types/database'

function makeJwt(role: string): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const payload = btoa(JSON.stringify({ role, iss: 'supabase' }))
  return `${header}.${payload}.signature`
}

describe('credentials', () => {
  beforeEach(() => {
    clearCredentials()
  })

  it('saves, reads, and clears local credentials', () => {
    saveCredentials({
      url: 'https://demo.supabase.co/',
      anonKey: makeJwt('anon'),
      storageBucket: '',
    })

    const creds = getCredentials()
    expect(creds).not.toBeNull()
    expect(creds?.url).toBe('https://demo.supabase.co')
    expect(creds?.storageBucket).toBe(DEFAULT_STORAGE_BUCKET)

    clearCredentials()
    expect(getCredentials()).toBeNull()
  })

  it('blocks service_role JWTs', () => {
    const serviceKey = makeJwt('service_role')
    expect(isServiceRoleJwt(serviceKey)).toBe(true)

    const res = validateCredentials('https://demo.supabase.co', serviceKey)
    expect(res.valid).toBe(false)
    expect(res.error).toContain('service_role')
  })

  it('accepts valid https URL and anon JWT', () => {
    const res = validateCredentials('https://demo.supabase.co', makeJwt('anon'))
    expect(res.valid).toBe(true)
  })

  it('masks keys safely', () => {
    expect(maskKey('short')).toBe('••••••••')
    expect(maskKey('abcdefghijklmnopqrstuvwxyz')).toBe('abcdefgh••••••••uvwxyz')
  })
})

describe('formatting & analytics', () => {
  it('formats INR currency and labels', () => {
    expect(formatCurrency(2499)).toContain('2,499')
    expect(formatLabel('out_for_delivery')).toBe('Out For Delivery')
    expect(getEffectiveOrderStatus({ order_status: 'shipped', status: 'pending' })).toBe('shipped')
  })

  it('computes dashboard summary excluding cancelled orders from revenue', () => {
    const orders: Order[] = [
      {
        id: '1',
        order_id: 'ORD-1',
        total: 3000,
        order_status: 'delivered',
        status: 'delivered',
        created_at: '2026-11-30T10:00:00Z',
      } as Order,
      {
        id: '2',
        order_id: 'ORD-2',
        total: 1500,
        order_status: 'pending',
        status: 'pending',
        created_at: '2026-12-01T10:00:00Z',
      } as Order,
      {
        id: '3',
        order_id: 'ORD-3',
        total: 9999,
        order_status: 'cancelled',
        status: 'cancelled',
        created_at: '2026-12-01T11:00:00Z',
      } as Order,
    ]

    const products: Product[] = [
      { id: 'p1', name: 'Silk Saree', price: 3000, stock: 2 } as Product,
      { id: 'p2', name: 'Cotton Saree', price: 1500, stock: 20 } as Product,
    ]

    const summary = buildDashboardSummary(orders, products, 12)
    expect(summary.totalRevenue).toBe(4500)
    expect(summary.totalOrders).toBe(3)
    expect(summary.pendingOrdersCount).toBe(1)
    expect(summary.lowStockProducts).toHaveLength(1)
    expect(summary.totalCustomers).toBe(12)
    expect(summary.revenueSeries).toHaveLength(2)
  })
})
