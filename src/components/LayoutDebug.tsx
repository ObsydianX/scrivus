import { t, richText } from '../localization'
import { useEffect, useState } from 'react'

export const LAYOUT_LAYERS = [
  ['writing', t("remaining.LayoutDebug.workspace.surface")],
  ['panels', t("remaining.LayoutDebug.side.panels")],
  ['tools', t("remaining.LayoutDebug.toolbars.and.tabs")],
  ['header', t("remaining.LayoutDebug.app.header")],
  ['effects', t("remaining.LayoutDebug.gradient.overlay")],
  ['popovers', t("remaining.LayoutDebug.menus.and.popovers")],
  ['dialogs', t("remaining.LayoutDebug.dialogs")],
  ['hints', t("remaining.LayoutDebug.tooltips.and.suggestions")],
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
    <aside className="layout-debug" aria-label={t("ui.layoutDebug.layout.layer.inspector")}>
      <header><strong>{t("ui.layoutDebug.layout.layers.dev")}</strong><button onClick={() => setOpen(false)} aria-label={t("ui.layoutDebug.close.layer.inspector")}>×</button></header>
      {LAYOUT_LAYERS.map(([id, label]) => (
        <label key={id}><input type="checkbox" checked={!hidden.includes(id)} onChange={() => setHidden(previous => previous.includes(id) ? previous.filter(value => value !== id) : [...previous, id])} />{label}</label>
      ))}
      <button onClick={() => setHidden([])}>{t("ui.layoutDebug.show.all.layers")}</button>
      <p>{richText("ui.layoutDebug.hidden.layers.keep.their.space.closing.restores.visibility.ctrl", { part1: (<br />) })}</p>
    </aside>
  )
}
