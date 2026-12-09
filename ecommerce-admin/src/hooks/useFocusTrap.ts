import { useEffect, useRef, useCallback } from 'react'

/**
 * Focus trap hook for modals, drawers, and other overlay components.
 * Traps focus within the container and restores focus to trigger element on close.
 */
export function useFocusTrap(
  isActive: boolean,
  options: {
    onDeactivate?: () => void
    clickOutsideDeactivates?: boolean
    escapeDeactivates?: boolean
  } = {}
) {
  const containerRef = useRef<HTMLDivElement>(null)
  const previousActiveElement = useRef<HTMLElement | null>(null)
  const { onDeactivate, clickOutsideDeactivates = true, escapeDeactivates = true } = options

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!isActive || !containerRef.current) return

      if (e.key === 'Escape' && escapeDeactivates) {
        onDeactivate?.()
        return
      }

      if (e.key === 'Tab') {
        const focusableElements = containerRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"]), [contenteditable="true"]'
        )

        const firstElement = focusableElements[0]
        const lastElement = focusableElements[focusableElements.length - 1]

        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            e.preventDefault()
            lastElement?.focus()
          }
        } else {
          if (document.activeElement === lastElement) {
            e.preventDefault()
            firstElement?.focus()
          }
        }
      }
    },
    [isActive, escapeDeactivates, onDeactivate]
  )

  const handleClickOutside = useCallback(
    (e: MouseEvent) => {
      if (!isActive || !clickOutsideDeactivates) return
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        onDeactivate?.()
      }
    },
    [isActive, clickOutsideDeactivates, onDeactivate]
  )

  useEffect(() => {
    if (isActive) {
      previousActiveElement.current = document.activeElement as HTMLElement

      // Focus first focusable element
      setTimeout(() => {
        const focusableElements = containerRef.current?.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"]), [contenteditable="true"]'
        )
        focusableElements?.[0]?.focus()
      }, 0)

      document.addEventListener('keydown', handleKeyDown)
      document.addEventListener('mousedown', handleClickOutside)
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
      // Restore focus to trigger element
      previousActiveElement.current?.focus()
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('mousedown', handleClickOutside)
      document.body.style.overflow = ''
    }
  }, [isActive, handleKeyDown, handleClickOutside])

  return containerRef
}

/**
 * Hook for managing focus within a component without trapping (e.g., for menus, dropdowns)
 */
export function useFocusManagement() {
  const containerRef = useRef<HTMLDivElement>(null)

  const focusFirst = useCallback(() => {
    const focusable = containerRef.current?.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    )
    focusable?.[0]?.focus()
  }, [])

  const focusLast = useCallback(() => {
    const focusable = containerRef.current?.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    )
    focusable?.[focusable.length - 1]?.focus()
  }, [])

  const focusByIndex = useCallback((index: number) => {
    const focusable = containerRef.current?.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    )
    focusable?.[index]?.focus()
  }, [])

  return { containerRef, focusFirst, focusLast, focusByIndex }
}

/**
 * Hook for keyboard navigation in lists/grids
 */
export function useKeyboardNavigation<T extends HTMLElement = HTMLElement>(
  items: T[],
  options: {
    orientation?: 'horizontal' | 'vertical' | 'both'
    loop?: boolean
    onSelect?: (index: number) => void
  } = {}
) {
  const { orientation = 'vertical', loop = false, onSelect } = options
  const currentIndex = 0

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const maxIndex = items.length - 1
    let newIndex = currentIndex

    switch (e.key) {
      case 'ArrowDown':
        if (orientation === 'vertical' || orientation === 'both') {
          e.preventDefault()
          newIndex = currentIndex < maxIndex ? currentIndex + 1 : loop ? 0 : currentIndex
        }
        break
      case 'ArrowUp':
        if (orientation === 'vertical' || orientation === 'both') {
          e.preventDefault()
          newIndex = currentIndex > 0 ? currentIndex - 1 : loop ? maxIndex : currentIndex
        }
        break
      case 'ArrowRight':
        if (orientation === 'horizontal' || orientation === 'both') {
          e.preventDefault()
          newIndex = currentIndex < maxIndex ? currentIndex + 1 : loop ? 0 : currentIndex
        }
        break
      case 'ArrowLeft':
        if (orientation === 'horizontal' || orientation === 'both') {
          e.preventDefault()
          newIndex = currentIndex > 0 ? currentIndex - 1 : loop ? maxIndex : currentIndex
        }
        break
      case 'Home':
        e.preventDefault()
        newIndex = 0
        break
      case 'End':
        e.preventDefault()
        newIndex = maxIndex
        break
      case 'Enter':
      case ' ':
        e.preventDefault()
        onSelect?.(currentIndex)
        break
    }

    if (newIndex !== currentIndex) {
      items[newIndex]?.focus()
    }
  }

  return { handleKeyDown }
}