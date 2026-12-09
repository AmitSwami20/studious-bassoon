export function Skeleton({
  className = '',
  variant = 'rectangular',
  width = '100%',
  height = '1rem',
  animation = 'pulse',
}: {
  className?: string
  variant?: 'text' | 'circular' | 'rectangular'
  width?: string | number
  height?: string | number
  animation?: 'pulse' | 'wave'
}) {
  const baseStyles = 'bg-slate-200 dark:bg-slate-700 rounded'
  const animationClass =
    animation === 'pulse' ? 'animate-pulse' : 'animate-[shimmer_1.5s_infinite]'
  const variantStyles = {
    text: 'rounded',
    circular: 'rounded-full',
    rectangular: 'rounded-xl',
  }

  return (
    <div
      className={`${baseStyles} ${variantStyles[variant]} ${animationClass} ${className}`}
      style={{ width, height }}
      aria-hidden="true"
    />
  )
}

export function SkeletonText({ lines = 3, className = '', width = '100%' }: { lines?: number; className?: string; width?: string | number }) {
  return (
    <div className={className} style={{ width }} aria-hidden="true">
      <div className="space-y-2">
        {Array.from({ length: lines }).map((_, i) => (
          <Skeleton
            key={i}
            variant="text"
            width={i === lines - 1 ? '60%' : '100%'}
            height="1rem"
          />
        ))}
      </div>
    </div>
  )
}

export function SkeletonCard({
  className = '',
  showImage = true,
  showAction = true,
}: {
  className?: string
  showImage?: boolean
  showAction?: boolean
}) {
  return (
    <div className={`rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs ${className}`} aria-hidden="true">
      {showImage && (
        <Skeleton className="h-16 w-full rounded-xl mb-4" variant="rectangular" />
      )}
      <SkeletonText lines={3} />
      {showAction && (
        <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3">
          <Skeleton className="h-8 w-20" variant="rectangular" />
          <Skeleton className="h-8 w-20" variant="rectangular" />
        </div>
      )}
    </div>
  )
}

export function SkeletonKPI({ className = '' }: { className?: string }) {
  return (
    <div className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs ${className}`} aria-hidden="true">
      <div className="flex items-center justify-between">
        <SkeletonText lines={1} width="60%" />
        <Skeleton className="h-9 w-9 rounded-xl" variant="circular" />
      </div>
      <Skeleton className="mt-2 h-8 w-3/4 rounded" variant="text" />
      <Skeleton className="mt-1 h-4 w-1/2 rounded" variant="text" />
    </div>
  )
}

export function SkeletonTable({
  rows = 5,
  columns = 6,
  className = '',
  stickyFirstColumn = false,
}: {
  rows?: number
  columns?: number
  className?: string
  stickyFirstColumn?: boolean
}) {
  return (
    <div className={`overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs ${className}`} aria-hidden="true">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>
              {Array.from({ length: columns }).map((_, colIdx) => (
                <th
                  key={colIdx}
                  className={`px-4 py-3 ${stickyFirstColumn && colIdx === 0 ? 'sticky left-0 bg-slate-50 z-10' : ''}`}
                >
                  <Skeleton variant="text" width="80%" height="0.75rem" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {Array.from({ length: rows }).map((_, rowIdx) => (
              <tr key={rowIdx}>
                {Array.from({ length: columns }).map((_, colIdx) => (
                  <td
                    key={colIdx}
                    className={`px-4 py-3 ${stickyFirstColumn && colIdx === 0 ? 'sticky left-0 bg-white z-10 font-semibold' : ''}`}
                  >
                    <Skeleton
                      variant="text"
                      width={colIdx === 0 ? '70%' : '90%'}
                      height="1rem"
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function SkeletonDashboard({ className = '' }: { className?: string }) {
  return (
    <div className={`space-y-6 ${className}`} aria-hidden="true">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <SkeletonKPI key={i} />
        ))}
      </div>

      {/* Revenue Chart + Status Breakdown */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <SkeletonText lines={1} width="40%" />
            <SkeletonText lines={1} width="30%" />
          </div>
          <Skeleton className="h-64 w-full rounded-xl" variant="rectangular" />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <SkeletonText lines={1} width="50%" className="mb-4" />
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center justify-between">
                <Skeleton className="h-6 w-20 rounded-full" variant="circular" />
                <Skeleton className="h-5 w-12 rounded" variant="text" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders + Low Stock */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <SkeletonText lines={1} width="30%" />
            <Skeleton className="h-6 w-24 rounded" variant="text" />
          </div>
          <div className="divide-y divide-slate-100">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div className="min-w-0">
                  <Skeleton className="truncate h-4 w-48 rounded" variant="text" />
                  <Skeleton className="mt-1 h-3 w-32 rounded" variant="text" />
                </div>
                <div className="flex items-center gap-3">
                  <Skeleton className="h-5 w-16 rounded-full" variant="circular" />
                  <Skeleton className="h-5 w-20 rounded" variant="text" />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="mb-4 flex items-center justify-between">
            <SkeletonText lines={1} width="40%" />
            <Skeleton className="h-5 w-16 rounded" variant="text" />
          </div>
          <div className="divide-y divide-slate-100">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="flex items-center justify-between gap-2 py-2.5">
                <div className="min-w-0">
                  <Skeleton className="truncate h-4 w-40 rounded" variant="text" />
                  <Skeleton className="mt-1 h-3 w-24 rounded" variant="text" />
                </div>
                <Skeleton className="h-5 w-20 rounded-full" variant="circular" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
