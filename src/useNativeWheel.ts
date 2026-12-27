import { useLayoutEffect, type RefObject } from 'react'

/** React's delegated wheel listener is passive; zoom surfaces need cancellation. */
export function useNativeWheel<T extends Element>(ref: RefObject<T | null>, onWheel: (event: WheelEvent) => void) {
  // Rebind after every commit so conditional/portal surfaces and callback state
  // stay current. Cleanup also handles StrictMode and unmounting the viewer.
  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    const listener = (event: Event) => onWheel(event as WheelEvent)
    element.addEventListener('wheel', listener, { passive: false })
    return () => element.removeEventListener('wheel', listener)
  })
}
