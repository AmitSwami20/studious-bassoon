import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from 'react'
import { X, CheckCircle, AlertCircle, Info, Loader2 } from 'lucide-react'

export type ToastType = 'success' | 'error' | 'warning' | 'info' | 'loading'

export interface Toast {
  id: string
  type: ToastType
  title: string
  message?: string
  duration?: number
  action?: { label: string; onClick: () => void }
}

export interface ToastContextValue {
  toasts: Toast[]
  toast: (toast: Omit<Toast, 'id'>) => string
  dismiss: (id: string) => void
  success: (title: string, message?: string, duration?: number) => string
  error: (title: string, message?: string, duration?: number) => string
  warning: (title: string, message?: string, duration?: number) => string
  info: (title: string, message?: string, duration?: number) => string
  loading: (title: string, message?: string) => string
  promise: <T>(
    actionPromise: Promise<T>,
    msgs: {
      loading: string
      success: string | ((data: T) => string)
      error: string | ((err: Error) => string)
    }
  ) => Promise<T>
}

const ToastContext = createContext<ToastContextValue | null>(null)

const DEFAULT_DURATION = 5000

function generateId() {
  return Math.random().toString(36).slice(2, 10)
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const addToast = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = generateId()
    const newToast: Toast = { ...toast, id }
    setToasts((prev) => [...prev, newToast])

    if (toast.duration !== 0 && toast.type !== 'loading') {
      const duration = toast.duration ?? DEFAULT_DURATION
      setTimeout(() => dismiss(id), duration)
    }

    return id
  }, [dismiss])

  const success = useCallback((title: string, message?: string, duration?: number) => {
    return addToast({ type: 'success', title, message, duration })
  }, [addToast])

  const error = useCallback((title: string, message?: string, duration?: number) => {
    return addToast({ type: 'error', title, message, duration })
  }, [addToast])

  const warning = useCallback((title: string, message?: string, duration?: number) => {
    return addToast({ type: 'warning', title, message, duration })
  }, [addToast])

  const info = useCallback((title: string, message?: string, duration?: number) => {
    return addToast({ type: 'info', title, message, duration })
  }, [addToast])

  const loading = useCallback((title: string, message?: string) => {
    return addToast({ type: 'loading', title, message, duration: 0 })
  }, [addToast])

  const promise = useCallback(
    async <T,>(
      actionPromise: Promise<T>,
      msgs: {
        loading: string
        success: string | ((data: T) => string)
        error: string | ((err: Error) => string)
      }
    ): Promise<T> => {
      const loadingId = loading(msgs.loading)
      try {
        const data = await actionPromise
        dismiss(loadingId)
        const msg = typeof msgs.success === 'function' ? msgs.success(data) : msgs.success
        success(msg)
        return data
      } catch (err) {
        dismiss(loadingId)
        const msg = typeof msgs.error === 'function' ? msgs.error(err as Error) : msgs.error
        error(msg)
        throw err
      }
    },
    [loading, success, error, dismiss]
  )

  const value: ToastContextValue = {
    toasts,
    toast: addToast,
    dismiss,
    success,
    error,
    warning,
    info,
    loading,
    promise,
  }

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  )
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext)
  if (!ctx) {
    throw new Error('useToast must be used inside ToastProvider')
  }
  return ctx
}

function ToastContainer({ toasts, onDismiss }: { toasts: Toast[]; onDismiss: (id: string) => void }) {
  const icons = {
    success: <CheckCircle className="h-5 w-5 text-emerald-500" />,
    error: <AlertCircle className="h-5 w-5 text-rose-500" />,
    warning: <AlertCircle className="h-5 w-5 text-amber-500" />,
    info: <Info className="h-5 w-5 text-sky-500" />,
    loading: <Loader2 className="h-5 w-5 text-indigo-500 animate-spin" />,
  }

  const bgColors = {
    success: 'bg-emerald-50 border-emerald-200 dark:bg-emerald-900/20 dark:border-emerald-800',
    error: 'bg-rose-50 border-rose-200 dark:bg-rose-900/20 dark:border-rose-800',
    warning: 'bg-amber-50 border-amber-200 dark:bg-amber-900/20 dark:border-amber-800',
    info: 'bg-sky-50 border-sky-200 dark:bg-sky-900/20 dark:border-sky-800',
    loading: 'bg-indigo-50 border-indigo-200 dark:bg-indigo-900/20 dark:border-indigo-800',
  }

  const textColors = {
    success: 'text-emerald-800 dark:text-emerald-200',
    error: 'text-rose-800 dark:text-rose-200',
    warning: 'text-amber-800 dark:text-amber-200',
    info: 'text-sky-800 dark:text-sky-200',
    loading: 'text-indigo-800 dark:text-indigo-200',
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 sm:max-w-sm pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-start gap-3 rounded-2xl border px-4 py-3 shadow-xl transition-all animate-in slide-in-from-right-full ${
            bgColors[toast.type]
          }`}
        >
          <div className="flex-shrink-0 mt-0.5">{icons[toast.type]}</div>
          <div className="flex-1 min-w-0">
            <p className={`font-medium ${textColors[toast.type]}`}>{toast.title}</p>
            {toast.message && (
              <p className="mt-0.5 text-sm opacity-80">{toast.message}</p>
            )}
            {toast.action && (
              <button
                type="button"
                onClick={() => { toast.action?.onClick(); onDismiss(toast.id); }}
                className="mt-2 text-sm font-medium underline hover:no-underline"
              >
                {toast.action.label}
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            className="flex-shrink-0 opacity-50 hover:opacity-100 transition-opacity"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  )
}
