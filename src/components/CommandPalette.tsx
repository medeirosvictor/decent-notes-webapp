import { useEffect, useRef } from 'react'
import { useCommandPalette } from '@/context/CommandPaletteContext'
import { useKeyboardLayer } from '@/hooks/useKeyboardLayer'
import { useAutoScroll } from '@/hooks/useAutoScroll'

export function CommandPalette() {
  const {
    isOpen, closePalette, searchQuery, setSearchQuery,
    filteredCommands, selectedIndex, executeSelected, navigateSelection
  } = useCommandPalette()
  const inputRef = useRef<HTMLInputElement>(null)
  const commandsListRef = useRef<HTMLDivElement>(null)
  const commandItemRefs = useRef<(HTMLButtonElement | null)[]>([])

  useAutoScroll(isOpen, selectedIndex, filteredCommands.length, commandsListRef as any, commandItemRefs as any)

  const getCommandItemRef = (index: number) => (el: HTMLButtonElement | null) => {
    commandItemRefs.current[index] = el
  }

  useEffect(() => { if (isOpen) setTimeout(() => inputRef.current?.focus(), 0) }, [isOpen])

  useKeyboardLayer('commandPalette', isOpen, (e) => {
    switch (e.key) {
      case 'Escape': e.preventDefault(); closePalette(); return true
      case 'ArrowUp': e.preventDefault(); navigateSelection('up'); return true
      case 'ArrowDown': e.preventDefault(); navigateSelection('down'); return true
      case 'Enter': e.preventDefault(); executeSelected(); return true
      default: return false
    }
  })

  if (!isOpen) return null

  return (
    <>
      <div className="fixed inset-0 bg-black/80 z-50" onClick={closePalette} />
      <div className="fixed inset-x-4 top-20 mx-auto max-w-2xl z-50">
        <div className="border-2 shadow-2xl bg-dn-panel border-dn-border">
          <div className="border-b p-3 border-dn-border">
            <input ref={inputRef} type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Type a command..." className="w-full bg-transparent outline-none text-sm text-dn-accent placeholder-dn-accent-dim" />
          </div>
          <div ref={commandsListRef} className="max-h-80 overflow-y-auto">
            {filteredCommands.length === 0 ? (
              <div className="p-4 text-center text-sm text-dn-accent-dim">No commands found</div>
            ) : filteredCommands.map((command, index) => (
              <button key={command.id} ref={getCommandItemRef(index)}
                onClick={() => { command.action(); closePalette() }}
                className={`w-full text-left p-3 border-b last:border-b-0 transition-colors cursor-pointer border-dn-border ${
                  index === selectedIndex ? 'bg-dn-accent/10' : 'hover:bg-dn-accent/5'
                }`}>
                <div className="font-medium text-sm text-dn-accent">{command.title}</div>
                {command.description && <div className="text-xs mt-1 text-dn-accent-dim">{command.description}</div>}
              </button>
            ))}
          </div>
          <div className="border-t p-2 text-xs border-dn-border text-dn-accent-dim">
            <div className="flex items-center justify-between">
              <span>Navigate: ↑↓ • Select: Enter • Close: Esc</span>
              <span>Type to search</span>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
