import { useState, useEffect, useRef } from 'react'
import { useEntryEditor } from '@/context/EntryEditorContext'
import { useModal } from '@/context/ModalContext'
import { useKeyboardLayer } from '@/hooks/useKeyboardLayer'

export function EntryEditorModal() {
  const { isOpen, initialContent, initialTitle, closeEditor, saveEntry } = useEntryEditor()
  const { openConfirm } = useModal()
  const [content, setContent] = useState(initialContent)
  const [title, setTitle] = useState(initialTitle)
  const [saving, setSaving] = useState(false)
  const titleRef = useRef<HTMLInputElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const saveBtnRef = useRef<HTMLButtonElement>(null)
  const cancelBtnRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (isOpen) { setContent(initialContent); setTitle(initialTitle); setSaving(false) }
    else { setContent(''); setTitle('') }
  }, [isOpen, initialContent, initialTitle])

  // Focus title field on open
  useEffect(() => { if (isOpen) setTimeout(() => titleRef.current?.focus(), 0) }, [isOpen])

  const handleTitleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') { e.preventDefault(); textareaRef.current?.focus() }
    if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); textareaRef.current?.focus() }
  }

  const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); saveBtnRef.current?.focus() }
    if (e.key === 'Tab' && e.shiftKey) { e.preventDefault(); titleRef.current?.focus() }
  }

  const handleClose = () => {
    if (title.trim() !== '' || content.trim() !== '') {
      openConfirm('Discard unsaved changes?', () => { closeEditor() })
      return
    }
    closeEditor()
  }

  const handleSave = async () => {
    if (saving) return
    if (title.trim() === '' && content.trim() === '') return
    setSaving(true)
    try {
      await saveEntry(content.trim(), title.trim() || 'Untitled')
    } catch (err) {
      console.error('Failed to save entry:', err)
      setSaving(false)
    }
  }

  useKeyboardLayer('entryEditor', isOpen, (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 's') { e.preventDefault(); handleSave(); return true }
    if (e.key === 'Escape') { e.preventDefault(); handleClose(); return true }
    return false
  })

  if (!isOpen) return null

  return (
    <>
      <div className="fixed inset-0 bg-black/80 z-50" onClick={handleClose} />
      <div className="fixed inset-x-4 top-8 bottom-8 mx-auto max-w-4xl z-50">
        <div className="h-full border-2 shadow-2xl flex flex-col bg-dn-panel border-dn-border">
          {/* Header with title input */}
          <div className="border-b p-4 border-dn-border">
            <input
              ref={titleRef}
              tabIndex={1}
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={handleTitleKeyDown}
              placeholder="Entry title..."
              className="w-full bg-transparent outline-none text-lg font-medium text-dn-accent placeholder-dn-accent-dim"
            />
          </div>

          {/* Description */}
          <div className="flex-1 p-4">
            <textarea
              ref={textareaRef}
              tabIndex={2}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onKeyDown={handleTextareaKeyDown}
              placeholder="Start typing..."
              className="w-full h-full resize-none bg-transparent outline-none text-sm text-dn-accent placeholder-dn-accent-dim"
            />
          </div>

          {/* Footer with actions */}
          <div className="border-t p-3 flex items-center justify-between border-dn-border">
            <span className="text-xs text-dn-accent-dim">
              Save: Ctrl/Cmd + S • Close: Esc • Tab: Next field
            </span>
            <div className="flex items-center gap-2">
              <span className="text-xs text-dn-accent-dim mr-2">{content.length} chars</span>
              <button
                ref={saveBtnRef}
                tabIndex={3}
                onClick={handleSave}
                disabled={saving}
                className="px-3 py-1 text-sm border hover:text-dn-amber transition-colors cursor-pointer border-dn-border hover:border-dn-accent disabled:opacity-50"
              >
                {saving ? '[SAVING...]' : '[SAVE]'}
              </button>
              <button
                ref={cancelBtnRef}
                tabIndex={4}
                onClick={handleClose}
                className="px-3 py-1 text-sm border hover:text-dn-amber transition-colors cursor-pointer border-dn-border hover:border-dn-accent"
              >
                [CANCEL]
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
