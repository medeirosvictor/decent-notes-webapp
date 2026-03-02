/**
 * TanStack Query hooks for the Decent Notes API.
 *
 * These hooks wrap the raw fetch functions from `api.ts` and provide:
 * - Automatic caching (data is stored globally by query key)
 * - Shared state (multiple components using the same key get the same data)
 * - Background refetching (stale data is refreshed automatically)
 * - Optimistic updates with rollback on failure
 *
 * QUERY KEYS (the "cache addresses"):
 *   ['entries', type?] — list of entries, optionally filtered by type
 *   ['entry', id]      — a single entry by ID
 *   ['health']         — server health status
 *
 * When a mutation succeeds, it invalidates the relevant query keys so all
 * components reading that data automatically refetch and stay in sync.
 */

import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryOptions,
} from '@tanstack/react-query'
import {
  loadEntries,
  loadEntry,
  createEntry,
  updateEntry,
  deleteEntry,
  checkServerHealth,
} from './api'
import type { Entry, EntryType } from '@/types'

// ─── Query Key Factory ───────────────────────────────────────────────
// Centralizing keys prevents typos and makes invalidation predictable.

export const queryKeys = {
  entries: (type?: EntryType) => type ? (['entries', type] as const) : (['entries'] as const),
  entry: (id: string) => ['entry', id] as const,
  health: () => ['health'] as const,
}

// ─── Queries (reading data) ──────────────────────────────────────────

/**
 * Fetches a list of entries, optionally filtered by type.
 *
 * Usage:
 *   const { data, isLoading, error } = useEntries('todo')
 *   const { data } = useEntries('note')
 *   const { data } = useEntries()          // all types
 *
 * Components using the same `type` share a single cache entry — so
 * EntriesList and SearchModal both calling useEntries('note') will
 * NOT make duplicate requests.
 *
 * @param type - Optional filter: 'note', 'todo', or 'habit'
 * @param options - Extra TanStack Query options (e.g. `enabled`, `refetchInterval`)
 */
export function useEntries(
  type?: EntryType,
  options?: Partial<UseQueryOptions<Entry[]>>,
) {
  return useQuery<Entry[]>({
    queryKey: queryKeys.entries(type),
    queryFn: async () => {
      const res = await loadEntries(type)
      if (!res.success) throw new Error(res.error || 'Failed to load entries')
      return res.data
    },
    ...options,
  })
}

/**
 * Fetches a single entry by ID.
 *
 * Usage:
 *   const { data: entry, isLoading, error } = useEntry(id)
 *
 * Disabled when `id` is falsy (e.g. before route params resolve).
 *
 * @param id - The entry UUID
 */
export function useEntry(id: string) {
  return useQuery<Entry>({
    queryKey: queryKeys.entry(id),
    queryFn: async () => {
      const res = await loadEntry(id)
      if (!res.success || !res.data.id) throw new Error(res.error || 'Entry not found')
      return res.data
    },
    enabled: !!id,
  })
}

/**
 * Polls server health every 15 seconds.
 *
 * Usage:
 *   const { data } = useServerHealth()
 *   // data = { online: true, time: '2026-02-18T...' }
 */
export function useServerHealth() {
  return useQuery({
    queryKey: queryKeys.health(),
    queryFn: checkServerHealth,
    refetchInterval: 15_000,
  })
}

// ─── Mutations (writing data) ────────────────────────────────────────
//
// Each mutation calls the API, then invalidates the relevant cache keys
// so every component reading that data automatically gets fresh state.
// No manual setState splicing needed.

/**
 * Creates a new entry.
 *
 * Usage:
 *   const create = useCreateEntry()
 *   create.mutate({ type: 'todo', title: 'Buy milk' })
 *   create.mutateAsync(...)  // if you need to await the result
 *   create.isPending         // true while the request is in flight
 */
