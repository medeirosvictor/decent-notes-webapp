// Central keyboard dispatcher. One single document keydown listener lives here.
// Components register handlers via useKeyboardLayer() with a layer name (e.g. 'typing', 'navigation').
// On each keypress, the dispatcher walks layers in priority order and calls the first active handler.
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { useSettings } from './SettingsContext'
import type { KeyboardNavContextValue, KeyboardLayer, KeyboardLayerRegistration, NavigationMode, SectionId } from '@/types'

const LAYER_PRIORITY: KeyboardLayer[] = [
  'modal',
  'entryEditor',
  'searchModal',
  'commandPalette',
  'typing',
  'editing',
  'navigation',
]

const KeyboardNavContext = createContext<KeyboardNavContextValue | null>(null)

export function KeyboardNavProvider({ children }: { children: ReactNode }) {
  const { sidebarVisible: themeSidebarVisible, setSidebarVisible: setThemeSidebarVisible } = useSettings()

  const [mode, setMode] = useState<NavigationMode>('idle')
  const [sectionId, setSectionId] = useState<SectionId>('home')

  const [entrySelectedIndex, setEntrySelectedIndex] = useState(0)
  const [sidebarSelectedIndex, setSidebarSelectedIndex] = useState(0)

  const [savedEntryIndex, setSavedEntryIndex] = useState(0)
  const [savedSidebarIndex, setSavedSidebarIndex] = useState(0)

  // Layer registry: supports multiple registrations per layer
  const layerRegistry = useRef<KeyboardLayerRegistration[]>([])

  const registerLayer = useCallback((reg: KeyboardLayerRegistration) => {
    layerRegistry.current.push(reg)
    return () => {
      layerRegistry.current = layerRegistry.current.filter(r => r !== reg)
    }
  }, [])

  // Single keyboard event dispatcher
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      for (const layer of LAYER_PRIORITY) {
        for (const reg of layerRegistry.current) {
          if (reg.layer === layer && reg.isActive) {
            const consumed = reg.handler(e)
            if (consumed) return
          }
        }
      }

      // Fallback: "/" opens command palette when no layer consumed it
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const target = e.target as HTMLElement
        const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.contentEditable === 'true'
        if (!isInput) {
          e.preventDefault()
          // Dispatch a custom event that CommandPaletteContext can listen for
          document.dispatchEvent(new CustomEvent('open-command-palette'))
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [])

  const value: KeyboardNavContextValue = {
    mode,
    setMode,
    sectionId,
    setSectionId,
    entrySelectedIndex,
    setEntrySelectedIndex,
    sidebarSelectedIndex,
    setSidebarSelectedIndex,
    savedEntryIndex,
    setSavedEntryIndex,
    savedSidebarIndex,
    setSavedSidebarIndex,
    sidebarVisible: themeSidebarVisible,
    setSidebarVisible: setThemeSidebarVisible,
    registerLayer,
  }

  return (
    <KeyboardNavContext.Provider value={value}>
      {children}
    </KeyboardNavContext.Provider>
  )
}

export function useKeyboardNav() {
  const ctx = useContext(KeyboardNavContext)
  if (!ctx) throw new Error('useKeyboardNav must be used within KeyboardNavProvider')
  return ctx
}
