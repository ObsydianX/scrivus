import { createContext, useContext, useLayoutEffect, useState, type ComponentPropsWithRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

export type OverlayLayer =
  | 'popover' | 'dialog' | 'editor' | 'hierarchy' | 'image' | 'confirmation'
  | 'recovery' | 'blocking' | 'compile' | 'compile-settings' | 'top-dialog'

type OverlayKind = 'dialog' | 'popover' | 'tooltip' | 'autocomplete'
type OverlayProps = ComponentPropsWithRef<'div'> & { layer?: OverlayLayer }
const OwnerLayer = createContext<OverlayLayer>('popover')

/** A host has no box or stacking context; its children share the app's scope. */
export function OverlayHost() {
  return <div id="app-overlay-host" className="app-overlay-host" />
}

function OverlayPortal({ children }: { children: ReactNode }) {
  const [host, setHost] = useState<HTMLElement | null>(() =>
    typeof document === 'undefined' ? null : document.getElementById('app-overlay-host'))
  useLayoutEffect(() => {
    setHost(document.getElementById('app-overlay-host') ?? document.body)
  }, [])
  // The inline fallback also keeps server-rendered component checks usable.
  return host ? createPortal(children, host) : children
}

function OverlaySurface({ layer, kind, ...props }: OverlayProps & { layer: OverlayLayer; kind: OverlayKind }) {
  return (
    <OverlayPortal>
      <div {...props} data-overlay-layer={layer} data-overlay-kind={kind} />
    </OverlayPortal>
  )
}

/** Semantic roles replace callers' numeric z-index choices. */
export function ModalOverlay({ layer, className = 'modal-overlay', children, ...props }: OverlayProps) {
  const resolvedLayer = layer ?? (className.includes('modal-overlay-top') ? 'top-dialog'
    : className.includes('modal-overlay-blocking') ? 'blocking' : 'dialog')
  return (
    <OwnerLayer.Provider value={resolvedLayer}>
      <OverlaySurface {...props} className={className} layer={resolvedLayer} kind="dialog">{children}</OverlaySurface>
    </OwnerLayer.Provider>
  )
}

/** A popup follows its React owner's layer even though its DOM lives in the host. */
export function PopupOverlay({ layer, kind = 'popover', ...props }: OverlayProps & { kind?: Exclude<OverlayKind, 'dialog'> }) {
  const owner = useContext(OwnerLayer)
  return <OverlaySurface {...props} layer={layer ?? owner} kind={kind} />
}
