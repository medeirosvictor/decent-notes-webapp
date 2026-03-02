import { createContext, useContext, useState, useCallback, useRef, type ReactNode } from 'react'
import { useCreateEntry, useUpdateEntry } from '@/api/hooks'
import type { EntryEditorContextValue, Entry } from '@/types'

const EntryEditorContext = createContext<EntryEditorContextValue | null>(null)

/**
 * Provides entry editor modal state and save logic to the entire app.
 *
 * Previously, this context called the API directly and used an `onSave`
 * callback so pages like EntriesList could manually refetch after a save.
 *
 * Now it uses TanStack Query mutations (useCreateEntry / useUpdateEntry),
 * which automatically invalidate the entries cache on success. Every
 * component using useEntries() or useEntry() gets fresh data without
 * any manual callback wiring.
 */
export function EntryEditorProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)
  const [initialContent, setInitialContent] = useState('')
  const [initialTitle, setInitialTitle] = useState('')
  const [editingEntry, setEditingEntry] = useState<Entry | null>(null)
  const [isTypingEntry, setIsTypingEntry] = useState(false)

  // Mutations from TanStack Query — these handle the API call + cache invalidation.
  const createMutation = useCreateEntry()
  const updateMutation = useUpdateEntry()

  // Use a ref so saveEntry always has the current editing entry without stale closures.
  const editingEntryRef = useRef<Entry | null>(null)
  const navigateRef = useRef<((path: string) => void) | null>(null)

  const openEditor = useCallback((content: string = '', entry?: Entry) => {
    const entryToEdit = entry || null
    setInitialContent(entry?.description || content)
    setInitialTitle(entry?.title || '')
    setEditingEntry(entryToEdit)
    editingEntryRef.current = entryToEdit
    setIsOpen(true)
  }, [])

  const closeEditor = useCallback(() => {
    setIsOpen(false)
    setInitialContent('')
    setInitialTitle('')
    setEditingEntry(null)
    editingEntryRef.current = null
    setIsTypingEntry(false)
  }, [])

  const saveEntry = useCallback(async (content: string, title: string) => {
    const currentEntry = editingEntryRef.current

    if (currentEntry) {
      // Update existing entry. The mutation optimistically updates the cache
      // and then refetches to ensure consistency with the server.
      await updateMutation.mutateAsync({ id: currentEntry.id, updates: { title, description: content } })
      closeEditor()
      navigateRef.current?.(`/note/${currentEntry.id}`)
    } else {
      // Create new entry. On success, the mutation invalidates ['entries']
      // so EntriesList and SearchModal automatically show the new entry.
      const res = await createMutation.mutateAsync({ type: 'note', title, description: content })
      closeEditor()
      if (res.success && res.data.id) {
        navigateRef.current?.(`/note/${res.data.id}`)
      }
    }
  }, [closeEditor, createMutation, updateMutation])

  const registerNavigate = useCallback((nav: (path: string) => void) => {
    navigateRef.current = nav
  }, [])

  const setIsTypingEntryState = useCallback((typing: boolean) => {
    setIsTypingEntry(typing)
  }, [])

  return (
    <EntryEditorContext.Provider value={{
      isOpen,
      initialContent,
      initialTitle,
      editingEntry,
      isTypingEntry,
      openEditor,
      closeEditor,
      saveEntry,
      registerNavigate,
      setIsTypingEntryState,
    }}>
      {children}
    </EntryEditorContext.Provider>
  )
}

export function useEntryEditor() {
  const ctx = useContext(EntryEditorContext)
  if (!ctx) throw new Error('useEntryEditor must be used within EntryEditorProvider')
  return ctx
}
