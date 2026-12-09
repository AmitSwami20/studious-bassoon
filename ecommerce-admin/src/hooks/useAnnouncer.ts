import { useCallback, useEffect, useRef, useState } from 'react'

type Politeness = 'polite' | 'assertive' | 'off'

interface AnnouncerOptions {
  politeness?: Politeness
  delay?: number
}

/**
 * Live region announcer for screen readers.
 * Use for announcing dynamic changes like toast notifications, loading states, errors, etc.
 */
export function useAnnouncer() {
  const [announcerId] = useState(() => `announcer-${Math.random().toString(36).slice(2, 9)}`)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const announce = useCallback(
    (message: string, options: AnnouncerOptions = {}) => {
      const { politeness = 'polite', delay = 100 } = options

      // Clear any pending announcement
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }

      // Delay to ensure the live region is ready
      timeoutRef.current = setTimeout(() => {
        const announcer = document.getElementById(announcerId)
        if (announcer) {
          announcer.setAttribute('aria-live', politeness)
          // Clear first to ensure re-announcement for same message
          announcer.textContent = ''
          // Use requestAnimationFrame to ensure the clear is processed
          requestAnimationFrame(() => {
            announcer.textContent = message
          })
        }
      }, delay)
    },
    [announcerId]
  )

  // Create the live region element on mount
  useEffect(() => {
    const announcer = document.createElement('div')
    announcer.id = announcerId
    announcer.setAttribute('role', 'status')
    announcer.setAttribute('aria-live', 'polite')
    announcer.setAttribute('aria-atomic', 'true')
    announcer.style.position = 'absolute'
    announcer.style.width = '1px'
    announcer.style.height = '1px'
    announcer.style.padding = '0'
    announcer.style.margin = '-1px'
    announcer.style.overflow = 'hidden'
    announcer.style.clip = 'rect(0, 0, 0, 0)'
    announcer.style.whiteSpace = 'nowrap'
    announcer.style.border = '0'

    document.body.appendChild(announcer)

    return () => {
      document.body.removeChild(announcer)
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [announcerId])

  return { announce }
}

/**
 * Convenience hook that combines announcer with common patterns
 */
export function useScreenReaderAnnouncer() {
  const { announce } = useAnnouncer()

  const announceLoading = useCallback(
    (what: string) => announce(`Loading ${what}`),
    [announce]
  )

  const announceLoaded = useCallback(
    (what: string, count?: number) => {
      if (count !== undefined) {
        announce(`${count} ${what} loaded`)
      } else {
        announce(`${what} loaded`)
      }
    },
    [announce]
  )

  const announceError = useCallback(
    (what: string, error?: string) => {
      if (error) {
        announce(`Error loading ${what}: ${error}`, { politeness: 'assertive' })
      } else {
        announce(`Error loading ${what}`, { politeness: 'assertive' })
      }
    },
    [announce]
  )

  const announceSuccess = useCallback(
    (action: string, what?: string) => {
      if (what) {
        announce(`${what} ${action} successfully`)
      } else {
        announce(`${action} successful`)
      }
    },
    [announce]
  )

  const announceDeleted = useCallback(
    (what: string) => announce(`${what} deleted`),
    [announce]
  )

  const announceSaved = useCallback(
    (what: string) => announce(`${what} saved`),
    [announce]
  )

  const announcePageChange = useCallback(
    (pageName: string) => announce(`${pageName} page loaded`),
    [announce]
  )

  return {
    announce,
    announceLoading,
    announceLoaded,
    announceError,
    announceSuccess,
    announceDeleted,
    announceSaved,
    announcePageChange,
  }
}

/**
 * Hook for announcing route/page changes automatically
 */
export function useRouteAnnouncer(pageName: string, deps: unknown[] = []) {
  const { announcePageChange } = useScreenReaderAnnouncer()

  useEffect(() => {
    announcePageChange(pageName)
  }, [announcePageChange, pageName, ...deps])
}

/**
 * Hook for announcing mutation results (create, update, delete)
 */
export function useMutationAnnouncer() {
  const { announceSuccess, announceError, announceDeleted } = useScreenReaderAnnouncer()

  const announceCreate = useCallback(
    (resource: string) => announceSuccess('created', resource),
    [announceSuccess]
  )

  const announceUpdate = useCallback(
    (resource: string) => announceSuccess('updated', resource),
    [announceSuccess]
  )

  const announceDelete = useCallback(
    (resource: string) => announceDeleted(resource),
    [announceDeleted]
  )

  const announceErrorWithContext = useCallback(
    (action: string, resource: string, error?: string) =>
      announceError(`${action} ${resource}`, error),
    [announceError]
  )

  return {
    announceCreate,
    announceUpdate,
    announceDelete,
    announceError: announceErrorWithContext,
  }
}
