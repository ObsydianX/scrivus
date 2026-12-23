import { ThemeMenu } from './ThemeMenu'
import { useState, type CSSProperties } from 'react'
import { themes, previewColors, storeThemes, importTheme, exportTheme, uniqueName, type CustomTheme } from '../customThemes'
import type { ThemeId } from '../types'

export function CustomThemeList({ active, onSelect, onEdit }: {
  active: ThemeId
  onSelect: (id: ThemeId) => void
  onEdit: (id: string) => void
}) {
  const [items, setItems] = useState(themes)
  const [message, setMessage] = useState('')
  const update = (next: CustomTheme[]) => {
    try { storeThemes(next); setItems(themes()) }
    catch { setMessage('The theme changes could not be saved.') }
  }
  const renderTheme = (theme: CustomTheme) => (
    <div key={theme.id} className="theme-option custom-theme-card">
      <button aria-pressed={active === theme.id} onClick={() => onSelect(theme.id)}>
        <span className="theme-swatches" style={previewColors(theme.base, theme.colors) as CSSProperties}>
          {['--app-bg', '--panel-bg-2', '--accent'].map(key => <span key={key} style={{ background: `var(${key})` }} />)}
        </span>
        <span className="custom-theme-name" title={theme.name}>{theme.name}</span>
      </button>
      <button aria-label={`Edit ${theme.name}`} onClick={() => onEdit(theme.id)}><i className="ti ti-pencil" aria-hidden="true" /></button>
      <ThemeMenu label={`More options for ${theme.name}`}>
        <button onClick={() => update([...themes(), { ...theme, id: `custom:${crypto.randomUUID()}`, name: uniqueName(theme.name) }])}>Duplicate</button>
        <button onClick={() => void exportTheme(theme)}>Export</button>
        <button onClick={() => {
          if (!confirm(`Delete ${theme.name}?`)) return
          update(themes().filter(item => item.id !== theme.id))
          if (active === theme.id && !themes().some(item => item.id === theme.id)) onSelect(theme.base as ThemeId)
        }}>Delete</button>
      </ThemeMenu>
    </div>
  )
  return <section className="preferences-theme-section">
    <div className="custom-theme-heading">
      <h3>Your themes</h3>
      <div className="custom-theme-actions">
      <button className="custom-theme-action" onClick={() => onEdit(`new:${active}`)}><i className="ti ti-plus" aria-hidden="true" />New theme</button>
      <label className="custom-theme-action custom-theme-import"><i className="ti ti-upload" aria-hidden="true" />Import theme
        <input type="file" aria-label="Import theme" accept=".scrivustheme,application/json" onChange={async event => {
          const file = event.target.files?.[0]
          if (!file) return
          try {
            const ignored = importTheme(await file.text())
            setItems(themes())
            setMessage(ignored ? `Imported theme. Ignored ${ignored} unknown colors.` : 'Theme imported.')
          } catch (error) { setMessage(error instanceof Error ? error.message : 'The theme could not be read.') }
          event.target.value = ''
        }} />
      </label>
      </div>
    </div>
    {items.length > 0 ? <div className="theme-grid preferences-theme-grid custom-theme-grid">
      {items.map(renderTheme)}
    </div> : <div className="empty-custom-themes">
      <p>Make your own theme, or start from any theme below with ··· › Duplicate and edit.</p>
      <button className="custom-theme-action" onClick={() => onEdit(`new:${active}`)}><i className="ti ti-plus" aria-hidden="true" />New theme</button>
    </div>}
    <p role="status">{message}</p>
  </section>
}
