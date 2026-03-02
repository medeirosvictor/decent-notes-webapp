import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  loadEntries,
  loadEntry,
  createEntry,
  updateEntry,
  deleteEntry,
  checkServerHealth,
} from './api'

// ── Mock fetch ────────────────────────────────────────────

const mockFetch = vi.fn()
vi.stubGlobal('fetch', mockFetch)

beforeEach(() => {
  mockFetch.mockReset()
})

function jsonResponse(data: any, status = 200) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(data),
  })
}

function errorResponse(status: number, body = 'Error') {
  return Promise.resolve({
    ok: false,
    status,
    json: () => Promise.reject(new Error('not json')),
    text: () => Promise.resolve(body),
  })
}

// ── loadEntries ───────────────────────────────────────────

describe('loadEntries', () => {
  it('returns entries on success', async () => {
    const entries = [
      { id: '1', type: 'note', title: 'Test', description: '', isDone: false },
    ]
    mockFetch.mockReturnValue(jsonResponse(entries))

    const result = await loadEntries()

    expect(result.success).toBe(true)
    expect(result.data).toEqual(entries)
    expect(mockFetch).toHaveBeenCalledWith('/api/entries')
  })

  it('returns empty array when server returns null', async () => {
    mockFetch.mockReturnValue(jsonResponse(null))

    const result = await loadEntries()

    expect(result.success).toBe(true)
    expect(result.data).toEqual([])
  })

  it('returns error on HTTP failure', async () => {
    mockFetch.mockReturnValue(errorResponse(500))

    const result = await loadEntries()

    expect(result.success).toBe(false)
    expect(result.data).toEqual([])
  })

  it('returns error on network failure', async () => {
    mockFetch.mockRejectedValue(new Error('Network error'))

    const result = await loadEntries()

    expect(result.success).toBe(false)
    expect(result.error).toContain('Network error')
  })
})

// ── loadEntry ─────────────────────────────────────────────

describe('loadEntry', () => {
  it('returns a single entry', async () => {
    const entry = { id: '1', type: 'note', title: 'Test' }
    mockFetch.mockReturnValue(jsonResponse(entry))

    const result = await loadEntry('1')

    expect(result.success).toBe(true)
    expect(result.data).toEqual(entry)
    expect(mockFetch).toHaveBeenCalledWith('/api/entries/1')
  })

  it('returns error for missing entry', async () => {
    mockFetch.mockReturnValue(errorResponse(404))

    const result = await loadEntry('nonexistent')

    expect(result.success).toBe(false)
  })
})

// ── loadEntries with type filter ──────────────────────────

describe('loadEntries with type filter', () => {
  it('filters to only notes when type is note', async () => {
    const entries = [
      { id: '1', type: 'note', title: 'My Note', description: 'content', isDone: false, isHabit: false, createdAt: '2026-01-01', updatedAt: '2026-01-02' },
      { id: '2', type: 'todo', title: 'My Todo', description: '', isDone: false, isHabit: false, createdAt: '2026-01-01', updatedAt: '2026-01-02' },
    ]
    mockFetch.mockReturnValue(jsonResponse(entries))

    const result = await loadEntries('note')

    expect(result.success).toBe(true)
    expect(result.data).toHaveLength(1)
    expect(result.data[0].title).toBe('My Note')
    expect(result.data[0].id).toBe('1')
  })

  it('filters to only todos when type is todo', async () => {
    const entries = [
      { id: '1', type: 'note', title: 'Note', description: '', isDone: false, isHabit: false, createdAt: '2026-01-01', updatedAt: '2026-01-02' },
      { id: '2', type: 'todo', title: 'Todo', description: '', isDone: true, isHabit: false, createdAt: '2026-01-01', updatedAt: '2026-01-02' },
    ]
    mockFetch.mockReturnValue(jsonResponse(entries))

    const result = await loadEntries('todo')

    expect(result.success).toBe(true)
    expect(result.data).toHaveLength(1)
    expect(result.data[0].title).toBe('Todo')
    expect(result.data[0].isDone).toBe(true)
  })
})

// ── createEntry ───────────────────────────────────────────

