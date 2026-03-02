// Handles arrow-key navigation, Space/Enter/Delete/Escape actions, and typing entry for
// the todo list and sidebar. Registers on the 'navigation' layer via useKeyboardLayer.
// Multiple instances can coexist (Home uses 'todos' mode, RootLayout uses 'sidebar' mode).
import { useRef } from 'react'
import { useKeyboardNav } from '@/context/KeyboardContext'
import { useKeyboardLayer } from '@/hooks/useKeyboardLayer'
import type { NavigationMode, KeyboardNavCallbacks } from '@/types'

interface UseKeyHandlerOptions {
  mode: NavigationMode
  itemsLength: number
  callbacks: KeyboardNavCallbacks
}

export function useKeyHandler({
  mode,
  itemsLength,
  callbacks,
}: UseKeyHandlerOptions) {
  const {
    mode: contextMode,
    setMode,
    entrySelectedIndex,
    setEntrySelectedIndex,
    sidebarSelectedIndex,
    setSidebarSelectedIndex,
    savedEntryIndex,
    setSavedEntryIndex,
    savedSidebarIndex,
    setSavedSidebarIndex,
    sidebarVisible,
  } = useKeyboardNav()

  const callbacksRef = useRef(callbacks)
  callbacksRef.current = callbacks

  // This hook's mode is active when the context mode matches,
  // or when this is the todos hook and context is idle
  const isActive = mode === contextMode || (mode === 'todos' && contextMode === 'idle')

  useKeyboardLayer('navigation', isActive, (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return false

    const target = e.target as HTMLElement
    const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA'
    if (isInput && !['Escape', 'Enter'].includes(e.key)) return false

    switch (e.key) {
      case 'ArrowDown': {
        e.preventDefault()
        const current = mode === 'sidebar' ? sidebarSelectedIndex : entrySelectedIndex
        const next = current < itemsLength - 1 ? current + 1 : 0
        if (mode === 'sidebar') setSidebarSelectedIndex(next)
        else setEntrySelectedIndex(next)
        return true
      }

      case 'ArrowUp': {
        e.preventDefault()
        const current = mode === 'sidebar' ? sidebarSelectedIndex : entrySelectedIndex
        const next = current > 0 ? current - 1 : itemsLength - 1
        if (mode === 'sidebar') setSidebarSelectedIndex(next)
        else setEntrySelectedIndex(next)
        return true
      }

      case 'ArrowLeft': {
        if (!sidebarVisible || mode !== 'todos') return false
        e.preventDefault()
        setSavedEntryIndex(entrySelectedIndex)
        setSidebarSelectedIndex(savedSidebarIndex >= 0 ? savedSidebarIndex : 0)
        setMode('sidebar')
        return true
      }

      case 'ArrowRight': {
        if (mode !== 'sidebar') return false
        e.preventDefault()
        setSavedSidebarIndex(sidebarSelectedIndex)
        setEntrySelectedIndex(savedEntryIndex >= 0 ? savedEntryIndex : 0)
        setMode('todos')
        return true
      }

      case 'Enter': {
        e.preventDefault()
        callbacksRef.current.onEnter?.()
        return true
      }

      case ' ': {
        e.preventDefault()
        callbacksRef.current.onSpace?.()
        return true
      }

      case 'Delete': {
        e.preventDefault()
        callbacksRef.current.onDelete?.()
        return true
      }

      case 'Escape': {
        e.preventDefault()
        callbacksRef.current.onEscape?.()
        return true
      }

      default: {
        // Start typing mode (todos only)
        if (mode === 'todos' && e.key.length === 1 && e.key !== ' ' && e.key !== '/') {
          e.preventDefault()
          callbacksRef.current.onType?.(e.key)
          return true
        }
        return false
      }
    }
  })

  return {
    selectedIndex: mode === 'sidebar' ? sidebarSelectedIndex : entrySelectedIndex,
    setSelectedIndex: mode === 'sidebar' ? setSidebarSelectedIndex : setEntrySelectedIndex,
  }
}
