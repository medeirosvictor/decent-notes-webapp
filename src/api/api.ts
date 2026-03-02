import type { Entry, EntryType, ApiResponse } from '@/types'

// Injected by Vite at build time — '' in production, '/api' in dev (Vite proxy strips the prefix).
declare const __API_BASE__: string
const API_BASE = __API_BASE__

export type { Entry, ApiResponse }

export async function loadEntries(type?: EntryType): Promise<ApiResponse<Entry[]>> {
  try {
    const res = await fetch(`${API_BASE}/entries`)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data: Entry[] = (await res.json()) || []
    const filtered = type ? data.filter(e => e.type === type) : data
    return { data: filtered, success: true }
  } catch (error) {
    console.error('Failed to load entries:', error)
    return { data: [], success: false, error: String(error) }
  }
}

export async function loadEntry(id: string): Promise<ApiResponse<Entry>> {
  try {
    const res = await fetch(`${API_BASE}/entries/${id}`)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    return { data, success: true }
  } catch (error) {
    console.error('Failed to load entry:', error)
    return { data: {} as Entry, success: false, error: String(error) }
  }
}

export async function createEntry(
  type: EntryType,
  title: string,
  description: string = '',
  options: { isDone?: boolean; isHabit?: boolean } = {}
): Promise<ApiResponse<Entry>> {
  try {
    const entry: Record<string, unknown> = {
      type,
      title,
      isDone: options.isDone ?? false,
    }
    // Only notes get descriptions and habit data
    if (type === 'note') {
      entry.description = description
      if (options.isHabit) {
        entry.isHabit = true
        entry.habitData = { repeatDays: [], repeatHour: '06:00', timesCompleted: 0 }
      }
    }
    const res = await fetch(`${API_BASE}/entries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entry)
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    return { data, success: true }
  } catch (error) {
    console.error('Failed to create entry:', error)
    return { data: {} as Entry, success: false, error: String(error) }
  }
}

export async function updateEntry(
  id: string,
  updates: Partial<Entry>
): Promise<ApiResponse<Entry>> {
  try {
    const res = await fetch(`${API_BASE}/entries/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    return { data, success: true }
  } catch (error) {
    console.error('Failed to update entry:', error)
    return { data: {} as Entry, success: false, error: String(error) }
  }
}

export async function deleteEntry(id: string): Promise<ApiResponse<boolean>> {
  try {
    const res = await fetch(`${API_BASE}/entries/${id}`, {
      method: 'DELETE'
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return { data: true, success: true }
  } catch (error) {
    console.error('Failed to delete entry:', error)
    return { data: false, success: false, error: String(error) }
  }
}

export async function checkServerHealth(): Promise<{ online: boolean; time?: string }> {
  try {
    const res = await fetch(`${API_BASE}/health`)
    if (!res.ok) return { online: false }
    const data = await res.json()
    return { online: true, time: data.time }
  } catch {
    return { online: false }
  }
}
