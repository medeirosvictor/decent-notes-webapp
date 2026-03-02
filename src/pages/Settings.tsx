import { useState, useRef, useEffect } from 'react'
import { useSettings, DEFAULT_COLORS } from '@/context/SettingsContext'
import type { Theme, ModeColors } from '@/types'

function ColorPicker({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState(value)

  // Sync preview when the value prop changes externally (e.g. reset, mode switch)
  useEffect(() => { setPreview(value) }, [value])

  // Native "change" event only fires when the picker is closed / color committed
  useEffect(() => {
    const el = inputRef.current
    if (!el) return
    const handleChange = (e: Event) => onChange((e.target as HTMLInputElement).value)
    el.addEventListener('change', handleChange)
    return () => el.removeEventListener('change', handleChange)
  }, [onChange])

  return (
    <label className="flex items-center gap-3">
      <input
        ref={inputRef}
        type="color"
        value={preview}
        // React's onChange maps to DOM "input" — fires on every drag. Only update the local preview.
        onChange={(e) => setPreview(e.target.value)}
        className="w-8 h-8 cursor-pointer border border-dn-border bg-transparent rounded-sm"
      />
      <span className="text-sm flex-1">{label}</span>
      <span className="text-xs font-mono text-dn-accent-dim">{preview}</span>
    </label>
  )
}

export function Settings() {
  const {
    theme, setTheme, crt, setCrt,
    soundEnabled, setSoundEnabled,
    customColors, setModeColor, resetColors,
  } = useSettings()

  const [editingMode, setEditingMode] = useState<Theme>(theme)
  const editingColors = customColors[editingMode]
  const isDefault =
    JSON.stringify(customColors.dark) === JSON.stringify(DEFAULT_COLORS.dark) &&
    JSON.stringify(customColors.light) === JSON.stringify(DEFAULT_COLORS.light)

  const handleColorChange = (key: keyof ModeColors, value: string) => {
    setModeColor(editingMode, key, value)
  }

  return (
    <div className="p-4 md:p-6 space-y-8 max-w-lg">
      {/* General */}
      <div>
        <div className="text-xs tracking-wider uppercase border-b pb-2 mb-4 border-dn-border text-dn-accent-dim">
          {'>'} Settings
        </div>
        <div className="space-y-4">
          <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            className="w-full text-left text-sm py-2 hover:text-dn-amber cursor-pointer">
            [{theme === 'light' ? 'x' : ' '}] Light Mode
          </button>
          <button onClick={() => setCrt(!crt)}
            className="w-full text-left text-sm py-2 hover:text-dn-amber cursor-pointer">
            [{crt ? 'x' : ' '}] CRT Effect
          </button>
          <button onClick={() => setSoundEnabled(!soundEnabled)}
            className="w-full text-left text-sm py-2 hover:text-dn-amber cursor-pointer">
            [{soundEnabled ? 'x' : ' '}] Sound Effects
          </button>
        </div>
      </div>

      {/* Visual Customization */}
      <div>
        <div className="text-xs tracking-wider uppercase border-b pb-2 mb-4 border-dn-border text-dn-accent-dim">
          {'>'} Visual Customization
        </div>

        {/* Mode toggle */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setEditingMode('dark')}
            className={`px-3 py-1 text-sm border cursor-pointer transition-colors ${
              editingMode === 'dark'
                ? 'bg-dn-accent/15 border-dn-accent/30 text-dn-accent'
                : 'border-dn-border text-dn-accent-dim hover:text-dn-amber'
            }`}
          >
            DARK
          </button>
          <button
            onClick={() => setEditingMode('light')}
            className={`px-3 py-1 text-sm border cursor-pointer transition-colors ${
              editingMode === 'light'
                ? 'bg-dn-accent/15 border-dn-accent/30 text-dn-accent'
                : 'border-dn-border text-dn-accent-dim hover:text-dn-amber'
            }`}
          >
            LIGHT
          </button>
          {editingMode !== theme && (
            <span className="text-xs text-dn-accent-dim self-center ml-2">
              (switch to {editingMode} mode to preview)
            </span>
          )}
        </div>

        {/* Color pickers */}
        <div className="space-y-4">
          <ColorPicker label="Background" value={editingColors.bg} onChange={(v) => handleColorChange('bg', v)} />
          <ColorPicker label="Accent" value={editingColors.accent} onChange={(v) => handleColorChange('accent', v)} />
          <ColorPicker label="Sub-Accent" value={editingColors.accentDim} onChange={(v) => handleColorChange('accentDim', v)} />
        </div>

        {/* Reset */}
        <button
          onClick={resetColors}
          disabled={isDefault}
          className={`mt-6 px-4 py-2 text-sm border cursor-pointer transition-colors ${
            isDefault
              ? 'border-dn-border text-dn-accent-dim opacity-50 cursor-not-allowed'
              : 'border-dn-border text-dn-accent hover:text-dn-amber hover:border-dn-accent'
          }`}
        >
          [RESET TO DEFAULTS]
        </button>
      </div>
    </div>
  )
}
