import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react'
import { useEntryEditor } from './EntryEditorContext'
import { useSettings } from './SettingsContext'
import { useFuzzySearch } from '@/hooks/useFuzzySearch'
import type { Command, CommandPaletteContextValue } from '@/types'

const CommandPaletteContext = createContext<CommandPaletteContextValue | null>(null)

// Demo commands
const COMMANDS: Command[] = [
  {
    id: 'new',
    title: 'New Entry',
    description: 'Create a new entry',
    keywords: ['new', 'create', 'entry', 'note', 'add'],
    scope: ['home', 'note', 'list'],
    action: () => {
      console.log('🎯 Opening new note modal')
    }
  },
  {
    id: 'list',
    title: 'List Entries', 
    description: 'View all entries',
    keywords: ['list', 'entries', 'notes', 'view', 'browse'],
    scope: ['home', 'note', 'settings'],
    action: () => {
      console.log('🎯 Navigating to notes list')
    }
  },
  {
    id: 'search',
    title: 'Search Entries',
    description: 'Search through your entries',
    keywords: ['search', 'find', 'entries', 'notes', 'query'],
    scope: ['home', 'note', 'list'],
    action: () => {
      console.log('🎯 Opening search interface')
    }
  },
  {
    id: 'settings',
    title: 'Settings',
    description: 'Open app settings',
    keywords: ['settings', 'config', 'preferences'],
    scope: ['home', 'note', 'list', 'settings'],
    action: () => {
      console.log('🎯 Opening settings')
    }
  },
  {
    id: 'theme',
    title: 'Toggle Theme',
    description: 'Switch between dark and light mode',
    keywords: ['theme', 'dark', 'light', 'toggle', 'mode', 'switch'],
    scope: ['global'],
    action: () => {
      console.log('🎯 Toggling theme')
    }
  },
  {
    id: 'home',
    title: 'Go Home',
    description: 'Navigate to homepage',
    keywords: ['home', 'homepage', 'dashboard', 'main'],
    scope: ['note', 'list', 'settings'],
    action: () => {
      console.log('🎯 Going home')
    }
  },
  {
    id: 'sidebar',
    title: 'Toggle Sidebar',
    description: 'Show or hide the sidebar',
    keywords: ['sidebar', 'toggle', 'show', 'hide', 'panel'],
    scope: ['home', 'note', 'list'],
    action: () => {
      console.log('🎯 Toggling sidebar')
    }
  }
]

export function CommandPaletteProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [searchModalOpen, setSearchModalOpen] = useState(false)
  const [navigate, setNavigate] = useState<((path: string) => void) | null>(null)
  
  const { openEditor } = useEntryEditor()
  const { theme, setTheme, sidebarVisible, setSidebarVisible } = useSettings()

  const registerNavigation = useCallback((navigateFn: (path: string) => void) => {
    setNavigate(() => navigateFn)
  }, [])

  // Use fuzzy search hook for commands
  const { 
    searchQuery, 
    setSearchQuery,
    results: filteredCommands,
  } = useFuzzySearch(COMMANDS, {
    keys: ['title', 'description', 'keywords'],
    threshold: 0.3,
    includeScore: true,
    includeMatches: true,
  })

  // Reset selection when commands change
  useEffect(() => {
    setSelectedIndex(0)
  }, [filteredCommands])

  const openPalette = useCallback(() => {
    setIsOpen(true)
    setSearchQuery('')
    setSelectedIndex(0)
  }, [])

  // Listen for the dispatcher's "/" fallback event
  useEffect(() => {
    const handleOpen = () => openPalette()
    document.addEventListener('open-command-palette', handleOpen)
    return () => document.removeEventListener('open-command-palette', handleOpen)
  }, [openPalette])

  const closePalette = useCallback(() => {
    setIsOpen(false)
    setSearchQuery('')
    setSelectedIndex(0)
  }, [])

  const navigateSelection = useCallback((direction: 'up' | 'down') => {
    if (filteredCommands.length === 0) return
    
    if (direction === 'up') {
      setSelectedIndex(prev => 
        prev > 0 ? prev - 1 : filteredCommands.length - 1
      )
    } else {
      setSelectedIndex(prev => 
        prev < filteredCommands.length - 1 ? prev + 1 : 0
      )
    }
  }, [filteredCommands.length])

  const openEntryEditor = useCallback((initialContent?: string) => {
    console.log('📝 Opening entry editor with content:', initialContent || '')
    openEditor(initialContent || '')
    closePalette()
  }, [openEditor, closePalette])

  const openSearchInterface = useCallback(() => {
    console.log('🔍 Opening search interface - to be implemented')
    setSearchModalOpen(true)
    closePalette()
  }, [closePalette])

  const openSearchModal = useCallback(() => {
    setSearchModalOpen(true)
  }, [])

  const closeSearchModal = useCallback(() => {
    setSearchModalOpen(false)
  }, [])

  const executeSelected = useCallback(() => {
    if (filteredCommands.length === 0) return
    const command = filteredCommands[selectedIndex]
    if (command) {
      // Handle special cases that need context
      switch (command.id) {
        case 'new':
          console.log('🎯 API: POST /api/notes - Create new note command')
          console.log('📝 Opening entry editor with initial content: empty')
          openEntryEditor('')
          break
        case 'list':
          console.log('🎯 API: GET /api/notes - Fetch all notes command')
          console.log('📋 Navigating to notes list page')
          navigate?.('/list')
          break
        case 'search':
          console.log('🎯 API: GET /api/notes/search - Open search interface command')
          console.log('🔍 Opening search modal')
          openSearchInterface()
          break
        case 'settings':
          console.log('🎯 API: GET /api/settings - Open settings command')
          console.log('⚙️ Navigating to settings page')
          navigate?.('/settings')
          break
        case 'theme':
          const newTheme = theme === 'dark' ? 'light' : 'dark'
          console.log('🎨 API: POST /api/user/theme - Toggle theme command')
          console.log('🎨 Switching theme:', { 
            from: theme, 
            to: newTheme,
            action: 'Toggle between dark and light mode'
          })
          setTheme(newTheme)
          break
        case 'home':
          console.log('🎯 API: GET / - Navigate to homepage command')
          console.log('🏠 Going to homepage')
          navigate?.('/')
          break
        case 'sidebar':
          console.log('🎯 API: POST /api/user/sidebar - Toggle sidebar command')
          console.log('📐 Toggling sidebar:', !sidebarVisible)
          setSidebarVisible(!sidebarVisible)
          break
        default:
          // Fallback to original action for any other commands
          command.action()
          break
      }
      closePalette()
    }
  }, [filteredCommands, selectedIndex, theme, setTheme, sidebarVisible, setSidebarVisible, openEntryEditor, openSearchInterface, closePalette, navigate])

  return (
    <CommandPaletteContext.Provider value={{
      isOpen,
      searchQuery,
      selectedIndex,
      filteredCommands,
      openPalette,
      closePalette,
      setSearchQuery,
      executeSelected,
      navigateSelection,
      openEntryEditor,
      openSearchInterface,
      searchModalOpen,
      openSearchModal,
      closeSearchModal,
      registerNavigation,
    }}>
      {children}
    </CommandPaletteContext.Provider>
  )
}

export function useCommandPalette() {
  const ctx = useContext(CommandPaletteContext)
  if (!ctx) throw new Error('useCommandPalette must be used within CommandPaletteProvider')
  return ctx
}