import { useEffect, useState, useCallback } from 'react'

// Breakpoint values matching Tailwind's defaults
export const breakpoints = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
} as const

export type Breakpoint = keyof typeof breakpoints

interface UseMobileReturn {
  isMobile: boolean
  isTablet: boolean
  isDesktop: boolean
  width: number
  height: number
  breakpoint: Breakpoint
  isTouch: boolean
  orientation: 'portrait' | 'landscape'
  onResize: () => void
}

export function useMobile(): UseMobileReturn {
  const [dimensions, setDimensions] = useState(() => {
    if (typeof window !== 'undefined') {
      return {
        width: window.innerWidth,
        height: window.innerHeight,
      }
    }
    return { width: 1024, height: 768 }
  })

  const [isTouch, setIsTouch] = useState(() => {
    if (typeof window !== 'undefined') {
      return (
        'ontouchstart' in window ||
        navigator.maxTouchPoints > 0 ||
        // @ts-ignore
        navigator.msMaxTouchPoints > 0
      )
    }
    return false
  })

  const getBreakpoint = useCallback((width: number): Breakpoint => {
    if (width < breakpoints.sm) return 'sm'
    if (width < breakpoints.md) return 'md'
    if (width < breakpoints.lg) return 'lg'
    if (width < breakpoints.xl) return 'xl'
    return '2xl'
  }, [])

  const onResize = useCallback(() => {
    setDimensions({
      width: window.innerWidth,
      height: window.innerHeight,
    })
    setIsTouch(
      'ontouchstart' in window ||
        navigator.maxTouchPoints > 0 ||
        // @ts-ignore
        navigator.msMaxTouchPoints > 0
    )
  }, [])

  useEffect(() => {
    window.addEventListener('resize', onResize)
    window.addEventListener('orientationchange', onResize)
    return () => {
      window.removeEventListener('resize', onResize)
      window.removeEventListener('orientationchange', onResize)
    }
  }, [onResize])

  const breakpoint = getBreakpoint(dimensions.width)
  const isMobile = dimensions.width < breakpoints.md
  const isTablet = dimensions.width >= breakpoints.md && dimensions.width < breakpoints.lg
  const isDesktop = dimensions.width >= breakpoints.lg
  const orientation = dimensions.height > dimensions.width ? 'portrait' : 'landscape'

  return {
    isMobile,
    isTablet,
    isDesktop,
    width: dimensions.width,
    height: dimensions.height,
    breakpoint,
    isTouch,
    orientation,
    onResize,
  }
}

/**
 * Hook for media query matching
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia(query).matches
    }
    return false
  })

  useEffect(() => {
    if (typeof window === 'undefined') return

    const mediaQuery = window.matchMedia(query)
    const handler = (e: MediaQueryListEvent) => setMatches(e.matches)

    mediaQuery.addEventListener('change', handler)
    return () => mediaQuery.removeEventListener('change', handler)
  }, [query])

  return matches
}

/**
 * Predefined media query hooks
 */
export const useIsMobile = () => useMediaQuery(`(max-width: ${breakpoints.md - 1}px)`)
export const useIsTablet = () =>
  useMediaQuery(
    `(min-width: ${breakpoints.md}px) and (max-width: ${breakpoints.lg - 1}px)`
  )
export const useIsDesktop = () => useMediaQuery(`(min-width: ${breakpoints.lg}px)`)
export const useIsTouch = () => useMediaQuery('(pointer: coarse)')
export const usePrefersReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)')
export const usePrefersDarkMode = () => useMediaQuery('(prefers-color-scheme: dark)')
export const usePrefersHighContrast = () => useMediaQuery('(prefers-contrast: more)')

/**
 * Hook for detecting available screen space for dropdowns/modals
 */
export function useAvailableSpace(anchorRef: React.RefObject<HTMLElement>) {
  const [space, setSpace] = useState({ top: 0, bottom: 0, left: 0, right: 0 })

  useEffect(() => {
    const updateSpace = () => {
      if (!anchorRef.current) return
      const rect = anchorRef.current.getBoundingClientRect()
      setSpace({
        top: rect.top,
        bottom: window.innerHeight - rect.bottom,
        left: rect.left,
        right: window.innerWidth - rect.right,
      })
    }

    updateSpace()
    window.addEventListener('resize', updateSpace)
    window.addEventListener('scroll', updateSpace, true)
    return () => {
      window.removeEventListener('resize', updateSpace)
      window.removeEventListener('scroll', updateSpace, true)
    }
  }, [anchorRef])

  return space
}