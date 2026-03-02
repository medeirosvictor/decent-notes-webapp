import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from '@tanstack/react-router'
import { useKeyboardNav } from '@/context/KeyboardContext'
import { useEntry, useUpdateEntry, useDeleteEntry } from '@/api/hooks'
import { DeleteConfirmationModal } from '@/components/DeleteConfirmationModal'

export function EntryDetail() {
  const { id } = useParams({ from: '/note/$id' })
  const navigate = useNavigate()
  const { setSectionId } = useKeyboardNav()
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)

  // Local editing state — these are UI-only and don't need TanStack Query.
  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState('')
  const [editDescription, setEditDescription] = useState('')

  // ── Data fetching ─────────────────────────────────────────────────
  // useEntry(id) fetches a single entry and caches it under ['entry', id].
  // If the user navigated here from EntriesList, the entry may already be
  // in the ['entries', 'note'] cache, but we fetch the single entry for
  // the authoritative version (could have been edited elsewhere).
  const { data: entry, isLoading, error } = useEntry(id)

  // Mutation hooks — these optimistically update the cache and roll back on failure.
  const updateMutation = useUpdateEntry()
  const deleteMutation = useDeleteEntry()

  // Set section ID for keyboard context.
  useState(() => { setSectionId('note') })

  // Sync edit fields when entry data loads or changes (e.g. after a background refetch).
  useEffect(() => {
    if (entry) {
      setEditTitle(entry.title)
      setEditDescription(entry.description)
    }
  }, [entry])

  const formatDateShort = (s: string) => new Date(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  const formatDateFull = (s: string) => new Date(s).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })

  const handleToggleDone = () => {
    if (!entry) return
    updateMutation.mutate({ id: entry.id, updates: { isDone: !entry.isDone } })
  }

  const handleSave = () => {
    if (!entry) return
    updateMutation.mutate({ id: entry.id, updates: { title: editTitle, description: editDescription } })
    setIsEditing(false)
  }

  const handleCancelEdit = () => {
    if (!entry) return
    setEditTitle(entry.title)
    setEditDescription(entry.description)
    setIsEditing(false)
  }

  const confirmDelete = async () => {
    if (!entry) return
    await deleteMutation.mutateAsync(entry.id)
    setDeleteModalOpen(false)
    navigate({ to: '/list' })
  }

  if (isLoading) {
    return <div className="p-4 md:p-6"><div className="text-center py-8 text-dn-accent-dim"><p>Loading entry...</p></div></div>
  }

  if (error || !entry) {
    return (
      <div className="p-4 md:p-6">
        <div className="text-center py-8 text-dn-accent-dim">
          <p className="text-red-500">{error ? String(error) : 'Entry not found'}</p>
          <button onClick={() => navigate({ to: '/list' })} className="mt-4 px-4 py-2 text-sm border hover:text-dn-amber transition-colors cursor-pointer border-dn-border hover:border-dn-accent">
            Go Back
          </button>
        </div>
      </div>
    )
  }

  const habitData = entry.habitData || { repeatDays: [], repeatHour: '06:00', timesCompleted: 0 }

  return (
    <div className="p-4 md:p-6 w-full min-w-[350px]">
      <div className="mb-6 text-dn-accent-dim">
        <Link to="/list" className="text-sm hover:text-dn-amber transition-colors cursor-pointer">{'<'} Back to Entries</Link>
      </div>

      {/* Entry Header */}
      <div className="border-b pb-6 mb-6 border-dn-border">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <button onClick={handleToggleDone} className="text-sm font-medium cursor-pointer hover:text-dn-amber transition-colors">
              {entry.isDone ? '[x]' : '[ ]'}
            </button>
            <span className={`text-xs px-2 py-1 border ${entry.isHabit ? 'border-dn-amber text-dn-amber' : 'border-dn-border text-dn-accent-dim'}`}>
              {entry.isHabit ? 'HABIT' : 'NOTE'}
            </span>
          </div>
          <div className="text-xs text-dn-accent-dim">
            <div className="cursor-help hover:text-dn-amber transition-colors" title={formatDateFull(entry.updatedAt)}>
              Updated: {formatDateShort(entry.updatedAt)}
            </div>
            <div className="cursor-help hover:text-dn-amber transition-colors" title={formatDateFull(entry.createdAt)}>
              Created: {formatDateShort(entry.createdAt)}
            </div>
          </div>
        </div>

        {isEditing ? (
          <input type="text" value={editTitle} onChange={(e) => setEditTitle(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleSave() }}
            className="w-full text-2xl font-bold mb-2 bg-transparent outline-none border-b text-dn-accent border-dn-border focus:border-dn-accent"
            placeholder="Entry title..." />
        ) : (
          <h1 onClick={() => setIsEditing(true)} className="text-2xl font-bold mb-2 cursor-pointer hover:opacity-80 transition-opacity text-dn-accent">
            {entry.title || 'Untitled'}
          </h1>
        )}

        {entry.isHabit && habitData.repeatDays.length > 0 && (
          <div className="text-sm text-dn-accent-dim">
            <div className="mb-2"><strong>Repeats:</strong> {habitData.repeatDays.join(', ')}</div>
            {habitData.timesCompleted > 0 && <div className="mb-2"><strong>Completed:</strong> {habitData.timesCompleted} times</div>}
            <div className="mb-2"><strong>Time:</strong> {habitData.repeatHour}</div>
          </div>
        )}
      </div>

      {/* Entry Content */}
      <div className="prose prose-sm max-w-none">
        {isEditing ? (
          <textarea value={editDescription} onChange={(e) => setEditDescription(e.target.value)}
            className="w-full min-h-[200px] bg-transparent outline-none resize-none text-sm leading-relaxed text-dn-accent placeholder-dn-accent-dim"
            placeholder="Start typing your entry..." />
        ) : (
          <div onClick={() => setIsEditing(true)} className="whitespace-pre-wrap text-sm leading-relaxed cursor-pointer hover:opacity-80 transition-opacity text-dn-accent">
            {entry.description || <span className="italic text-dn-accent-dim">Click to add description...</span>}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="mt-8 pt-6 border-t flex gap-4">
        {isEditing ? (
          <>
            <button onClick={handleSave} className="px-4 py-2 text-sm border hover:text-dn-amber transition-colors cursor-pointer border-dn-border hover:border-dn-accent">[SAVE]</button>
            <button onClick={handleCancelEdit} className="px-4 py-2 text-sm border hover:text-dn-amber transition-colors cursor-pointer border-dn-border hover:border-dn-accent">[CANCEL]</button>
          </>
        ) : (
          <button onClick={() => setIsEditing(true)} className="px-4 py-2 text-sm border hover:text-dn-amber transition-colors cursor-pointer border-dn-border hover:border-dn-accent">[EDIT]</button>
        )}
        <button onClick={() => setDeleteModalOpen(true)} className="px-4 py-2 text-sm border hover:text-red-400 transition-colors cursor-pointer border-red-400/50 text-red-400 hover:border-red-400">[DELETE]</button>
      </div>

      <DeleteConfirmationModal isOpen={deleteModalOpen} entry={entry} onConfirm={confirmDelete} onCancel={() => setDeleteModalOpen(false)} />
    </div>
  )
}
