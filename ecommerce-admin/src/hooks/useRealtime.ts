import { useEffect, useRef, useState, useCallback } from 'react'
import type { RealtimeChannel, RealtimePostgresChangesPayload } from '@supabase/supabase-js'
import { getSupabaseClient } from '../lib/supabase'

export interface RealtimeConfig {
  table: string
  schema?: string
  event?: 'INSERT' | 'UPDATE' | 'DELETE' | '*'
  filter?: string
}

export interface RealtimeEvent<T = any> {
  eventType: 'INSERT' | 'UPDATE' | 'DELETE'
  new: T | null
  old: T | null
}

interface UseRealtimeReturn<T> {
  events: RealtimeEvent<T>[]
  isConnected: boolean
  error: Error | null
  subscribe: (config: RealtimeConfig) => () => void
  clearEvents: () => void
}

/**
 * Hook for managing Supabase Realtime subscriptions
 */
export function useRealtime<T = any>(): UseRealtimeReturn<T> {
  const [events, setEvents] = useState<RealtimeEvent<T>[]>([])
  const [isConnected, setIsConnected] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const channelRef = useRef<RealtimeChannel | null>(null)

  const subscribe = useCallback((config: RealtimeConfig) => {
    const {
      table,
      schema = 'public',
      event = '*',
      filter,
    } = config

    let supabase: any
    try {
      supabase = getSupabaseClient()
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Supabase client error'))
      return () => {}
    }

    // Clean up existing channel
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current)
    }

    const channelName = `realtime:${schema}:${table}:${event}:${Date.now()}`

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event,
          schema,
          table,
          filter,
        },
        (payload: RealtimePostgresChangesPayload<Record<string, any>>) => {
          const realtimeEvent: RealtimeEvent<T> = {
            eventType: payload.eventType as 'INSERT' | 'UPDATE' | 'DELETE',
            new: (payload.new as T) ?? null,
            old: (payload.old as T) ?? null,
          }

          setEvents((prev) => [...prev, realtimeEvent])
        }
      )
      .subscribe((status: string) => {
        if (status === 'SUBSCRIBED') {
          setIsConnected(true)
          setError(null)
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
          setIsConnected(false)
          setError(new Error(`Realtime connection ${status.toLowerCase()}`))
        }
      })

    channelRef.current = channel

    // Return unsubscribe function
    return () => {
      try {
        supabase.removeChannel(channel)
      } catch {}
      if (channelRef.current === channel) {
        channelRef.current = null
        setIsConnected(false)
      }
    }
  }, [])

  const clearEvents = useCallback(() => {
    setEvents([])
  }, [])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (channelRef.current) {
        try {
          const supabase = getSupabaseClient()
          supabase.removeChannel(channelRef.current)
        } catch {}
        channelRef.current = null
      }
    }
  }, [])

  return {
    events,
    isConnected,
    error,
    subscribe,
    clearEvents,
  }
}

/**
 * Hook for subscribing to a specific table with automatic reconnection
 */
export function useTableSubscription<T = any>(
  table: string,
  options: {
    event?: 'INSERT' | 'UPDATE' | 'DELETE' | '*'
    filter?: string
    enabled?: boolean
    onInsert?: (newRecord: T) => void
    onUpdate?: (newRecord: T, oldRecord: T) => void
    onDelete?: (oldRecord: T) => void
  } = {}
) {
  const {
    event = '*',
    filter,
    enabled = true,
  } = options

  const { subscribe, isConnected, error, clearEvents } = useRealtime<T>()

  useEffect(() => {
    if (!enabled) return

    const unsubscribe = subscribe({
      table,
      event,
      filter,
    })

    return () => {
      unsubscribe()
    }
  }, [subscribe, table, event, filter, enabled])

  return { isConnected, error, clearEvents }
}

/**
 * Hook for optimistic updates with realtime sync
 */
export function useOptimisticRealtime<T extends { id: string }>(
  table: string,
  initialData: T[],
  options: {
    onInsert?: (newRecord: T) => void
    onUpdate?: (newRecord: T, oldRecord: T) => void
    onDelete?: (id: string) => void
  } = {}
) {
  const [data, setData] = useState<T[]>(initialData)
  const { subscribe, isConnected, error } = useRealtime<T>()

  useEffect(() => {
    const unsubscribe = subscribe({
      table,
      event: '*',
    })

    return () => {
      unsubscribe()
    }
  }, [subscribe, table])

  const optimisticInsert = useCallback((newRecord: T) => {
    setData((prev) => [newRecord, ...prev])
    options.onInsert?.(newRecord)
  }, [options])

  const optimisticUpdate = useCallback((updatedRecord: T) => {
    setData((prev) => prev.map((item) => (item.id === updatedRecord.id ? updatedRecord : item)))
    const oldRecord = data.find((item) => item.id === updatedRecord.id)
    if (oldRecord) {
      options.onUpdate?.(updatedRecord, oldRecord)
    }
  }, [data, options])

  const optimisticDelete = useCallback((id: string) => {
    setData((prev) => prev.filter((item) => item.id !== id))
    options.onDelete?.(id)
  }, [options])

  return {
    data,
    setData,
    isConnected,
    error,
    optimisticInsert,
    optimisticUpdate,
    optimisticDelete,
  }
}
