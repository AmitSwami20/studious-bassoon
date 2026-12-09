import { useEffect, useState, type FormEvent } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { StatusBadge } from '../components/ui/StatusBadge'
import {
  createCategory,
  deleteCategory,
  listCategories,
  updateCategory,
} from '../services/catalog'
import type { Category } from '../types/database'
import { SkeletonCard, Skeleton } from '../components/ui/Skeleton'
import { useToast } from '../contexts/ToastContext'
import { useRouteAnnouncer, useScreenReaderAnnouncer } from '../hooks/useAnnouncer'

export function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { error: toastError, success: toastSuccess } = useToast()
  useRouteAnnouncer('Categories')
  const { announceLoaded } = useScreenReaderAnnouncer()

  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')
  const [displayOrder, setDisplayOrder] = useState('0')
  const [showInShop, setShowInShop] = useState(true)
  const [showInHome, setShowInHome] = useState(true)
  const [creating, setCreating] = useState(false)

  async function load() {
    setLoading(true)
    setError(null)
    try {
      const data = await listCategories()
      setCategories(data)
      announceLoaded('categories', data.length)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load categories.'
      setError(message)
      toastError('Failed to load categories', message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  async function handleCreate(e: FormEvent) {
    e.preventDefault()
    if (!name.trim()) return

    setCreating(true)
    try {
      const newCategory = await createCategory({
        name: name.trim(),
        slug: slug.trim() || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
        description: description.trim() || null,
        status: 'active',
        image_url: null,
        display_order: parseInt(displayOrder, 10) || 0,
        show_in_shop: showInShop,
        show_in_home: showInHome,
      })
      setCategories((prev) => [newCategory, ...prev])
      setName('')
      setSlug('')
      setDescription('')
      setDisplayOrder('0')
      setShowInShop(true)
      setShowInHome(true)
      toastSuccess('Category created successfully')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create category.'
      toastError('Failed to create category', message)
    } finally {
      setCreating(false)
    }
  }

  async function handleToggleShowInShop(cat: Category) {
    try {
      const updated = await updateCategory(cat.id, { show_in_shop: !cat.show_in_shop })
      setCategories((prev) => prev.map((c) => (c.id === cat.id ? updated : c)))
      toastSuccess('Category updated')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update category.'
      toastError('Failed to update category', message)
    }
  }

  async function handleDelete(cat: Category) {
    const confirmed = window.confirm(`Delete category "${cat.name}"?`)
    if (!confirmed) return
    try {
      await deleteCategory(cat.id)
      setCategories((prev) => prev.filter((c) => c.id !== cat.id))
      toastSuccess('Category deleted successfully')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete category.'
      toastError('Failed to delete category', message)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <form className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs" aria-hidden="true">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Skeleton className="h-10" variant="text" />
            <Skeleton className="h-10" variant="text" />
            <Skeleton className="h-10" variant="text" />
            <Skeleton className="h-10 w-full" variant="rectangular" />
          </div>
        </form>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <SkeletonCard key={i} showAction={false} />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
      >
        <h2 className="mb-4 text-base font-semibold text-slate-900">Add Category</h2>
        {error && (
          <div className="mb-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
            {error}
          </div>
        )}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Category Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Electronics"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Slug</label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="e.g. electronics"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Display Order</label>
            <input
              type="number"
              value={displayOrder}
              onChange={(e) => setDisplayOrder(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={creating}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-50 transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>{creating ? 'Creating...' : 'Add Category'}</span>
            </button>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-6">
          <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={showInShop}
              onChange={(e) => setShowInShop(e.target.checked)}
              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4"
            />
            <span>Show in Shop</span>
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={showInHome}
              onChange={(e) => setShowInHome(e.target.checked)}
              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4"
            />
            <span>Show in Home</span>
          </label>
        </div>
      </form>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-slate-900">{cat.name}</h3>
                  <p className="text-xs text-slate-500">Slug: {cat.slug}</p>
                </div>
                <StatusBadge status={cat.show_in_shop ? 'active' : 'inactive'} />
              </div>
              {cat.description && (
                <p className="mt-3 text-sm text-slate-600 line-clamp-2">{cat.description}</p>
              )}
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3">
              <button
                onClick={() => handleToggleShowInShop(cat)}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-500 transition-colors"
              >
                {cat.show_in_shop ? 'Hide from Shop' : 'Show in Shop'}
              </button>
              <button
                onClick={() => handleDelete(cat)}
                className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:text-rose-500 transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
