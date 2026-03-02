import { useState, useEffect, useRef } from 'react'
import { useCommandPalette } from '@/context/CommandPaletteContext'
import { useEntryEditor } from '@/context/EntryEditorContext'
import { useFuzzySearch } from '@/hooks/useFuzzySearch'
import { useAutoScroll } from '@/hooks/useAutoScroll'
import { useKeyboardLayer } from '@/hooks/useKeyboardLayer'
import { useEntries } from '@/api/hooks'

export function SearchModal() {
  const { searchModalOpen, closeSearchModal } = useCommandPalette()
  const { openEditor } = useEntryEditor()
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const resultsListRef = useRef<HTMLDivElement>(null)
  const resultItemRefs = useRef<(HTMLButtonElement | null)[]>([])

  const getResultItemRef = (index: number) => (el: HTMLButtonElement | null) => {
    resultItemRefs.current[index] = el
  }

  // ── Data fetching ─────────────────────────────────────────────────
  // useEntries('note') shares the same cache as EntriesList — if the user
  // already visited the list page, this returns cached data instantly
  // without a network request. The `enabled` option ensures we only fetch
  // when the modal is actually open.
  const { data: allEntries = [], isLoading: isSearching } = useEntries('note', {
    enabled: searchModalOpen,
  })

  const { searchQuery, setSearchQuery: setQuery, results: filteredResults } = useFuzzySearch(allEntries, {
    keys: ['title', 'description'],
    threshold: 0.3,
  })

  useAutoScroll(searchModalOpen, selectedIndex, filteredResults.length, resultsListRef as any, resultItemRefs as any)

  useEffect(() => { setSelectedIndex(0) }, [filteredResults.length])

  // Reset state when modal closes.
  useEffect(() => {
    if (!searchModalOpen) { setQuery(''); setSelectedIndex(0) }
  }, [searchModalOpen])

  // Auto-focus the search input when the modal opens.
  useEffect(() => { if (searchModalOpen) setTimeout(() => inputRef.current?.focus(), 0) }, [searchModalOpen])

  useKeyboardLayer('searchModal', searchModalOpen, (e) => {
    switch (e.key) {
      case 'Escape': e.preventDefault(); closeSearchModal(); return true
      case 'ArrowUp': e.preventDefault(); if (filteredResults.length > 0) setSelectedIndex(p => p > 0 ? p - 1 : filteredResults.length - 1); return true
      case 'ArrowDown': e.preventDefault(); if (filteredResults.length > 0) setSelectedIndex(p => p < filteredResults.length - 1 ? p + 1 : 0); return true
      case 'Enter':
        e.preventDefault()
        if (filteredResults.length > 0 && filteredResults[selectedIndex]) {
          const entry = filteredResults[selectedIndex]
          openEditor(entry.description || '', entry)
          closeSearchModal()
        }
        return true
      default: return false
    }
  })

  const formatDate = (s: string) => new Date(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

  if (!searchModalOpen) return null

  return (
    <>
      <div className="fixed inset-0 bg-black/80 z-50" onClick={closeSearchModal} />
      <div className="fixed inset-x-4 top-20 mx-auto max-w-2xl z-50">
        <div className="border-2 shadow-2xl bg-dn-panel border-dn-border">
          <div className="border-b p-3 border-dn-border">
            <input ref={inputRef} type="text" value={searchQuery} onChange={(e) => setQuery(e.target.value)}
              placeholder="Search entries..." className="w-full bg-transparent outline-none text-sm text-dn-accent placeholder-dn-accent-dim" />
          </div>
          <div ref={resultsListRef} className="max-h-96 overflow-y-auto">
            {searchQuery.trim() === '' ? (
              <div className="p-4 text-center text-sm text-dn-accent-dim">Type to search through your entries</div>
            ) : isSearching ? (
              <div className="p-4 text-center text-sm text-dn-accent-dim">Searching...</div>
            ) : filteredResults.length === 0 ? (
              <div className="p-4 text-center text-sm text-dn-accent-dim">No entries found for "{searchQuery}"</div>
            ) : filteredResults.map((entry, index) => (
              <button key={entry.id} ref={getResultItemRef(index)}
                onClick={() => { openEditor(entry.description || '', entry); closeSearchModal() }}
                className={`w-full text-left p-3 border-b last:border-b-0 transition-colors cursor-pointer border-dn-border ${
                  index === selectedIndex ? 'bg-dn-accent/10' : 'hover:bg-dn-accent/5'
                }`}>
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm mb-1 truncate text-dn-accent">{entry.title || 'Untitled'}</div>
                    {entry.description && <div className="text-xs line-clamp-2 mb-1 text-dn-accent-dim">{entry.description}</div>}
                    <div className="text-xs text-dn-accent-dim">
                      {entry.isHabit ? 'Habit' : 'Note'} • {formatDate(entry.updatedAt)}
                    </div>
                  </div>
                  <div className="text-xs ml-3 flex-shrink-0 text-dn-accent-dim">{entry.isDone ? '[x]' : '[ ]'}</div>
                </div>
              </button>
            ))}
          </div>
          <div className="border-t p-2 text-xs border-dn-border text-dn-accent-dim">
            <div className="flex items-center justify-between">
              <span>{searchQuery.trim() === '' ? 'Type to search' : isSearching ? 'Searching...' : `${filteredResults.length} result${filteredResults.length !== 1 ? 's' : ''}`}</span>
              <span>Navigate: ↑↓ • Select: Enter • Close: Esc</span>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
