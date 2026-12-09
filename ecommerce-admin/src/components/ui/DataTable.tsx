import { useState, useMemo, useCallback, useRef, useEffect, type ReactNode } from 'react'
import {
  ChevronDown,
  ChevronUp,
  Columns,
  Download,
  Filter,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { cn } from '../../lib/utils'

export interface Column<T> {
  key: string
  header: string
  accessor: (item: T) => ReactNode
  sortable?: boolean
  filterable?: boolean
  width?: string
  minWidth?: string
  sticky?: 'left' | 'right'
  className?: string
}

export type SortDirection = 'asc' | 'desc'

export interface SortConfig {
  key: string
  direction: SortDirection
}

export interface FilterConfig {
  key: string
  value: string
  operator?: 'equals' | 'contains' | 'startsWith' | 'endsWith'
}

export interface DataTableProps<T> {
  data: T[]
  columns: Column<T>[]
  keyAccessor?: (item: T) => string
  loading?: boolean
  emptyMessage?: string
  sortable?: boolean
  searchable?: boolean
  searchPlaceholder?: string
  searchKeys?: Array<keyof T>
  pagination?: boolean
  pageSize?: number
  pageSizeOptions?: number[]
  selectable?: boolean
  onSelectionChange?: (selectedItems: T[]) => void
  actions?: (selectedItems: T[]) => ReactNode
  compact?: boolean
  striped?: boolean
  hoverable?: boolean
  stickyHeader?: boolean
  showColumnSelector?: boolean
  showExport?: boolean
  exportFilename?: string
  caption?: string
  rowClassName?: (item: T) => string
}

function defaultKeyAccessor(item: any) {
  return item.id || JSON.stringify(item)
}

export function DataTable<T>({
  data,
  columns,
  keyAccessor = defaultKeyAccessor,
  loading = false,
  emptyMessage = 'No data available.',
  sortable = true,
  searchable = true,
  searchPlaceholder = 'Search...',
  searchKeys,
  pagination = true,
  pageSize: initialPageSize = 10,
  pageSizeOptions = [10, 25, 50, 100],
  selectable = false,
  onSelectionChange,
  actions,
  compact = false,
  striped = false,
  hoverable = true,
  stickyHeader = false,
  showColumnSelector = true,
  showExport = true,
  exportFilename = 'export.csv',
  caption,
  rowClassName,
}: DataTableProps<T>) {
  const [searchQuery, setSearchQuery] = useState('')
  const [sort, setSort] = useState<SortConfig | null>(null)
  const [filters] = useState<FilterConfig[]>([])
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(initialPageSize)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [visibleColumns, setVisibleColumns] = useState<Set<string>>(
    new Set(columns.map((c) => c.key))
  )
  const [showColumnDropdown, setShowColumnDropdown] = useState(false)

  const selectAllCheckboxRef = useRef<HTMLInputElement>(null)

  // Filter data
  const filteredData = useMemo(() => {
    let result = [...data]

    // Global search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter((item) => {
        if (searchKeys && searchKeys.length > 0) {
          return searchKeys.some((k) => {
            const val = item[k]
            return val != null && String(val).toLowerCase().includes(q)
          })
        }
        // Search all columns or properties
        return Object.values(item as Record<string, any>).some((val) => {
          return val != null && String(val).toLowerCase().includes(q)
        })
      })
    }

    // Column filters
    if (filters.length > 0) {
      result = result.filter((item) => {
        return filters.every((f) => {
          const itemVal = (item as Record<string, any>)[f.key]
          if (itemVal == null) return false
          const strVal = String(itemVal).toLowerCase()
          const targetVal = f.value.toLowerCase()

          switch (f.operator) {
            case 'contains':
              return strVal.includes(targetVal)
            case 'startsWith':
              return strVal.startsWith(targetVal)
            case 'endsWith':
              return strVal.endsWith(targetVal)
            case 'equals':
            default:
              return strVal === targetVal
          }
        })
      })
    }

    return result
  }, [data, searchQuery, searchKeys, filters])

  // Sort data
  const sortedData = useMemo(() => {
    if (!sort) return filteredData

    return [...filteredData].sort((a, b) => {
      const col = columns.find((c) => c.key === sort.key)
      if (!col) return 0

      // Try basic property access if key matches, or fallback
      const aVal = (a as Record<string, any>)[sort.key]
      const bVal = (b as Record<string, any>)[sort.key]

      if (aVal === bVal) return 0
      if (aVal == null) return 1
      if (bVal == null) return -1

      const comparison = aVal < bVal ? -1 : 1
      return sort.direction === 'asc' ? comparison : -comparison
    })
  }, [filteredData, sort, columns])

  // Paginate data
  const paginatedData = useMemo(() => {
    if (!pagination) return sortedData
    const start = (page - 1) * pageSize
    return sortedData.slice(start, start + pageSize)
  }, [sortedData, pagination, page, pageSize])

  const totalPages = Math.ceil(sortedData.length / pageSize)

  // Selection handlers
  const allSelected = useMemo(() => {
    if (paginatedData.length === 0) return false
    return paginatedData.every((item) => selectedIds.has(keyAccessor(item)))
  }, [paginatedData, selectedIds, keyAccessor])

  const someSelected = useMemo(() => {
    return paginatedData.some((item) => selectedIds.has(keyAccessor(item))) && !allSelected
  }, [paginatedData, selectedIds, keyAccessor, allSelected])

  useEffect(() => {
    if (selectAllCheckboxRef.current) {
      selectAllCheckboxRef.current.indeterminate = someSelected
    }
  }, [someSelected])

  const handleSelectAll = useCallback(() => {
    const newSelected = new Set(selectedIds)
    if (allSelected) {
      paginatedData.forEach((item) => newSelected.delete(keyAccessor(item)))
    } else {
      paginatedData.forEach((item) => newSelected.add(keyAccessor(item)))
    }
    setSelectedIds(newSelected)
    if (onSelectionChange) {
      onSelectionChange(data.filter((item) => newSelected.has(keyAccessor(item))))
    }
  }, [allSelected, paginatedData, selectedIds, keyAccessor, onSelectionChange, data])

  const handleSelectRow = useCallback(
    (item: T) => {
      const id = keyAccessor(item)
      const newSelected = new Set(selectedIds)
      if (newSelected.has(id)) {
        newSelected.delete(id)
      } else {
        newSelected.add(id)
      }
      setSelectedIds(newSelected)
      if (onSelectionChange) {
        onSelectionChange(data.filter((item) => newSelected.has(keyAccessor(item))))
      }
    },
    [selectedIds, keyAccessor, onSelectionChange, data]
  )

  const handleSort = useCallback(
    (key: string) => {
      if (!sortable) return
      const col = columns.find((c) => c.key === key)
      if (col && col.sortable === false) return

      setSort((prev) => {
        if (!prev || prev.key !== key) {
          return { key, direction: 'asc' }
        }
        if (prev.direction === 'asc') {
          return { key, direction: 'desc' }
        }
        return null
      })
    },
    [sortable, columns]
  )

  // Export CSV
  const handleExportCSV = useCallback(() => {
    const visibleCols = columns.filter((c) => visibleColumns.has(c.key))
    const headers = visibleCols.map((c) => `"${c.header}"`).join(',')
    const rows = sortedData.map((item) =>
      visibleCols
        .map((c) => {
          // Extract plain text or simple value from accessor if possible
          const val = (item as Record<string, any>)[c.key] ?? ''
          return `"${String(val).replace(/"/g, '""')}"`
        })
        .join(',')
    )
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', exportFilename)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }, [columns, visibleColumns, sortedData, exportFilename])

  const activeColumns = useMemo(
    () => columns.filter((c) => visibleColumns.has(c.key)),
    [columns, visibleColumns]
  )

  return (
    <div className="space-y-4">
      {/* Table controls toolbar */}
      {(searchable || showColumnSelector || showExport || (actions && selectedIds.size > 0)) && (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 flex-1">
            {searchable && (
              <div className="relative flex-1 max-w-sm">
                <input
                  type="text"
                  placeholder={searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value)
                    setPage(1)
                  }}
                  className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
                />
                <Filter className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              </div>
            )}
            {selectedIds.size > 0 && actions && (
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full">
                  {selectedIds.size} selected
                </span>
                {actions(data.filter((item) => selectedIds.has(keyAccessor(item))))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 justify-end">
            {showColumnSelector && (
              <div className="relative">
                <button
                  onClick={() => setShowColumnDropdown(!showColumnDropdown)}
                  className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  <Columns className="h-4 w-4 text-slate-500" />
                  <span>Columns</span>
                </button>

                {showColumnDropdown && (
                  <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-200 rounded-xl shadow-lg z-20 p-2 space-y-1">
                    <div className="px-2 py-1 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Toggle Columns
                    </div>
                    {columns.map((col) => (
                      <label
                        key={col.key}
                        className="flex items-center gap-2 px-2 py-1.5 text-sm text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={visibleColumns.has(col.key)}
                          onChange={() => {
                            const newCols = new Set(visibleColumns)
                            if (newCols.has(col.key)) {
                              if (newCols.size > 1) newCols.delete(col.key)
                            } else {
                              newCols.add(col.key)
                            }
                            setVisibleColumns(newCols)
                          }}
                          className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                        />
                        <span className="truncate">{col.header}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            )}

            {showExport && (
              <button
                onClick={handleExportCSV}
                className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors"
                title="Export to CSV"
              >
                <Download className="h-4 w-4 text-slate-500" />
                <span className="hidden sm:inline">Export</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            {caption && <caption className="sr-only">{caption}</caption>}
            <thead
              className={cn(
                'bg-slate-50 text-slate-700 text-xs font-semibold uppercase tracking-wider border-b border-slate-200',
                stickyHeader && 'sticky top-0 z-10'
              )}
            >
              <tr>
                {selectable && (
                  <th
                    className={cn(
                      'px-4 py-3 font-medium w-12',
                      stickyHeader && 'sticky left-0 bg-slate-50 z-20'
                    )}
                    scope="col"
                  >
                    <input
                      ref={selectAllCheckboxRef}
                      type="checkbox"
                      checked={allSelected}
                      onChange={handleSelectAll}
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      aria-label="Select all rows"
                    />
                  </th>
                )}

                {activeColumns.map((column) => (
                  <th
                    key={column.key}
                    scope="col"
                    className={cn(
                      'px-4 py-3 font-medium',
                      column.sticky === 'left' && 'sticky left-0 bg-slate-50 z-20',
                      column.sticky === 'right' && 'sticky right-0 bg-slate-50 z-20',
                      column.width && `w-[${column.width}]`,
                      column.minWidth && `min-w-[${column.minWidth}]`,
                      sortable && column.sortable !== false && 'cursor-pointer hover:bg-slate-100 select-none',
                      column.className
                    )}
                    onClick={() => column.sortable !== false && handleSort(column.key)}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="truncate">{column.header}</span>
                      {sortable && column.sortable !== false && sort?.key === column.key && (
                        <span className="text-indigo-600">
                          {sort.direction === 'asc' ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </span>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200 text-sm text-slate-700">
              {loading ? (
                <tr>
                  <td
                    colSpan={activeColumns.length + (selectable ? 1 : 0)}
                    className="px-4 py-8 text-center"
                  >
                    <div className="flex justify-center items-center space-x-2">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600"></div>
                      <span className="text-slate-500 font-medium">Loading data...</span>
                    </div>
                  </td>
                </tr>
              ) : paginatedData.length === 0 ? (
                <tr>
                  <td
                    colSpan={activeColumns.length + (selectable ? 1 : 0)}
                    className="px-4 py-12 text-center text-slate-500"
                  >
                    {emptyMessage}
                  </td>
                </tr>
              ) : (
                paginatedData.map((item, index) => {
                  const id = keyAccessor(item)
                  const isSelected = selectedIds.has(id)
                  const customRowClass = rowClassName ? rowClassName(item) : ''

                  return (
                    <tr
                      key={id}
                      className={cn(
                        'transition-colors',
                        hoverable && 'hover:bg-slate-50/80',
                        striped && index % 2 === 1 && 'bg-slate-50/50',
                        isSelected && 'bg-indigo-50/50 hover:bg-indigo-50',
                        customRowClass
                      )}
                    >
                      {selectable && (
                        <td className="px-4 py-3 w-12">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleSelectRow(item)}
                            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                            aria-label={`Select row ${index + 1}`}
                          />
                        </td>
                      )}

                      {activeColumns.map((column) => (
                        <td
                          key={column.key}
                          className={cn(
                            'px-4 py-3',
                            compact ? 'py-2' : 'py-3.5',
                            column.sticky === 'left' && 'sticky left-0 bg-white z-10',
                            column.sticky === 'right' && 'sticky right-0 bg-white z-10',
                            column.className
                          )}
                        >
                          {column.accessor(item)}
                        </td>
                      ))}
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination footer */}
        {pagination && !loading && sortedData.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 bg-slate-50 border-t border-slate-200 text-sm text-slate-600">
            <div className="flex items-center gap-2">
              <span>Rows per page:</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value))
                  setPage(1)
                }}
                className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {pageSizeOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              <span className="text-slate-400">|</span>
              <span>
                Showing {(page - 1) * pageSize + 1} to{' '}
                {Math.min(page * pageSize, sortedData.length)} of {sortedData.length} entries
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="font-medium">
                Page {page} of {totalPages || 1}
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="p-2 border border-slate-200 rounded-lg bg-white hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  aria-label="Previous page"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  className="p-2 border border-slate-200 rounded-lg bg-white hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  aria-label="Next page"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
