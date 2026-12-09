import { Wifi, WifiOff } from 'lucide-react'

interface RealtimeIndicatorProps {
  isConnected: boolean
  className?: string
  showLabel?: boolean
  size?: 'sm' | 'md' | 'lg'
}

export function RealtimeIndicator({
  isConnected,
  className = '',
  showLabel = true,
  size = 'md',
}: RealtimeIndicatorProps) {
  const sizes = {
    sm: { icon: 'h-3.5 w-3.5', gap: 'gap-1', text: 'text-xs', padding: 'px-2 py-1' },
    md: { icon: 'h-4 w-4', gap: 'gap-1.5', text: 'text-sm', padding: 'px-2.5 py-1.5' },
    lg: { icon: 'h-5 w-5', gap: 'gap-2', text: 'text-base', padding: 'px-3 py-2' },
  }

  const s = sizes[size]

  return (
    <span
      className={`inline-flex items-center ${s.gap} rounded-full ${className} transition-colors`}
      role="status"
      aria-live="polite"
    >
      <span
        className={`flex items-center justify-center ${s.icon} transition-colors ${
          isConnected
            ? 'text-emerald-500 dark:text-emerald-400'
            : 'text-rose-500 dark:text-rose-400'
        }`}
        aria-hidden="true"
      >
        {isConnected ? <Wifi className="h-full w-full" /> : <WifiOff className="h-full w-full" />}
      </span>
      {showLabel && (
        <span
          className={`font-medium ${s.text} ${s.padding} transition-colors ${
            isConnected
              ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-900/20'
              : 'text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-900/20'
          }`}
        >
          {isConnected ? 'Live' : 'Offline'}
        </span>
      )}
    </span>
  )
}

/**
 * Simple dot indicator for compact spaces (e.g., header)
 */
export function RealtimeDot({
  isConnected,
  className = '',
  tooltip = true,
}: {
  isConnected: boolean
  className?: string
  tooltip?: boolean
}) {
  return (
    <span
      className={`relative inline-flex h-2 w-2 rounded-full transition-colors ${className} ${
        isConnected
          ? 'bg-emerald-500 animate-pulse'
          : 'bg-rose-500'
      }`}
      role="status"
      aria-label={tooltip ? (isConnected ? 'Realtime connected' : 'Realtime disconnected') : undefined}
    >
      {tooltip && (
        <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 whitespace-nowrap rounded bg-slate-900 px-2 py-1 text-xs text-white opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          {isConnected ? 'Realtime connected' : 'Realtime disconnected'}
        </span>
      )}
    </span>
  )
}