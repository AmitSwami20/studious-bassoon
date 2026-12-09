import { getSupabaseClient } from '../lib/supabase'
import type { Address, Category, Coupon, Customer } from '../types/database'

export async function listCategories(): Promise<Category[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('display_order', { ascending: true })

  if (error) throw new Error(error.message)
  return (data ?? []) as Category[]
}

export async function createCategory(input: {
  name: string
  slug: string
  description: string | null
  status: string
  image_url: string | null
  show_in_shop: boolean
  show_in_home: boolean
  display_order: number
}): Promise<Category> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('categories')
    .insert({ ...input, updated_at: new Date().toISOString() })
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as Category
}

export async function updateCategory(
  id: string,
  input: Partial<{
    name: string
    slug: string
    description: string | null
    status: string
    image_url: string | null
    show_in_shop: boolean
    show_in_home: boolean
    display_order: number
  }>,
): Promise<Category> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('categories')
    .update({ ...input, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as Category
}

export async function deleteCategory(id: string): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase.from('categories').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

export async function listCoupons(): Promise<Coupon[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('coupons')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return (data ?? []) as Coupon[]
}

export async function createCoupon(input: {
  code: string
  type: string
  value: number
  min_order: number | null
  max_uses: number | null
  expires_at: string | null
  status: string
}): Promise<Coupon> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('coupons')
    .insert({ ...input, code: input.code.toUpperCase(), updated_at: new Date().toISOString() })
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as Coupon
}

export async function updateCouponStatus(id: string, status: string): Promise<Coupon> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('coupons')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as Coupon
}

export async function deleteCoupon(id: string): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase.from('coupons').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

export async function listCustomers(): Promise<Customer[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('customers')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return (data ?? []) as Customer[]
}

export async function listCustomerAddresses(userId: string): Promise<Address[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('addresses')
    .select('*')
    .eq('user_id', userId)
    .order('is_default', { ascending: false })

  if (error) throw new Error(error.message)
  return (data ?? []) as Address[]
}
