import { getCredentials, DEFAULT_STORAGE_BUCKET } from '../lib/credentials'
import { getSupabaseClient } from '../lib/supabase'
import type { Product, ProductColour, ProductInput } from '../types/database'

export async function listProducts(): Promise<Product[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return (data ?? []) as Product[]
}

export async function getProductColours(productId: string): Promise<ProductColour[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('product_colours')
    .select('*')
    .eq('product_id', productId)
    .order('created_at', { ascending: true })

  if (error) throw new Error(error.message)
  return (data ?? []) as ProductColour[]
}

export async function createProduct(input: ProductInput): Promise<Product> {
  const supabase = getSupabaseClient()
  const payload = {
    ...input,
    updated_at: new Date().toISOString(),
  }

  const { data, error } = await supabase.from('products').insert(payload).select().single()
  if (error) throw new Error(error.message)
  return data as Product
}

export async function updateProduct(id: string, input: Partial<ProductInput>): Promise<Product> {
  const supabase = getSupabaseClient()
  const payload = {
    ...input,
    updated_at: new Date().toISOString(),
  }

  const { data, error } = await supabase
    .from('products')
    .update(payload)
    .eq('id', id)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as Product
}

export async function deleteProduct(id: string): Promise<void> {
  const supabase = getSupabaseClient()
  await supabase.from('product_colours').delete().eq('product_id', id)
  const { error } = await supabase.from('products').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

export async function addProductColour(
  productId: string,
  colour: { colour_name: string; colour_hex: string; image_url: string | null; stock: number },
): Promise<ProductColour> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('product_colours')
    .insert({
      product_id: productId,
      colour_name: colour.colour_name,
      colour_hex: colour.colour_hex,
      image_url: colour.image_url,
      stock: colour.stock,
    })
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as ProductColour
}

export async function deleteProductColour(colourId: string): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase.from('product_colours').delete().eq('id', colourId)
  if (error) throw new Error(error.message)
}

export async function uploadProductImage(file: File, folder = 'products'): Promise<string> {
  const supabase = getSupabaseClient()
  const bucket = getCredentials()?.storageBucket || DEFAULT_STORAGE_BUCKET
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg'
  const safeName = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`

  const { error: uploadError } = await supabase.storage.from(bucket).upload(safeName, file, {
    cacheControl: '3600',
    upsert: false,
  })

  if (uploadError) {
    throw new Error(`Image upload failed (${bucket}): ${uploadError.message}`)
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(safeName)
  return data.publicUrl
}
