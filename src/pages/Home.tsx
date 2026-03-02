import { useState } from 'react'
import { useKeyboardNav } from '@/context/KeyboardContext'
import { useKeyHandler } from '@/hooks/useKeyHandler'
import { useKeyboardLayer } from '@/hooks/useKeyboardLayer'
import { useEntries, useCreateEntry, useUpdateEntry, useDeleteEntry } from '@/api/hooks'

export function Home() {
  const { mode, setMode, setSectionId, entrySelectedIndex, setEntrySelectedIndex } = useKeyboardNav()

  // ── Data fetching via TanStack Query ──────────────────────────────
  // useEntries('todo') fetches all todos and caches them under ['entries', 'todo'].
  // If another component uses the same hook, they share this cache — no duplicate requests.
  const { data: entries = [], isLoading } = useEntries('todo')

  // Mutation hooks for create/update/delete.
  // Each one auto-invalidates the entries cache on success, so the list
  // refreshes without manual setState splicing.
  const createMutation = useCreateEntry()
  const updateMutation = useUpdateEntry()
  const deleteMutation = useDeleteEntry()

  const [typedText, setTypedText] = useState('')
  const [editText, setEditText] = useState('')
  const [editingIndex, setEditingIndex] = useState(-1)

  const isTyping = mode === 'typing'
  const isEditing = editingIndex >= 0

  // Set the section ID once so keyboard context knows we're on the home page.
  useState(() => { setSectionId('home') })

  const handleSaveEdit = async () => {
    if (editingIndex >= 0 && editText.trim()) {
      const newTitle = editText.trim()
      const entry = entries[editingIndex]
      if (newTitle !== entry.title) {
        // Optimistic update is handled inside useUpdateEntry — the cache updates
        // instantly and rolls back if the server request fails.
        updateMutation.mutate({ id: entry.id, updates: { title: newTitle } })
      }
    }
    setEditingIndex(-1)
    setEditText('')
    setMode('todos')
  }

  useKeyboardLayer('typing', isTyping, (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return false
    switch (e.key) {
      case 'Enter': {
        e.preventDefault()
        if (typedText.trim()) {
          const text = typedText.trim()
          setTypedText('')
          setMode('todos')
          // mutate fires the POST and then invalidates ['entries'] so the list
          // refetches with the new todo included.
          createMutation.mutate({ type: 'todo', title: text })
        }
        return true
      }
      case 'Escape': { e.preventDefault(); setTypedText(''); setMode('todos'); return true }
      case 'Backspace': {
        e.preventDefault()
        if (typedText.length > 0) setTypedText(prev => prev.slice(0, -1))
        else setMode('todos')
        return true
      }
      default: {
        if (e.key.length === 1) { e.preventDefault(); setTypedText(prev => prev + e.key); return true }
        return false
      }
    }
  })

  useKeyboardLayer('editing', isEditing && mode === 'editing', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return false
    if (e.key.length === 1 || ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Backspace', 'Delete', ' '].includes(e.key)) return true
    if (e.key === 'Escape') { e.preventDefault(); setEditingIndex(-1); setEditText(''); setMode('todos'); return true }
    return false
  })

  useKeyHandler({
    mode: 'todos',
    itemsLength: entries.length,
    callbacks: {
      onEnter: () => {
        if (entrySelectedIndex >= 0 && !isEditing) {
          setEditingIndex(entrySelectedIndex)
          setEditText(entries[entrySelectedIndex].title)
          setMode('editing')
        }
      },
      onSpace: async () => {
        if (entrySelectedIndex >= 0) {
          const entry = entries[entrySelectedIndex]
          // Optimistic toggle — UI flips instantly, server catches up.
          updateMutation.mutate({ id: entry.id, updates: { isDone: !entry.isDone } })
        }
      },
      onDelete: async () => {
        if (entrySelectedIndex >= 0) {
          const entryToDelete = entries[entrySelectedIndex]
          // Adjust selection index before the entry disappears from the list.
          const nextIndex = Math.min(entrySelectedIndex, entries.length - 2)
          setEntrySelectedIndex(Math.max(nextIndex, 0))
          // Optimistic delete — entry vanishes instantly, rolls back on failure.
          deleteMutation.mutate(entryToDelete.id)
        }
      },
      onEscape: () => { setEntrySelectedIndex(-1) },
      onType: (char: string) => { setEntrySelectedIndex(-1); setMode('typing'); setTypedText(char) },
    },
  })

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="text-dn-accent-dim">Loading...</div>
      </div>
    )
  }

  return (
    <div className="flex flex-1 p-4 md:p-6">
      <div className="w-full max-w-2xl">
        <div className="text-xs tracking-wider uppercase border-b pb-2 mb-4 border-dn-border text-dn-accent-dim">
          {'>'} Todos
        </div>

        <div className="space-y-1">
          {entries.map((entry, index) => (
            <div
              key={entry.id}
              onClick={async () => {
                if (!isTyping && !isEditing) {
                  updateMutation.mutate({ id: entry.id, updates: { isDone: !entry.isDone } })
                }
              }}
              className={`flex items-center gap-3 p-2 cursor-pointer transition-colors ${
                index === entrySelectedIndex && !isEditing
                  ? 'bg-dn-accent/15 border border-dn-accent/30'
                  : 'hover:bg-dn-accent/5'
              }`}
            >
              <span className="text-sm w-6">{entry.isDone ? '[x]' : '[ ]'}</span>
              {editingIndex === index ? (
                <input
                  type="text"
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  onBlur={handleSaveEdit}
                  onKeyDown={(e) => {
                    e.stopPropagation()
                    if (e.key === 'Enter') { e.preventDefault(); handleSaveEdit() }
                    else if (e.key === 'Escape') { e.preventDefault(); setEditingIndex(-1); setEditText(''); setMode('todos') }
                  }}
                  onClick={(e) => e.stopPropagation()}
                  autoFocus
                  className="flex-1 bg-transparent outline-none text-sm text-dn-accent"
                />
              ) : (
                <span className={`text-sm ${entry.isDone ? 'text-dn-accent-dim line-through opacity-60' : 'text-dn-accent'}`}>
                  {entry.title}
                </span>
              )}
            </div>
          ))}
        </div>

        {isTyping && (
          <div className="flex items-center gap-3 p-2 mt-2 bg-dn-accent/5 border border-dn-accent/30">
            <span className="text-sm w-6">[ ]</span>
            <span className="text-sm">{typedText}<span className="cursor-blink">_</span></span>
          </div>
        )}

        {!isTyping && (
          <div className="text-xs mt-4 text-dn-accent-dim">
            ↑↓ Navigate • Space Toggle • Enter Edit • Del Delete • ←→ Sidebar
          </div>
        )}
      </div>
    </div>
  )
}
