import { useEffect, useState, useCallback, useRef } from 'react'
import { useSettings } from '@/context/SettingsContext'

const SOUND_FILES = [
  '/sound-effects/hacking/char/single/ui_hacking_charsingle_01.wav',
  '/sound-effects/hacking/char/single/ui_hacking_charsingle_02.wav',
  '/sound-effects/hacking/char/single/ui_hacking_charsingle_03.wav',
  '/sound-effects/hacking/char/single/ui_hacking_charsingle_04.wav',
  '/sound-effects/hacking/char/single/ui_hacking_charsingle_05.wav',
  '/sound-effects/hacking/char/single/ui_hacking_charsingle_06.wav',
]

export function useKeyboardSounds() {
  const { soundEnabled, soundVolume } = useSettings()
  const [windowFocused, setWindowFocused] = useState(true)
  const audioCtxRef = useRef<AudioContext | null>(null)

  // Lazily create AudioContext on first need
  useEffect(() => {
    if (soundEnabled && !audioCtxRef.current) {
      try {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)()
      } catch { /* unsupported */ }
    }
  }, [soundEnabled])

  // Track window focus
  useEffect(() => {
    const onFocus = () => setWindowFocused(true)
    const onBlur = () => setWindowFocused(false)
    window.addEventListener('focus', onFocus)
    window.addEventListener('blur', onBlur)
    return () => { window.removeEventListener('focus', onFocus); window.removeEventListener('blur', onBlur) }
  }, [])

  const playRandomKeySound = useCallback(() => {
    if (!soundEnabled || !audioCtxRef.current) return
    try {
      const file = SOUND_FILES[Math.floor(Math.random() * SOUND_FILES.length)]
      const audio = new Audio(file)
      audio.volume = soundVolume
      audio.play().catch(() => {})
    } catch { /* ignore */ }
  }, [soundEnabled, soundVolume])

  useEffect(() => {
    if (!soundEnabled) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!windowFocused || e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key.length === 1 || e.key === ' ' ||
          ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter', 'Escape', 'Tab', 'Backspace', 'Delete'].includes(e.key)) {
        playRandomKeySound()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [soundEnabled, playRandomKeySound, windowFocused])
}
