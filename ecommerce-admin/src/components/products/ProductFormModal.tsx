import { useEffect, useState, type FormEvent } from 'react'
import { Plus, Trash2, Upload, X } from 'lucide-react'
import {
  addProductColour,
  createProduct,
  deleteProductColour,
  getProductColours,
  updateProduct,
  uploadProductImage,
} from '../../services/products'
import type { Category, Product, ProductColour, ProductInput } from '../../types/database'

interface Props {
  product: Product | null
  categories: Category[]
  onClose: () => void
  onSaved: () => void
}

export function ProductFormModal({ product, categories, onClose, onSaved }: Props) {
  const [name, setName] = useState(product?.name ?? '')
  const [sku, setSku] = useState(product?.sku ?? '')
  const [price, setPrice] = useState(String(product?.price ?? ''))
  const [originalPrice, setOriginalPrice] = useState(
    product?.original_price != null ? String(product.original_price) : '',
  )
  const [comparePrice, setComparePrice] = useState(
    product?.compare_price != null ? String(product.compare_price) : '',
  )
  const [stock, setStock] = useState(String(product?.stock ?? 0))
  const [categoryId, setCategoryId] = useState(product?.category_id ?? '')
  const [status, setStatus] = useState(product?.status ?? 'active')
  const [fabric, setFabric] = useState(product?.fabric ?? '')
  const [occasion, setOccasion] = useState(product?.occasion ?? '')
  const [color, setColor] = useState(product?.color ?? '')
  const [blousePiece, setBlousePiece] = useState(product?.blouse_piece ?? '')
  const [length, setLength] = useState(product?.length ?? '')
  const [description, setDescription] = useState(product?.description ?? '')
  const [freeShipping, setFreeShipping] = useState(Boolean(product?.free_shipping))
  const [isFeatured, setIsFeatured] = useState(Boolean(product?.is_featured))
  const [primaryImage, setPrimaryImage] = useState(
    product?.primary_image ?? product?.image_url ?? '',
  )
  const [images, setImages] = useState<string[]>(product?.images ?? [])

  const [colours, setColours] = useState<ProductColour[]>([])
  const [newColourName, setNewColourName] = useState('')
  const [newColourHex, setNewColourHex] = useState('#4f46e5')
  const [newColourStock, setNewColourStock] = useState('10')

  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!product) return
    void getProductColours(product.id)
      .then(setColours)
      .catch(() => {})
  }, [product])

  async function handleImageUpload(files: FileList | null) {
    if (!files || files.length === 0) return
    setUploading(true)
    setError(null)
    try {
      const uploadedUrls: string[] = []
      for (const file of Array.from(files)) {
        const url = await uploadProductImage(file)
        uploadedUrls.push(url)
      }
      const nextImages = [...images, ...uploadedUrls]
      setImages(nextImages)
      if (!primaryImage && uploadedUrls[0]) {
        setPrimaryImage(uploadedUrls[0])
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed.')
    } finally {
      setUploading(false)
    }
  }

  async function handleAddColour() {
    if (!product || !newColourName.trim()) return
    try {
      const created = await addProductColour(product.id, {
        colour_name: newColourName.trim(),
        colour_hex: newColourHex,
        image_url: primaryImage || null,
        stock: Number(newColourStock) || 0,
      })
      setColours((prev) => [...prev, created])
      setNewColourName('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add colour variant.')
    }
  }

  async function handleRemoveColour(id: string) {
    try {
      await deleteProductColour(id)
      setColours((prev) => prev.filter((c) => c.id !== id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete colour variant.')
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSaving(true)

    const payload: ProductInput = {
      name: name.trim(),
      sku: sku.trim() || null,
      price: Math.round(Number(price) || 0),
      original_price: originalPrice ? Math.round(Number(originalPrice)) : null,
      compare_price: comparePrice ? Number(comparePrice) : null,
      stock: stock !== '' ? Number(stock) : 0,
      category_id: categoryId || null,
      status,
      fabric: fabric.trim() || null,
      occasion: occasion.trim() || null,
      color: color.trim() || null,
      blouse_piece: blousePiece.trim() || null,
      length: length.trim() || null,
      description: description.trim() || null,
      free_shipping: freeShipping,
      is_featured: isFeatured,
      primary_image: primaryImage.trim() || images[0] || null,
      image_url: primaryImage.trim() || images[0] || null,
      images,
    }

    try {
      if (product) {
        await updateProduct(product.id, payload)
      } else {
        await createProduct(payload)
      }
      onSaved()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save product.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 sm:items-center sm:p-4">
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col rounded-t-2xl bg-white shadow-xl sm:rounded-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="text-lg font-semibold text-slate-900">
            {product ? 'Edit Product' : 'Add New Product'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 space-y-5 overflow-y-auto p-5">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Price (₹) *</label>
              <input
                type="number"
                required
                min={0}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Original / Compare Price (₹)
              </label>
              <input
                type="number"
                min={0}
                value={originalPrice}
                onChange={(e) => {
                  setOriginalPrice(e.target.value)
                  setComparePrice(e.target.value)
                }}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Stock</label>
              <input
                type="number"
                min={0}
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">SKU</label>
              <input
                type="text"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Category</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
              >
                <option value="">Uncategorized</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
              >
                <option value="active">Active</option>
                <option value="draft">Draft</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Fabric</label>
              <input
                type="text"
                value={fabric}
                onChange={(e) => setFabric(e.target.value)}
                placeholder="e.g. Kanjivaram Silk"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Occasion</label>
              <input
                type="text"
                value={occasion}
                onChange={(e) => setOccasion(e.target.value)}
                placeholder="e.g. Wedding, Festive"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Primary Color</label>
              <input
                type="text"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                placeholder="e.g. Crimson Red"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Blouse Piece</label>
              <input
                type="text"
                value={blousePiece}
                onChange={(e) => setBlousePiece(e.target.value)}
                placeholder="e.g. Included (0.8m)"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Length</label>
              <input
                type="text"
                value={length}
                onChange={(e) => setLength(e.target.value)}
                placeholder="e.g. 5.5 meters"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center gap-6 sm:col-span-2">
              <label className="inline-flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={freeShipping}
                  onChange={(e) => setFreeShipping(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                />
                Free Shipping
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                />
                Featured Product
              </label>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-slate-700">Description</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          {/* Images */}
          <div className="space-y-3 rounded-xl border border-slate-200 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-medium text-slate-800">Product Images</span>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-200">
                <Upload className="h-4 w-4" />
                {uploading ? 'Uploading...' : 'Upload Images'}
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  disabled={uploading}
                  onChange={(e) => void handleImageUpload(e.target.files)}
                  className="hidden"
                />
              </label>
            </div>

            <div>
              <input
                type="url"
                value={primaryImage}
                onChange={(e) => setPrimaryImage(e.target.value)}
                placeholder="Primary image URL (or upload above)"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>

            {images.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {images.map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className={`relative h-16 w-16 overflow-hidden rounded-lg border-2 ${
                      primaryImage === url ? 'border-indigo-600' : 'border-slate-200'
                    }`}
                  >
                    <img
                      src={url}
                      alt=""
                      onClick={() => setPrimaryImage(url)}
                      className="h-full w-full cursor-pointer object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                      className="absolute right-0.5 top-0.5 rounded-full bg-slate-900/70 p-0.5 text-white"
                      aria-label="Remove image"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Product Colours (when editing existing product) */}
          {product && (
            <div className="space-y-3 rounded-xl border border-slate-200 p-4">
              <p className="text-sm font-medium text-slate-800">Colour Variants</p>
              {colours.length > 0 && (
                <div className="space-y-2">
                  {colours.map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="h-4 w-4 rounded-full border border-slate-300"
                          style={{ backgroundColor: c.colour_hex || '#ccc' }}
                        />
                        <span className="font-medium text-slate-800">{c.colour_name}</span>
                        <span className="text-xs text-slate-500">Stock: {c.stock ?? 0}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleRemoveColour(c.id)}
                        className="text-rose-600 hover:text-rose-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  placeholder="Colour name"
                  value={newColourName}
                  onChange={(e) => setNewColourName(e.target.value)}
                  className="min-w-[130px] flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
                <input
                  type="color"
                  value={newColourHex}
                  onChange={(e) => setNewColourHex(e.target.value)}
                  className="h-9 w-12 cursor-pointer rounded-lg border border-slate-300 p-0.5"
                />
                <input
                  type="number"
                  placeholder="Stock"
                  value={newColourStock}
                  onChange={(e) => setNewColourStock(e.target.value)}
                  className="w-20 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                />
                <button
                  type="button"
                  onClick={() => void handleAddColour()}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-900"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-col-reverse gap-2.5 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-xl border border-slate-300 px-5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="min-h-[44px] rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {saving ? 'Saving...' : product ? 'Save Changes' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
