import { getEffectiveOrderStatus } from '../lib/format'
import type { Order, Product } from '../types/database'
import { listCustomers } from './catalog'
import { listOrders } from './orders'
import { listProducts } from './products'

export interface DailyRevenuePoint {
  date: string
  revenue: number
  orders: number
}

export interface DashboardSummary {
  totalRevenue: number
  totalOrders: number
  pendingOrdersCount: number
  totalProducts: number
  lowStockProducts: Product[]
  totalCustomers: number
  recentOrders: Order[]
  revenueSeries: DailyRevenuePoint[]
  statusBreakdown: { status: string; count: number }[]
}

export function buildDashboardSummary(
  orders: Order[],
  products: Product[],
  customersCount: number,
): DashboardSummary {
  const nonCancelled = orders.filter((o) => getEffectiveOrderStatus(o) !== 'cancelled')
  const totalRevenue = nonCancelled.reduce((sum, o) => sum + Number(o.total ?? 0), 0)

  const pendingOrdersCount = orders.filter((o) => {
    const s = getEffectiveOrderStatus(o)
    return s === 'pending' || s === 'confirmed' || s === 'processing'
  }).length

  const lowStockProducts = products
    .filter((p) => (p.stock ?? 0) <= 5)
    .sort((a, b) => (a.stock ?? 0) - (b.stock ?? 0))

  const statusMap = new Map<string, number>()
  for (const order of orders) {
    const st = getEffectiveOrderStatus(order)
    statusMap.set(st, (statusMap.get(st) ?? 0) + 1)
  }

  const dailyMap = new Map<string, { revenue: number; orders: number }>()
  for (const order of nonCancelled) {
    if (!order.created_at) continue
    const day = order.created_at.slice(0, 10)
    const prev = dailyMap.get(day) ?? { revenue: 0, orders: 0 }
    dailyMap.set(day, {
      revenue: prev.revenue + Number(order.total ?? 0),
      orders: prev.orders + 1,
    })
  }

  const revenueSeries = Array.from(dailyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-14)
    .map(([date, val]) => ({
      date: date.slice(5),
      revenue: val.revenue,
      orders: val.orders,
    }))

  return {
    totalRevenue,
    totalOrders: orders.length,
    pendingOrdersCount,
    totalProducts: products.length,
    lowStockProducts,
    totalCustomers: customersCount,
    recentOrders: orders.slice(0, 6),
    revenueSeries,
    statusBreakdown: Array.from(statusMap.entries()).map(([status, count]) => ({
      status,
      count,
    })),
  }
}

export async function fetchDashboardSummary(): Promise<DashboardSummary> {
  const [orders, products, customers] = await Promise.all([
    listOrders(),
    listProducts(),
    listCustomers().catch(() => []),
  ])

  return buildDashboardSummary(orders, products, customers.length)
}
