import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'

type ModalContent = 
  | { type: 'none' }
  | { type: 'alert'; message: string; onConfirm?: () => void }
  | { type: 'confirm'; message: string; onConfirm: () => void; onCancel?: () => void }
  | { type: 'custom'; content: ReactNode }

interface ModalContextValue {
  modalContent: ModalContent
  openAlert: (message: string, onConfirm?: () => void) => void
  openConfirm: (message: string, onConfirm: () => void, onCancel?: () => void) => void
  openCustom: (content: ReactNode) => void
  closeModal: () => void
}

const ModalContext = createContext<ModalContextValue | null>(null)

export function ModalProvider({ children }: { children: ReactNode }) {
  const [modalContent, setModalContent] = useState<ModalContent>({ type: 'none' })

  const closeModal = useCallback(() => {
    setModalContent({ type: 'none' })
  }, [])

  const openAlert = useCallback((message: string, onConfirm?: () => void) => {
    setModalContent({ type: 'alert', message, onConfirm })
  }, [])

  const openConfirm = useCallback((message: string, onConfirm: () => void, onCancel?: () => void) => {
    setModalContent({ type: 'confirm', message, onConfirm, onCancel })
  }, [])

  const openCustom = useCallback((content: ReactNode) => {
    setModalContent({ type: 'custom', content })
  }, [])

  return (
    <ModalContext.Provider value={{ modalContent, openAlert, openConfirm, openCustom, closeModal }}>
      {children}
    </ModalContext.Provider>
  )
}

export function useModal() {
  const ctx = useContext(ModalContext)
  if (!ctx) throw new Error('useModal must be used within ModalProvider')
  return ctx
}
