import { useModal } from '@/context/ModalContext'

export function Modal() {
  const { modalContent, closeModal } = useModal()

  if (modalContent.type === 'none') return null

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) closeModal()
  }

  const renderContent = () => {
    switch (modalContent.type) {
      case 'alert':
        return (
          <div className="text-center">
            <div className="mb-6 text-dn-accent">{modalContent.message}</div>
            <button onClick={() => { modalContent.onConfirm?.(); closeModal() }}
              className="px-6 py-2 text-sm border hover:text-dn-amber transition-colors cursor-pointer border-dn-border hover:border-dn-accent">[OK]</button>
          </div>
        )
      case 'confirm':
        return (
          <div className="text-center">
            <div className="mb-6 text-dn-accent">{modalContent.message}</div>
            <div className="flex gap-3 justify-center">
              <button onClick={() => { modalContent.onCancel?.(); closeModal() }}
                className="px-4 py-2 text-sm border hover:text-dn-amber transition-colors cursor-pointer border-dn-border hover:border-dn-accent">[CANCEL]</button>
              <button onClick={() => { modalContent.onConfirm(); closeModal() }}
                className="px-4 py-2 text-sm border hover:text-dn-amber transition-colors cursor-pointer border-dn-border hover:border-dn-accent">[CONFIRM]</button>
            </div>
          </div>
        )
      case 'custom':
        return modalContent.content
      default:
        return null
    }
  }

  return (
    <>
      <div className="fixed inset-0 bg-black/80 z-50" onClick={handleBackdropClick} />
      <div className="fixed inset-x-4 top-1/2 -translate-y-1/2 mx-auto max-w-md z-50">
        <div className="border-2 shadow-2xl p-6 bg-dn-panel border-dn-border">
          {renderContent()}
        </div>
      </div>
    </>
  )
}
