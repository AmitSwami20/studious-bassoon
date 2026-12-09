export interface Product {
  id: string
  name: string
  fabric: string | null
  price: number
  original_price: number | null
  occasion: string | null
  color: string | null
  description: string | null
  stock: number | null
  images: string[] | null
  created_at: string | null
  image_url: string | null
  compare_price: number | null
  sku: string | null
  primary_image: string | null
  category_id: string | null
  status: string | null
  updated_at: string | null
  recommended_ids: string[] | null
  blouse_piece: string | null
  length: string | null
  free_shipping: boolean | null
  is_featured: boolean | null
}

export interface ProductColour {
  id: string
  product_id: string | null
  colour_name: string | null
  colour_hex: string | null
  image_url: string | null
  stock: number | null
  created_at: string | null
}

export interface ProductInput {
  name: string
  fabric: string | null
  price: number
  original_price: number | null
  compare_price: number | null
  occasion: string | null
  color: string | null
  description: string | null
  stock: number | null
  sku: string | null
  category_id: string | null
  status: string
  primary_image: string | null
  image_url: string | null
  images: string[]
  blouse_piece: string | null
  length: string | null
  free_shipping: boolean
  is_featured: boolean
}

export interface Category {
  id: string
  name: string
  slug: string | null
  description: string | null
  status: string | null
  image_url: string | null
  show_in_shop: boolean | null
  show_in_home: boolean | null
  display_order: number | null
  parent_id: string | null
  created_at: string | null
  updated_at: string | null
}

export interface OrderJsonItem {
  id?: string
  product_id?: string
  name?: string
  product_name?: string
  sku?: string
  price?: number
  quantity?: number
  total?: number
  image?: string
  image_url?: string
  color?: string
}

export interface Order {
  id: string
  order_id: string | null
  customer_name: string | null
  customer_email: string | null
  customer_phone: string | null
  address_line: string | null
  city: string | null
  pincode: string | null
  state: string | null
  payment_method: string | null
  payment_status: string | null
  order_status: string | null
  status: string | null
  subtotal: number | null
  gst: number | null
  shipping: number | null
  discount: number | null
  total: number | null
  items: OrderJsonItem[] | null
  razorpay_order_id: string | null
  razorpay_payment_id: string | null
  awb: string | null
  courier: string | null
  tracking_url: string | null
  cancel_reason: string | null
  cancelled_at: string | null
  user_id: string | null
  created_at: string | null
  updated_at: string | null
}

export interface OrderItem {
  id: string
  order_id: string | null
  product_id: string | null
  product_name: string
  sku: string | null
  price: number
  quantity: number
  total: number
  created_at: string | null
}

export interface OrderUpdatePatch {
  order_status?: string
  status?: string
  payment_status?: string
  customer_name?: string | null
  customer_phone?: string | null
  customer_email?: string | null
  address_line?: string | null
  city?: string | null
  state?: string | null
  pincode?: string | null
  awb?: string | null
  courier?: string | null
  tracking_url?: string | null
  cancel_reason?: string | null
  cancelled_at?: string | null
}

export interface Customer {
  id: string
  user_id: string | null
  name: string | null
  full_name: string | null
  email: string | null
  phone: string | null
  orders_count: number | null
  status: string | null
  created_at: string | null
}

export interface Address {
  id: string
  user_id: string | null
  name: string
  phone: string
  line1: string
  line2: string | null
  city: string
  state: string
  pincode: string
  is_default: boolean | null
  created_at: string | null
}

export interface Coupon {
  id: string
  code: string
  type: string | null
  value: number | null
  min_order: number | null
  expires_at: string | null
  status: string | null
  max_uses: number | null
  used_count: number | null
  created_at: string | null
  updated_at: string | null
}
