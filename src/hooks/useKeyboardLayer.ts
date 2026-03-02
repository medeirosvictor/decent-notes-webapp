// Registers a keyboard handler on a named layer (e.g. 'commandPalette', 'typing', 'navigation').
// Uses refs for both isActive and handler so the registration is stable across renders —
// no effect churn when state changes, and the dispatcher always reads the latest values.
import { useEffect, useRef } from 'react'
import { useKeyboardNav } from '@/context/KeyboardContext'
import type { KeyboardLayer, KeyboardLayerRegistration } from '@/types'

export function useKeyboardLayer(
  layer: KeyboardLayer,
  isActive: boolean,
  handler: (e: KeyboardEvent) => boolean
) {
  const { registerLayer } = useKeyboardNav()
  const handlerRef = useRef(handler)
  handlerRef.current = handler

  const isActiveRef = useRef(isActive)
  isActiveRef.current = isActive

  // Register once on mount, unregister on unmount.
  // The registration reads from refs so it always has fresh values
  // without needing to re-register on every state change.
  useEffect(() => {
    const reg: KeyboardLayerRegistration = {
      layer,
      get isActive() { return isActiveRef.current },
      handler: (e) => handlerRef.current(e),
    }
    return registerLayer(reg)
  }, [layer, registerLayer])
}
