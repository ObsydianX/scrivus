import { t, richText } from '../localization'
import { PanelFrame, PanelHeader } from './PanelFrame'
import type { RefObject } from 'react'
import type { SearchResult } from '../search'
import type { FindReplaceMatch } from '../findReplacePreview'

function MatchExcerpt({ before, match, after }: Omit<FindReplaceMatch, 'title'>) {
  return <>{before}<mark>{match}</mark>{after}</>
}

export function SearchPanel({
  open,
  query,
  results,
  loading,
  inputRef,
  onQueryChange,
  onClose,
  onOpenResult,
}: {
  open: boolean
  query: string
  results: SearchResult[]
  loading: boolean
  inputRef: RefObject<HTMLInputElement | null>
  onQueryChange: (query: string) => void
  onClose: () => void
  onOpenResult: (result: SearchResult) => void
}) {
  if (!open) return null

  return (
    <PanelFrame id="search-panel">
      <PanelHeader id="search-panel-header">
        {richText("ui.search.search", { part1: (<button onClick={onClose}>
          <i className="ti ti-x" aria-hidden="true" />
        </button>) })}
      </PanelHeader>
      <div id="search-input-wrap">
        <input
          id="search-input"
          ref={inputRef}
          type="text"
          placeholder={t("ui.search.search.all.scenes")}
          value={query}
          onChange={e => onQueryChange(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'z' || e.key === 'y') e.stopPropagation()
            if (e.key === 'Escape') onClose()
          }}
        />
      </div>
      <div id="search-results">
        {loading && <div id="search-empty">{t("ui.search.searching")}</div>}
        {!loading && query.trim() && results.length === 0 && (
          <div id="search-empty">{t("ui.search.no.results.found")}</div>
        )}
        {!loading && !query.trim() && (
          <div id="search-empty">{t("ui.search.type.to.search")}</div>
        )}
        {!loading && results.map((result, i) => (
          <div key={i} className="search-result" onClick={() => onOpenResult(result)}>
            <div className="search-result-title">
              {result.title}
              {result.tabName && <span className="search-result-tab"> - {result.tabName}</span>}
            </div>
            <div className="search-result-excerpt">
              {(() => {
                const q = query.toLowerCase()
                const idx = result.excerpt.toLowerCase().indexOf(q)
                if (idx === -1) return result.excerpt
                return (
                  <MatchExcerpt
                    before={result.excerpt.slice(0, idx)}
                    match={result.excerpt.slice(idx, idx + query.length)}
                    after={result.excerpt.slice(idx + query.length)}
                  />
                )
              })()}
            </div>
            <div className="search-result-source">{result.source === 'Manuscript' ? t('search.source.manuscript') : result.source === 'Notes' ? t('search.source.notes') : result.source === 'Trash' ? t('search.source.trash') : result.source}</div>
          </div>
        ))}
      </div>
    </PanelFrame>
  )
}

export function FindReplacePanel({
  open,
  find,
  replace,
  scope,
  status,
  preview,
  undoAvailable,
  inputRef,
  onFindChange,
  onReplaceChange,
  onScopeChange,
  onClose,
  onReplaceOne,
  onReplaceAll,
  onUndoReplaceAll,
}: {
  open: boolean
  find: string
  replace: string
  scope: 'scene' | 'manuscript'
  status: string
  preview: { matches: FindReplaceMatch[]; message?: string }
  undoAvailable: boolean
  inputRef: RefObject<HTMLInputElement | null>
  onFindChange: (value: string) => void
  onReplaceChange: (value: string) => void
  onScopeChange: (scope: 'scene' | 'manuscript') => void
  onClose: () => void
  onReplaceOne: () => void
  onReplaceAll: () => void
  onUndoReplaceAll: () => void
}) {
  if (!open) return null

  return (
    <PanelFrame id="fnr-panel">
      <PanelHeader id="fnr-panel-header">
        {richText("ui.search.find.replace", { part1: (<button onClick={onClose}>
          <i className="ti ti-x" aria-hidden="true" />
        </button>) })}
      </PanelHeader>
      <div id="fnr-body">
        <input
          ref={inputRef}
          type="text"
          placeholder={t("ui.search.find")}
          value={find}
          onChange={e => onFindChange(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'z' || e.key === 'y') e.stopPropagation()
            if (e.key === 'Escape') onClose()
          }}
        />
        <input
          type="text"
          placeholder={t("ui.search.replace.with")}
          value={replace}
          onChange={e => onReplaceChange(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'z' || e.key === 'y') e.stopPropagation()
            if (e.key === 'Escape') onClose()
          }}
        />
        <div id="fnr-scope">
          <button
            className={scope === 'scene' ? 'active' : ''}
            onClick={() => onScopeChange('scene')}
          >
            {t("ui.search.current.scene")}
          </button>
          <button
            className={scope === 'manuscript' ? 'active' : ''}
            onClick={() => onScopeChange('manuscript')}
          >
            {t("ui.search.manuscript")}
          </button>
        </div>
        <div id="fnr-actions">
          <button type="button" className="fnr-action-btn" disabled={!find.trim()} onClick={onReplaceOne}>
            {t("ui.search.replace")}
          </button>
          <button type="button" className="fnr-action-btn" disabled={!find.trim()} onClick={onReplaceAll}>
            {t("ui.search.replace.all")}
          </button>
        </div>
        {undoAvailable && scope === 'manuscript' && (
          <button type="button" className="fnr-action-btn" onClick={onUndoReplaceAll}>
            {t("ui.search.undo.last.replace.all")}
          </button>
        )}
      </div>
      {status && <div id="fnr-status" role="status">{status}</div>}
      {find.trim() && (
        <section id="fnr-results" aria-label={t("ui.search.matches.to.replace")}>
          {preview.matches.map(({ title, before, match, after }, index) => (
            <div className="fnr-result" key={index}>
              <div className="search-result-title" title={title}>{title}</div>
              <div className="search-result-excerpt"><MatchExcerpt before={before} match={match} after={after} /></div>
            </div>
          ))}
          {preview.message ? (
            <div className="fnr-preview-message" role="status">{preview.message}</div>
          ) : preview.matches.length === 0 && (
            <div className="fnr-preview-message" role="status">{t("ui.search.no.matches.found")}</div>
          )}
        </section>
      )}
    </PanelFrame>
  )
}
