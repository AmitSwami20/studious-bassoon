import * as React from 'react'
import { useMemo, useState, useCallback } from 'react'
import type { ReactNode, UIEvent, CSSProperties } from 'react'

interface UseVirtualScrollOptions {
  items: unknown[]
  itemHeight: number
  containerHeight: number
  overscan?: number
}

interface VirtualItem<T> {
  index: number
  start: number
  end: number
  data: T
}

export function useVirtualScroll<T>(options: UseVirtualScrollOptions) {
  const { items, itemHeight, containerHeight, overscan = 5 } = options
  const [scrollTop, setScrollTop] = useState(0)

  const visibleRange = useMemo(() => {
    const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan)
    const endIndex = Math.min(
      items.length - 1,
      Math.ceil((scrollTop + containerHeight) / itemHeight) + overscan
    )
    return { startIndex, endIndex }
  }, [scrollTop, itemHeight, containerHeight, overscan, items.length])

  const virtualItems = useMemo(() => {
    const result: VirtualItem<T>[] = []
    for (let i = visibleRange.startIndex; i <= visibleRange.endIndex; i++) {
      result.push({
        index: i,
        start: i * itemHeight,
        end: (i + 1) * itemHeight,
        data: items[i] as T,
      })
    }
    return result
  }, [visibleRange, items, itemHeight])

  const totalHeight = items.length * itemHeight

  const handleScroll = useCallback((e: UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop)
  }, [])

  const scrollToIndex = useCallback((index: number) => {
    setScrollTop(index * itemHeight)
  }, [itemHeight])

  return {
    virtualItems,
    totalHeight,
    handleScroll,
    scrollToIndex,
    visibleRange,
  }
}

export function useDynamicVirtualScroll<T>(options: {
  items: unknown[]
  containerHeight: number
  overscan?: number
  estimatedItemHeight?: number
}) {
  const { items, containerHeight, overscan = 5, estimatedItemHeight = 50 } = options
  const [itemHeights, setItemHeights] = useState<Map<number, number>>(new Map())
  const [scrollTop, setScrollTop] = useState(0)

  const prefixHeights = useMemo(() => {
    const heights: number[] = [0]
    for (let i = 0; i < items.length; i++) {
      heights.push(heights[i] + (itemHeights.get(i) || estimatedItemHeight))
    }
    return heights
  }, [items.length, itemHeights, estimatedItemHeight])

  const totalHeight = prefixHeights[prefixHeights.length - 1]

  const visibleRange = useMemo(() => {
    let startIndex = 0
    let endIndex = items.length - 1

    let low = 0
    let high = items.length - 1
    while (low <= high) {
      const mid = Math.floor((low + high) / 2)
      if (prefixHeights[mid + 1] > scrollTop) {
        high = mid - 1
      } else {
        low = mid + 1
      }
    }
    startIndex = Math.max(0, low - overscan)

    const scrollBottom = scrollTop + containerHeight
    low = 0
    high = items.length - 1
    while (low <= high) {
      const mid = Math.floor((low + high) / 2)
      if (prefixHeights[mid] < scrollBottom) {
        low = mid + 1
      } else {
        high = mid - 1
      }
    }
    endIndex = Math.min(items.length - 1, high + overscan)

    return { startIndex, endIndex }
  }, [scrollTop, containerHeight, overscan, items.length, prefixHeights])

  const virtualItems = useMemo(() => {
    const result: VirtualItem<T>[] = []
    for (let i = visibleRange.startIndex; i <= visibleRange.endIndex; i++) {
      result.push({
        index: i,
        start: prefixHeights[i],
        end: prefixHeights[i + 1],
        data: items[i] as T,
      })
    }
    return result
  }, [visibleRange, items, prefixHeights])

  const measureItem = useCallback((index: number, height: number) => {
    setItemHeights((prev) => {
      const next = new Map(prev)
      if (next.get(index) !== height) {
        next.set(index, height)
        return next
      }
      return prev
    })
  }, [])

  const handleScroll = useCallback((e: UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop)
  }, [])

  const scrollToIndex = useCallback((index: number) => {
    setScrollTop(prefixHeights[index])
  }, [prefixHeights])

  return {
    virtualItems,
    totalHeight,
    handleScroll,
    scrollToIndex,
    visibleRange,
    measureItem,
    itemHeights,
  }
}

export interface VirtualListProps<T> {
  items: T[]
  itemHeight: number
  containerHeight: number
  renderItem: (item: T, index: number) => ReactNode
  overscan?: number
  className?: string
  style?: CSSProperties
  itemKey?: (item: T, index: number) => string
}

export function VirtualList<T>(props: VirtualListProps<T>): ReactNode {
  const {
    items,
    itemHeight,
    containerHeight,
    renderItem,
    overscan = 5,
    className = '',
    style,
    itemKey,
  } = props

  const { virtualItems, totalHeight, handleScroll } = useVirtualScroll<T>({
    items: items as unknown[],
    itemHeight,
    containerHeight,
    overscan,
  })

  return (
    React.createElement(
      'div',
      {
        className: 'relative overflow-auto ' + className,
        style: {
          height: containerHeight,
          ...style,
        },
        onScroll: handleScroll,
      },
      React.createElement(
        'div',
        {
          style: {
            height: totalHeight,
            position: 'relative',
          },
        },
        virtualItems.map((vi) => {
          const item = vi.data as T
          const key = itemKey ? itemKey(item, vi.index) : String(vi.index)
          return React.createElement(
            'div',
            {
              key,
              style: {
                position: 'absolute',
                top: vi.start,
                left: 0,
                right: 0,
                height: itemHeight,
              },
            },
            renderItem(item, vi.index)
          )
        })
      )
    )
  )
}
