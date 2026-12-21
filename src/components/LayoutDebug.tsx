import { useEffect, useState } from 'react'

export const LAYOUT_LAYERS = [
  ['writing', 'Workspace surface'],
  ['panels', 'Side panels'],
  ['tools', 'Toolbars and tabs'],
  ['header', 'App header'],
  ['effects', 'Gradient overlay'],
  ['popovers', 'Menus and popovers'],
  ['dialogs', 'Dialogs'],
  ['hints', 'Tooltips and suggestions'],
] as const

/** Development-only visibility inspection; deliberately leaves layout intact. */
export function LayoutDebug() {
  const [open, setOpen] = useState(false)
  const [hidden, setHidden] = useState<string[]>([])
  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.altKey && event.shiftKey && event.code === 'KeyL') {
        event.preventDefault()
        setOpen(value => !value)
      }
    }
    window.addEventListener('keydown', keydown)
    return () => window.removeEventListener('keydown', keydown)
  }, [])
  useEffect(() => {
    document.documentElement.dataset.hiddenLayoutLayers = open ? hidden.join(' ') : ''
    return () => { delete document.documentElement.dataset.hiddenLayoutLayers }
  }, [open, hidden])
  if (!open) return null
  return (
    <aside className="layout-debug" aria-label="Layout layer inspector">
      <header><strong>Layout layers · dev</strong><button onClick={() => setOpen(false)} aria-label="Close layer inspector">×</button></header>
      {LAYOUT_LAYERS.map(([id, label]) => (
        <label key={id}><input type="checkbox" checked={!hidden.includes(id)} onChange={() => setHidden(previous => previous.includes(id) ? previous.filter(value => value !== id) : [...previous, id])} />{label}</label>
      ))}
      <button onClick={() => setHidden([])}>Show all layers</button>
      <p>Hidden layers keep their space. Closing restores visibility.<br />Ctrl+Alt+Shift+L</p>
    </aside>
  )
}
