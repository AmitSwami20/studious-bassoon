import { useEffect, useMemo, useState } from 'react'
import { Edit2, Eye, Plus, Search, Trash2, X } from 'lucide-react'
import { ProductFormModal } from '../components/products/ProductFormModal'
import { StatusBadge } from '../components/ui/StatusBadge'
import { formatCurrency } from '../lib/format'
import { listCategories } from '../services/catalog'
import { deleteProduct, listProducts } from '../services/products'
import type { Category, Product } from '../types/database'
import { SkeletonTable } from '../components/ui/Skeleton'
import { useToast } from '../contexts/ToastContext'

export function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { error: toastError, success: toastSuccess } = useToast()

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')

  const [editingProduct, setEditingProduct] = useState<Product | null | undefined>(undefined)
  const [viewingProduct, setViewingProduct] = useState<Product | null>(null)

  async function load() {
    setLoading(true)
    setError(null)
    try {
      const [prods, cats] = await Promise.all([listProducts(), listCategories().catch(() => [])])
      setProducts(prods)
      setCategories(cats)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load products.'
      setError(message)
      toastError('Failed to load products', message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const filtered = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        !search.trim() ||
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        (product.sku && product.sku.toLowerCase().includes(search.toLowerCase()))

      const isActive = product.status === 'active' || product.status === 'published' || !product.status
      const stock = product.stock ?? product.stock ?? 0
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && isActive) ||
        (statusFilter === 'inactive' && !isActive) ||
        (statusFilter === 'low_stock' && stock <= 5)

      const matchesCategory =
        categoryFilter === 'all' || product.category_id === categoryFilter

      return matchesSearch && matchesStatus && matchesCategory
    })
  }, [products, search, statusFilter, categoryFilter])

  async function handleDelete(product: Product) {
    const confirmed = window.confirm(`Delete product "${product.name}"?`)
    if (!confirmed) return
    try {
      await deleteProduct(product.id)
      setProducts((prev) => prev.filter((p) => p.id !== product.id))
      toastSuccess('Product deleted successfully')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete product.'
      toastError('Failed to delete product', message)
    }
  }

  if (loading) {
    return <SkeletonTable rows={8} columns={7} stickyFirstColumn />
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <input
              type="text"
              placeholder="Search products by name or SKU..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
            />
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="low_stock">Low Stock (≤ 5)</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={() => setEditingProduct(null)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>Add Product</span>
        </button>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead className="bg-slate-50 text-slate-700 text-xs font-semibold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-700">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-slate-500">
                    No products found.
                  </td>
                </tr>
              ) : (
                filtered.map((product) => {
                  const stock = product.stock ?? 0
                  const isLow = stock <= 5
                  const isActive = product.status === 'active' || product.status === 'published' || !product.status
                  const imageUrl = product.image_url || product.primary_image || (product.images && product.images[0])

                  return (
                    <tr key={product.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          {imageUrl ? (
                            <img
                              src={imageUrl}
                              alt={product.name}
                              className="h-10 w-10 rounded-lg object-cover border border-slate-200 shrink-0"
                            />
                          ) : (
                            <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 font-semibold shrink-0">
                              {product.name.charAt(0)}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-900 truncate">{product.name}</div>
                            <div className="text-xs text-slate-500">
                              {categories.find((c) => c.id === product.category_id)?.name || 'Uncategorized'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-slate-600">{product.sku || '—'}</td>
                      <td className="px-4 py-3.5 font-semibold text-slate-900">
                        {formatCurrency(product.price)}
                        {product.compare_price && product.compare_price > product.price && (
                          <span className="ml-2 text-xs text-slate-400 line-through font-normal">
                            {formatCurrency(product.compare_price)}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          isLow ? 'bg-rose-50 text-rose-700' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {stock} in stock {isLow && '⚠️'}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge
                          status={isActive ? 'active' : 'inactive'}
                        />
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setViewingProduct(product)}
                            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                            title="View Details"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setEditingProduct(product)}
                            className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                            title="Edit Product"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(product)}
                            className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Delete Product"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editingProduct !== undefined && (
        <ProductFormModal
          product={editingProduct}
          categories={categories}
          onClose={() => setEditingProduct(undefined)}
          onSaved={() => {
            void load()
            setEditingProduct(undefined)
            toastSuccess('Product saved successfully')
          }}
        />
      )}

      {viewingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-lg font-bold text-slate-900">{viewingProduct.name}</h3>
              <button
                onClick={() => setViewingProduct(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {(viewingProduct.image_url || viewingProduct.primary_image) && (
              <img
                src={viewingProduct.image_url || viewingProduct.primary_image || ''}
                alt={viewingProduct.name}
                className="h-48 w-full object-cover rounded-xl border border-slate-200"
              />
            )}
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-slate-500">Price:</span>
                <p className="font-semibold text-slate-900">{formatCurrency(viewingProduct.price)}</p>
              </div>
              <div>
                <span className="text-slate-500">Stock:</span>
                <p className="font-semibold text-slate-900">{viewingProduct.stock ?? 0}</p>
              </div>
              <div>
                <span className="text-slate-500">SKU:</span>
                <p className="font-mono text-slate-900">{viewingProduct.sku || '—'}</p>
              </div>
              <div>
                <span className="text-slate-500">Status:</span>
                <p className="font-semibold text-slate-900">{viewingProduct.status || 'Active'}</p>
              </div>
            </div>
            {viewingProduct.description && (
              <div>
                <span className="text-slate-500 text-sm">Description:</span>
                <p className="mt-1 text-sm text-slate-700 bg-slate-50 p-3 rounded-xl">
                  {viewingProduct.description}
                </p>
              </div>
            )}
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setViewingProduct(null)}
                className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
