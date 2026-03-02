import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useKeyboardNav } from '@/context/KeyboardContext'
import { useEntryEditor } from '@/context/EntryEditorContext'
import { useEntries, useDeleteEntry } from '@/api/hooks'
import { DeleteConfirmationModal } from '@/components/DeleteConfirmationModal'
import type { Entry } from '@/types'

export function EntriesList() {
  const { setSectionId } = useKeyboardNav()
  const { openEditor } = useEntryEditor()
  const navigate = useNavigate()
  const [deleteTarget, setDeleteTarget] = useState<Entry | null>(null)

  // Set section ID once for keyboard context.
  useState(() => { setSectionId('list') })

  // ── Data fetching ─────────────────────────────────────────────────
  // useEntries('note') returns cached data if available, or fetches from the server.
  // This cache is shared with SearchModal — opening search won't trigger another request.
  // isLoading is true only on the first fetch; subsequent fetches happen in the background.
  const { data: entries = [], isLoading, error } = useEntries('note')

  // useDeleteEntry handles the DELETE request + optimistic removal from all entry caches.
  const deleteMutation = useDeleteEntry()

  const handleDelete = async () => {
    if (!deleteTarget) return
    deleteMutation.mutate(deleteTarget.id)
    setDeleteTarget(null)
  }

  const formatDate = (s: string) =>
    new Date(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })

  return (
    <div className="p-4 md:p-6">
      <div className="flex items-center justify-between border-b pb-2 mb-4 border-dn-border">
        <div className="text-xs tracking-wider uppercase text-dn-accent-dim">
          {'>'} Entries List
        </div>
        <button
          onClick={() => openEditor()}
          className="px-3 py-1 text-xs border hover:text-dn-amber transition-colors cursor-pointer border-dn-border hover:border-dn-accent"
        >
          [NEW ENTRY]
        </button>
      </div>

      {isLoading ? (
        <div className="text-center py-8 text-dn-accent-dim"><p>Loading entries...</p></div>
      ) : error ? (
        <div className="text-center py-8 text-dn-accent-dim"><p className="text-red-500">{String(error)}</p></div>
      ) : entries.length === 0 ? (
        <div className="text-center py-8 text-dn-accent-dim">
          <p>No entries found</p>
          <p className="text-xs mt-2">Create your first entry to get started</p>
        </div>
      ) : (
        <div className="space-y-3">
          {entries.map((entry) => (
            <div
              key={entry.id}
              className="block border p-3 hover:bg-dn-accent/5 transition-colors border-dn-border"
            >
              <div className="flex items-start justify-between">
                <div
                  className="flex-1 min-w-0 cursor-pointer"
                  onClick={() => navigate({ to: `/note/${entry.id}` })}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-medium">{entry.isDone ? '[x]' : '[ ]'}</span>
                    <span className={`text-xs px-1.5 py-0.5 border ${entry.isHabit ? 'border-dn-amber text-dn-amber' : 'border-dn-border text-dn-accent-dim'}`}>
                      {entry.isHabit ? 'HABIT' : 'NOTE'}
                    </span>
                  </div>
                  <h3 className="font-medium text-sm mb-1 truncate text-dn-accent">{entry.title || 'Untitled'}</h3>
                  {entry.description && <p className="text-xs line-clamp-2 mb-2 text-dn-accent-dim">{entry.description}</p>}
                  {entry.isHabit && entry.habitData && entry.habitData.repeatDays.length > 0 && (
                    <div className="text-xs mb-1 text-dn-accent-dim">
                      <span>Repeats: {entry.habitData.repeatDays.join(', ')}</span>
                      {entry.habitData.timesCompleted > 0 && <span className="ml-2">• Completed {entry.habitData.timesCompleted}x</span>}
                    </div>
                  )}
                </div>
                <div className="flex flex-col items-end gap-2 ml-3 flex-shrink-0">
                  <div className="text-xs text-dn-accent-dim">
                    <div>{formatDate(entry.updatedAt)}</div>
                    <div className="text-xs opacity-75">{formatDate(entry.createdAt)}</div>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); setDeleteTarget(entry) }}
                    className="text-xs px-2 py-0.5 border hover:text-red-400 transition-colors cursor-pointer border-red-400/30 text-red-400/60 hover:border-red-400"
                  >
                    [DEL]
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <DeleteConfirmationModal
        isOpen={!!deleteTarget}
        entry={deleteTarget}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