describe('createEntry', () => {
  it('sends POST with correct body for a note', async () => {
    const created = { id: 'new-1', type: 'note', title: 'New Note', description: 'Content' }
    mockFetch.mockReturnValue(jsonResponse(created, 201))

    const result = await createEntry('note', 'New Note', 'Content')

    expect(result.success).toBe(true)
    expect(result.data).toEqual(created)

    // Verify the fetch call
    const [url, options] = mockFetch.mock.calls[0]
    expect(url).toBe('/api/entries')
    expect(options.method).toBe('POST')
    const body = JSON.parse(options.body)
    expect(body.type).toBe('note')
    expect(body.title).toBe('New Note')
    expect(body.description).toBe('Content')
  })

  it('sends POST with correct body for a todo', async () => {
    const created = { id: 'new-2', type: 'todo', title: 'Buy milk' }
    mockFetch.mockReturnValue(jsonResponse(created, 201))

    const result = await createEntry('todo', 'Buy milk')

    expect(result.success).toBe(true)

    const body = JSON.parse(mockFetch.mock.calls[0][1].body)
    expect(body.type).toBe('todo')
    expect(body.isDone).toBe(false)
  })

  it('sets isHabit and habitData for note habits', async () => {
    mockFetch.mockReturnValue(jsonResponse({ id: 'h1', type: 'note', isHabit: true }, 201))

    await createEntry('note', 'Exercise', '', { isHabit: true })

    const body = JSON.parse(mockFetch.mock.calls[0][1].body)
    expect(body.type).toBe('note')
    expect(body.isHabit).toBe(true)
    expect(body.habitData).toBeDefined()
    expect(body.habitData.repeatDays).toEqual([])
  })

  it('does not include description for todos', async () => {
    mockFetch.mockReturnValue(jsonResponse({ id: 'new-3', type: 'todo', title: 'Task' }, 201))

    await createEntry('todo', 'Task', 'should be ignored')

    const body = JSON.parse(mockFetch.mock.calls[0][1].body)
    expect(body.description).toBeUndefined()
  })

  it('returns error on failure', async () => {
    mockFetch.mockReturnValue(errorResponse(500))

    const result = await createEntry('note', 'Fail')

    expect(result.success).toBe(false)
  })
})

// ── updateEntry ───────────────────────────────────────────

describe('updateEntry', () => {
  it('sends PUT with partial updates', async () => {
    const updated = { id: '1', title: 'Updated' }
    mockFetch.mockReturnValue(jsonResponse(updated))

    const result = await updateEntry('1', { title: 'Updated' })

    expect(result.success).toBe(true)

    const [url, options] = mockFetch.mock.calls[0]
    expect(url).toBe('/api/entries/1')
    expect(options.method).toBe('PUT')
    expect(JSON.parse(options.body).title).toBe('Updated')
  })

  it('returns error on failure', async () => {
    mockFetch.mockReturnValue(errorResponse(500))

    const result = await updateEntry('1', { title: 'Fail' })

    expect(result.success).toBe(false)
  })
})

// ── deleteEntry ───────────────────────────────────────────

describe('deleteEntry', () => {
  it('sends DELETE request', async () => {
    mockFetch.mockReturnValue(jsonResponse(null, 204))

    const result = await deleteEntry('1')

    expect(result.success).toBe(true)

    const [url, options] = mockFetch.mock.calls[0]
    expect(url).toBe('/api/entries/1')
    expect(options.method).toBe('DELETE')
  })

  it('returns error on failure', async () => {
    mockFetch.mockReturnValue(errorResponse(500))

    const result = await deleteEntry('1')

    expect(result.success).toBe(false)
  })
})

// ── checkServerHealth ─────────────────────────────────────

describe('checkServerHealth', () => {
  it('returns online with time when healthy', async () => {
    mockFetch.mockReturnValue(jsonResponse({ status: 'ok', time: '2026-01-01T00:00:00Z' }))

    const result = await checkServerHealth()

    expect(result.online).toBe(true)
    expect(result.time).toBe('2026-01-01T00:00:00Z')
  })

  it('returns offline on HTTP error', async () => {
    mockFetch.mockReturnValue(errorResponse(500))

    const result = await checkServerHealth()

    expect(result.online).toBe(false)
  })

  it('returns offline on network error', async () => {
    mockFetch.mockRejectedValue(new Error('Network error'))

    const result = await checkServerHealth()

    expect(result.online).toBe(false)
  })
})
