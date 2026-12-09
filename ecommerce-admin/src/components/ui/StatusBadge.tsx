import { formatLabel, getStatusBadgeClasses } from '../../lib/format'

export function StatusBadge({ status }: { status: string | null | undefined }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${getStatusBadgeClasses(
        status,
      )}`}
    >
      {formatLabel(status)}
    </span>
  )
}
