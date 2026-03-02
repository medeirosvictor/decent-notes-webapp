import { useSettings } from '@/context/SettingsContext'

export function HelpBox() {
  const { showHelpBox } = useSettings()

  if (!showHelpBox) return null

  return (
    <div className="fixed bottom-4 right-4 z-30 p-3 border-2 shadow-lg max-w-xs bg-dn-panel border-dn-border">
      <div className="text-xs space-y-1 text-dn-accent-dim">
        <div className="font-medium text-dn-accent">Quick Tips</div>
        <div>{'>'} Press <span className="text-dn-accent">/</span> to open command palette</div>
        <div>{'>'} Start typing to create a new note</div>
        <div>{'>'} Click notes to view/edit</div>
        <div>{'>'} Use arrow keys to navigate lists</div>
      </div>
    </div>
  )
}
