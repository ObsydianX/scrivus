import { useEffect, useState } from 'react'
import type { LoreEntry } from '../types'
import { getLoreNameTerms } from '../loreMatchTerms'

export function LoreKeywordField({ entry, onChange }: { entry: LoreEntry; onChange: (entry: LoreEntry) => void }) {
  const [draft, setDraft] = useState('')
  const auto = getLoreNameTerms(entry.name, entry.prefix, entry.suffix)
  const signature = JSON.stringify(auto.map(term => term.toLocaleLowerCase()))
  useEffect(() => {
    const generated = new Set<string>(JSON.parse(signature))
    const disabled = (entry.disabledNameTerms ?? []).filter(term => generated.has(term.toLocaleLowerCase()))
    if (disabled.length !== (entry.disabledNameTerms ?? []).length) onChange({ ...entry, disabledNameTerms: disabled })
  }, [signature, entry, onChange])
  const commit = (value: string) => {
    const keywords = [...(entry.keywords ?? [])]
    const seen = new Set([...auto, ...keywords].map(term => term.toLocaleLowerCase()))
    for (const part of value.split(',')) {
      const clean = part.trim()
      if (clean && !seen.has(clean.toLocaleLowerCase())) { keywords.push(clean); seen.add(clean.toLocaleLowerCase()) }
    }
    onChange({ ...entry, keywords })
    setDraft('')
  }
  return <div className="lore-entry-field-wrap lore-keyword-wrap">
    <label className="lore-entry-label" htmlFor="lore-keyword-input">KEYWORDS</label>
    <div className="lore-keyword-field">
      {auto.map(term => {
        const disabled = (entry.disabledNameTerms ?? []).some(value => value.toLocaleLowerCase() === term.toLocaleLowerCase())
        return <button type="button" className="lore-keyword-chip lore-keyword-auto" key={term} aria-pressed={!disabled}
          title={disabled ? `Link '${term}' again` : `Stop linking '${term}'`}
          onClick={() => onChange({ ...entry, disabledNameTerms: disabled
            ? (entry.disabledNameTerms ?? []).filter(value => value.toLocaleLowerCase() !== term.toLocaleLowerCase())
            : [...(entry.disabledNameTerms ?? []), term] })}>
          <i className={`ti ${disabled ? 'ti-link-off' : 'ti-link'}`} aria-hidden="true"/><span>{term}</span>
        </button>
      })}
      {(entry.keywords ?? []).map((term, index) => <span tabIndex={0} className="lore-keyword-chip lore-keyword-custom" key={`${term}:${index}`}>
        <span>{term}</span><button type="button" aria-label={`Remove ${term}`} onClick={() => onChange({ ...entry, keywords: entry.keywords?.filter((_, i) => i !== index) })}>×</button>
      </span>)}
      <input id="lore-keyword-input" value={draft} placeholder="Add a keyword" onChange={e => {
        if (e.target.value.includes(',')) commit(e.target.value)
        else setDraft(e.target.value)
      }} onBlur={() => { if (draft.trim()) commit(draft) }} onKeyDown={e => {
        e.stopPropagation()
        if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); commit(draft) }
        if (e.key === 'Backspace' && !draft) { e.preventDefault(); onChange({ ...entry, keywords: entry.keywords?.slice(0, -1) }) }
      }}/>
    </div>
    <small className="lore-keyword-help">Names from the entry link automatically. Click one to turn it off.</small>
  </div>
}
