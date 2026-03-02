import type { Entry } from '@/types'

interface DeleteConfirmationModalProps {
  isOpen: boolean
  entry: Entry | null
  onConfirm: () => void
  onCancel: () => void
}

export function DeleteConfirmationModal({ isOpen, entry, onConfirm, onCancel }: DeleteConfirmationModalProps) {
  if (!isOpen || !entry) return null

  return (
    <>
      <div className="fixed inset-0 bg-black/80 z-50" onClick={onCancel} />
      <div className="fixed inset-x-4 top-20 mx-auto max-w-md z-50">
        <div className="border-2 shadow-2xl bg-dn-panel border-dn-border">
          <div className="border-b p-4 border-dn-border">
            <div className="text-lg font-medium text-red-400">Confirm Deletion</div>
          </div>
          <div className="p-4">
            <div className="text-sm mb-4 text-dn-accent">Are you sure you want to delete this entry?</div>
            <div className="p-3 border rounded text-sm border-dn-border bg-dn-accent/5 text-dn-accent-dim">
              <div className="font-medium mb-1">"{entry.title || 'Untitled'}"</div>
              {entry.description && (
                <div className="text-xs opacity-75">
                  {entry.description.length > 100 ? `${entry.description.substring(0, 100)}...` : entry.description}
                </div>
              )}
            </div>
            <div className="text-xs mt-2 text-red-400">This action cannot be undone.</div>
          </div>
          <div className="border-t p-4 flex gap-3 justify-end border-dn-border">
            <button onClick={onCancel} className="px-4 py-2 text-sm border hover:text-dn-amber transition-colors cursor-pointer border-dn-border hover:border-dn-accent">[CANCEL]</button>
            <button onClick={onConfirm} className="px-4 py-2 text-sm border hover:text-red-400 transition-colors cursor-pointer border-red-400/50 text-red-400 hover:border-red-400">[DELETE]</button>
          </div>
        </div>
      </div>
    </>
  )
}
