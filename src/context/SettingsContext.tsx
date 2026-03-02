import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import type { SettingsContextValue, Theme, ModeColors, CustomColors } from '@/types'

// ── Defaults ──────────────────────────────────────────────
export const DEFAULT_COLORS: CustomColors = {
  dark:  { bg: '#0b0e07', accent: '#39ff14', accentDim: '#2ab80e' },
  light: { bg: '#d4d0c8', accent: '#0d7a00', accentDim: '#2d9a1a' },
}

// ── Color helpers ─────────────────────────────────────────
function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace('#', ''), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b]
    .map(c => Math.round(Math.max(0, Math.min(255, c))).toString(16).padStart(2, '0'))
    .join('')
}

function blend(c1: string, c2: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(c1)
  const [r2, g2, b2] = hexToRgb(c2)
  return rgbToHex(
    r1 + (r2 - r1) * t,
    g1 + (g2 - g1) * t,
    b1 + (b2 - b1) * t,
  )
}

function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map(c => c / 255)
  return 0.299 * r + 0.587 * g + 0.114 * b
}

function derivePanel(bg: string): string {
  // Light bg → darken slightly, dark bg → lighten slightly
  return luminance(bg) < 0.5
    ? blend(bg, '#ffffff', 0.04)
    : blend(bg, '#000000', 0.06)
}

function deriveBorder(bg: string, accent: string): string {
  return blend(bg, accent, 0.2)
}

function applyColorsToDOM(colors: ModeColors) {
  const el = document.documentElement
  el.style.setProperty('--color-dn-bg', colors.bg)
  el.style.setProperty('--color-dn-panel', derivePanel(colors.bg))
  el.style.setProperty('--color-dn-accent', colors.accent)
  el.style.setProperty('--color-dn-accent-dim', colors.accentDim)
  el.style.setProperty('--color-dn-border', deriveBorder(colors.bg, colors.accent))
}

// ── LocalStorage helpers ──────────────────────────────────
function loadColors(): CustomColors {
  try {
    const stored = localStorage.getItem('dn-custom-colors')
    if (stored) {
      const parsed = JSON.parse(stored)
      // Validate structure
      if (parsed.dark?.bg && parsed.dark?.accent && parsed.dark?.accentDim &&
          parsed.light?.bg && parsed.light?.accent && parsed.light?.accentDim) {
        return parsed
      }
    }
  } catch { /* fall through */ }
  return DEFAULT_COLORS
}

function saveColors(colors: CustomColors) {
  localStorage.setItem('dn-custom-colors', JSON.stringify(colors))
}

// ── Context ───────────────────────────────────────────────
const SettingsContext = createContext<SettingsContextValue | null>(null)

export function SettingsProvider({ children }: { children: ReactNode }) {
  // Theme
  const [theme, setThemeState] = useState<Theme>(
    () => (localStorage.getItem('dn-theme') as Theme) || 'dark',
  )
  // Visual
  const [crt, setCrtState] = useState(
    () => localStorage.getItem('dn-crt') !== 'off',
  )
  const [customColors, setCustomColors] = useState<CustomColors>(loadColors)

  // Sound
  const [soundEnabled, setSoundEnabledState] = useState(
    () => localStorage.getItem('dn-sound-enabled') === 'true',
  )
  const [soundVolume, setSoundVolumeState] = useState(
    () => Number(localStorage.getItem('dn-sound-volume')) || 0.3,
  )

  // UI
  const [showHelpBox, setShowHelpBoxState] = useState(
    () => localStorage.getItem('dn-help-box') !== 'off',
  )
  const [sidebarVisible, setSidebarVisibleState] = useState(
    () => localStorage.getItem('dn-sidebar') !== 'off',
  )

  // ── Apply theme class + colors to DOM ──
  useEffect(() => {
    document.body.classList.toggle('light', theme === 'light')
    applyColorsToDOM(customColors[theme])
  }, [theme, customColors])

  // ── Setters ──
  const setTheme = useCallback((t: Theme) => {
    localStorage.setItem('dn-theme', t)
    setThemeState(t)
  }, [])

  const setCrt = useCallback((v: boolean) => {
    localStorage.setItem('dn-crt', v ? 'on' : 'off')
    setCrtState(v)
  }, [])

  const setModeColor = useCallback((mode: Theme, key: keyof ModeColors, value: string) => {
    setCustomColors(prev => {
      const next = { ...prev, [mode]: { ...prev[mode], [key]: value } }
      saveColors(next)
      return next
    })
  }, [])

  const resetColors = useCallback(() => {
    setCustomColors(DEFAULT_COLORS)
    saveColors(DEFAULT_COLORS)
  }, [])

  const setSoundEnabled = useCallback((v: boolean) => {
    localStorage.setItem('dn-sound-enabled', v.toString())
    setSoundEnabledState(v)
  }, [])

  const setSoundVolume = useCallback((v: number) => {
    const clamped = Math.max(0, Math.min(1, v))
    localStorage.setItem('dn-sound-volume', clamped.toString())
    setSoundVolumeState(clamped)
  }, [])

  const setShowHelpBox = useCallback((v: boolean) => {
    localStorage.setItem('dn-help-box', v ? 'on' : 'off')
    setShowHelpBoxState(v)
  }, [])

  const setSidebarVisible = useCallback((v: boolean) => {
    localStorage.setItem('dn-sidebar', v ? 'on' : 'off')
    setSidebarVisibleState(v)
  }, [])

  return (
    <SettingsContext.Provider value={{
      theme, setTheme, light: theme === 'light',
      crt, setCrt,
      customColors, setModeColor, resetColors,
      soundEnabled, setSoundEnabled,
      soundVolume, setSoundVolume,
      showHelpBox, setShowHelpBox,
      sidebarVisible, setSidebarVisible,
    }}>
      {children}
    </SettingsContext.Provider>
  )
}

export function useSettings() {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider')
  return ctx
}
