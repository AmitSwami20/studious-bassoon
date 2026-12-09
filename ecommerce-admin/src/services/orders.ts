import { getSupabaseClient } from '../lib/supabase'
import type { Order, OrderItem, OrderUpdatePatch } from '../types/database'

export async function listOrders(): Promise<Order[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return (data ?? []) as Order[]
}

export async function getOrderItems(orderId: string): Promise<OrderItem[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('order_items')
    .select('*')
    .eq('order_id', orderId)
    .order('created_at', { ascending: true })

  if (error) throw new Error(error.message)
  return (data ?? []) as OrderItem[]
}

export async function updateOrder(id: string, patch: OrderUpdatePatch): Promise<Order> {
  const supabase = getSupabaseClient()
  const payload: Record<string, unknown> = {
    ...patch,
    updated_at: new Date().toISOString(),
  }

  if (patch.order_status && !patch.status) {
    payload.status = patch.order_status
  }

  if (patch.order_status === 'cancelled' && !patch.cancelled_at) {
    payload.cancelled_at = new Date().toISOString()
  }

  const { data, error } = await supabase
    .from('orders')
    .update(payload)
    .eq('id', id)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as Order
}
