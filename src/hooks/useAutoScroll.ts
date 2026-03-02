import { useEffect } from 'react'

/**
 * Hook that automatically scrolls an element into view when the selected index changes
 */
export function useAutoScroll<T extends HTMLElement>(
  isActive: boolean,
  selectedIndex: number,
  itemCount: number,
  containerRef: React.RefObject<T>,
  itemRefs: React.MutableRefObject<(HTMLElement | null)[]>
) {
  useEffect(() => {
    if (isActive && itemCount > 0 && selectedIndex >= 0) {
      const selectedItem = itemRefs.current[selectedIndex]
      const container = containerRef.current
      
      if (selectedItem && container) {
        // Small delay to ensure DOM has updated
        setTimeout(() => {
          selectedItem.scrollIntoView({
            block: 'nearest',
            behavior: 'smooth'
          })
        }, 0)
      }
    }
  }, [isActive, selectedIndex, itemCount, containerRef, itemRefs])
}