export function useCreateEntry() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (params: {
      type: EntryType
      title: string
      description?: string
      options?: { isDone?: boolean; isHabit?: boolean }
    }) => createEntry(params.type, params.title, params.description, params.options),

    onSuccess: () => {
      // Invalidate all entry lists so they refetch and include the new entry.
      // This matches any query key starting with 'entries' — so both
      // ['entries', 'todo'] and ['entries', 'note'] get refreshed.
      queryClient.invalidateQueries({ queryKey: ['entries'] })
    },
  })
}

/**
 * Updates an existing entry (title, description, isDone, etc.).
 *
 * Supports **optimistic updates** — the UI updates instantly and rolls
 * back if the server request fails.
 *
 * Usage:
 *   const update = useUpdateEntry()
 *   update.mutate({ id: entry.id, updates: { isDone: true } })
 */
export function useUpdateEntry() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (params: { id: string; updates: Partial<Entry> }) =>
      updateEntry(params.id, params.updates),

    // Optimistic update: immediately apply changes to the cache
    // before the server responds, so the UI feels instant.
    onMutate: async ({ id, updates }) => {
      // Cancel any in-flight refetches so they don't overwrite our optimistic data.
      await queryClient.cancelQueries({ queryKey: ['entries'] })
      await queryClient.cancelQueries({ queryKey: queryKeys.entry(id) })

      // Snapshot current cache state (for rollback if the mutation fails).
      const previousEntry = queryClient.getQueryData<Entry>(queryKeys.entry(id))

      // Optimistically update the single entry cache.
      if (previousEntry) {
        queryClient.setQueryData<Entry>(queryKeys.entry(id), {
          ...previousEntry,
          ...updates,
          updatedAt: new Date().toISOString(),
        })
      }

      // Optimistically update any entry list caches that contain this entry.
      queryClient.setQueriesData<Entry[]>(
        { queryKey: ['entries'] },
        (old) => old?.map((e) => (e.id === id ? { ...e, ...updates } : e)),
      )

      // Return the snapshot so onError can roll back.
      return { previousEntry }
    },

    // If the mutation fails, restore the cache to the snapshot.
    onError: (_err, { id }, context) => {
      if (context?.previousEntry) {
        queryClient.setQueryData(queryKeys.entry(id), context.previousEntry)
      }
      // Refetch lists to restore correct state.
      queryClient.invalidateQueries({ queryKey: ['entries'] })
    },

    // Whether it succeeded or failed, refetch to ensure cache matches the server.
    onSettled: (_data, _error, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['entries'] })
      queryClient.invalidateQueries({ queryKey: queryKeys.entry(id) })
    },
  })
}

/**
 * Deletes an entry by ID.
 *
 * Supports **optimistic deletion** — the entry disappears from the UI
 * immediately and reappears if the server request fails.
 *
 * Usage:
 *   const remove = useDeleteEntry()
 *   remove.mutate(entry.id)
 */
export function useDeleteEntry() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => deleteEntry(id),

    // Optimistic delete: remove from all list caches immediately.
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['entries'] })

      // Snapshot all entry list caches for rollback.
      const previousLists: Record<string, Entry[] | undefined> = {}
      queryClient.getQueriesData<Entry[]>({ queryKey: ['entries'] }).forEach(
        ([key, data]) => {
          previousLists[JSON.stringify(key)] = data
        },
      )

      // Remove the entry from every list cache.
      queryClient.setQueriesData<Entry[]>(
        { queryKey: ['entries'] },
        (old) => old?.filter((e) => e.id !== id),
      )

      // Remove the single entry cache too.
      queryClient.removeQueries({ queryKey: queryKeys.entry(id) })

      return { previousLists }
    },

    // Rollback: restore all list caches from snapshots.
    onError: (_err, _id, context) => {
      if (context?.previousLists) {
        Object.entries(context.previousLists).forEach(([keyStr, data]) => {
          const key = JSON.parse(keyStr)
          queryClient.setQueryData(key, data)
        })
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['entries'] })
    },
  })
}
