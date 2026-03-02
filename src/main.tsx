import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider, createRouter } from '@tanstack/react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { SettingsProvider } from '@/context/SettingsContext'
import { KeyboardNavProvider } from '@/context/KeyboardContext'
import { CommandPaletteProvider, useCommandPalette } from '@/context/CommandPaletteContext'
import { EntryEditorProvider } from '@/context/EntryEditorContext'
import { ModalProvider } from '@/context/ModalContext'
import { CommandPalette } from '@/components/CommandPalette'
import { EntryEditorModal } from '@/components/EntryEditorModal'
import { SearchModal } from '@/components/SearchModal'
import { HelpBox } from '@/components/HelpBox'
import { Modal } from '@/components/Modal'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { routeTree } from './routeTree.gen'
import './index.css'

const router = createRouter({ routeTree })

/**
 * QueryClient is the global cache manager for TanStack Query.
 * All useQuery/useMutation hooks read from and write to this cache.
 *
 * - staleTime: 30s — data is considered "fresh" for 30 seconds after fetching.
 *   During this window, components mounting with the same queryKey get cached
 *   data instantly without a network request.
 * - retry: 1 — retry failed requests once before showing an error.
 */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30 * 1000,
      retry: 1,
    },
  },
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

function NavigationRegistrar() {
  const { registerNavigation } = useCommandPalette()

  const navigate = (path: string) => {
    router.navigate({ to: path })
  }

  useEffect(() => {
    registerNavigation(navigate)
  }, [registerNavigation])

  return null
}

function AppContent() {
  return (
    <QueryClientProvider client={queryClient}>
      <ModalProvider>
        <EntryEditorProvider>
          <CommandPaletteProvider>
            <RouterProvider router={router} />
            <NavigationRegistrar />
            <CommandPalette />
            <EntryEditorModal />
            <SearchModal />
            <HelpBox />
            <Modal />
          </CommandPaletteProvider>
        </EntryEditorProvider>
      </ModalProvider>
    </QueryClientProvider>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <SettingsProvider>
        <KeyboardNavProvider>
          <AppContent />
        </KeyboardNavProvider>
      </SettingsProvider>
    </ErrorBoundary>
  </StrictMode>,
)
