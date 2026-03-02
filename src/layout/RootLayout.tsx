import { useState, useEffect } from 'react'
import { Outlet, Link, useNavigate } from '@tanstack/react-router'
import { useSettings } from '@/context/SettingsContext'
import { useKeyboardNav } from '@/context/KeyboardContext'
import { useEntryEditor } from '@/context/EntryEditorContext'
import { useKeyboardSounds } from '@/hooks/useKeyboardSounds'
import { useKeyHandler } from '@/hooks/useKeyHandler'
import { loadEntries } from '@/api/api'
import type { Entry } from '@/types'
import { ServerStatus } from '@/components/ServerStatus'

export function RootLayout() {
  const { theme, setTheme, crt, setCrt, soundEnabled, setSoundEnabled } = useSettings()
  const { sidebarVisible, sidebarSelectedIndex, setSidebarSelectedIndex, setMode, mode } = useKeyboardNav()
  const navigate = useNavigate()
  const { registerNavigate } = useEntryEditor()
  const [cfgOpen, setCfgOpen] = useState(false)
  const [entries, setEntries] = useState<Entry[]>([])
  const [loadingEntries, setLoadingEntries] = useState(false)

  useKeyboardSounds()

  // Register router navigation for the entry editor context
  useEffect(() => {
    registerNavigate((path: string) => navigate({ to: path }))
  }, [registerNavigate, navigate])

  useEffect(() => {
    const load = async () => {
      setLoadingEntries(true)
      try {
        const response = await loadEntries('note')
        setEntries(response.data)
      } catch (error) {
        console.error('Failed to load entries:', error)
        setEntries([])
      } finally {
        setLoadingEntries(false)
      }
    }
    load()
  }, [])

  const entriesToShow = entries.slice(0, 5)

  useKeyHandler({
    mode: 'sidebar',
    itemsLength: entriesToShow.length,
    callbacks: {
      onEnter: () => {
        if (sidebarSelectedIndex >= 0 && entriesToShow[sidebarSelectedIndex]) {
          navigate({ to: `/note/${entriesToShow[sidebarSelectedIndex].id}` })
        }
      },
      onEscape: () => {
        if (cfgOpen) { setCfgOpen(false); return }
        setMode('todos')
        setSidebarSelectedIndex(-1)
      },
    },
  })

  return (
    <div className={`${crt ? 'crt' : ''} min-h-screen font-mono bg-dn-bg text-dn-accent`}>
      {/* Header */}
      <header className="border-b-2 px-4 py-3 md:px-6 md:py-4 border-dn-border">
        <div className="flex items-center justify-between">
          <Link to="/" className="glow text-lg tracking-widest uppercase md:text-xl no-underline">
            // Decent Notes
          </Link>

          <div className="flex items-center gap-4">
            <ServerStatus />

            <div className="relative">
              <button
                onClick={() => setCfgOpen(!cfgOpen)}
                className="text-sm hover:text-dn-amber cursor-pointer"
                aria-label="Settings"
              >
                [CFG]
              </button>

              {cfgOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setCfgOpen(false)} />
                  <div className="absolute right-0 top-full mt-2 z-50 w-52 border-2 p-3 space-y-3 bg-dn-panel border-dn-border">
                    <div className="text-xs tracking-wider uppercase border-b pb-2 border-dn-border text-dn-accent-dim">
                      {'>'} Settings
                    </div>

                    <button
                      onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                      className="w-full text-left text-sm py-1 hover:text-dn-amber cursor-pointer"
                    >
                      [{theme === 'light' ? 'x' : ' '}] Light Mode
                    </button>

                    <button
                      onClick={() => setCrt(!crt)}
                      className="w-full text-left text-sm py-1 hover:text-dn-amber cursor-pointer"
                    >
                      [{crt ? 'x' : ' '}] CRT Effect
                    </button>

                    <button
                      onClick={() => setSoundEnabled(!soundEnabled)}
                      className="w-full text-left text-sm py-1 hover:text-dn-amber cursor-pointer"
                    >
                      [{soundEnabled ? 'x' : ' '}] Sound Effects
                    </button>

                    <Link
                      to="/settings"
                      onClick={() => setCfgOpen(false)}
                      className="block w-full text-left text-xs pt-2 border-t no-underline hover:text-dn-amber cursor-pointer border-dn-border text-dn-accent-dim"
                    >
                      {'>'} All Settings...
                    </Link>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="flex flex-col md:flex-row h-[calc(100vh-57px)]">
        {/* Sidebar */}
        {sidebarVisible && (
          <aside className="w-72 border-r-2 flex-shrink-0 bg-dn-panel border-dn-border">
            <div className="border-b px-4 py-2 border-dn-border">
              <span className="text-xs tracking-wider uppercase text-dn-accent-dim">
                {'>'} Entries Index
              </span>
            </div>
            <div className="p-4">
              {loadingEntries ? (
                <div className="text-center text-sm text-dn-accent-dim">
                  <p>[ Loading... ]</p>
                </div>
              ) : entries.length === 0 ? (
                <div className="text-center text-sm text-dn-accent-dim">
                  <p>[ No entries found ]</p>
                  <p className="mt-2 text-xs">Create your first entry to get started</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {entriesToShow.map((entry, index) => (
                    <div
                      key={entry.id}
                      onClick={() => navigate({ to: `/note/${entry.id}` })}
                      className={`text-xs p-2 border rounded cursor-pointer transition-colors ${
                        mode === 'sidebar' && index === sidebarSelectedIndex
                          ? 'bg-dn-accent/15 border-dn-accent/30'
                          : 'border-dn-border hover:bg-dn-accent/5'
                      }`}
                    >
                      <div className="font-medium truncate text-dn-accent">
                        {entry.title || 'Untitled'}
                      </div>
                      <div className="truncate text-dn-accent-dim">
                        {entry.description || 'No description'}
                      </div>
                    </div>
                  ))}
                  {entries.length > 5 && (
                    <div className="text-xs text-center pt-2 text-dn-accent-dim">
                      +{entries.length - 5} more entries...
                    </div>
                  )}
                </div>
              )}
            </div>
          </aside>
        )}

        {/* Page content */}
        <div className="flex flex-1 flex-col overflow-y-auto">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
