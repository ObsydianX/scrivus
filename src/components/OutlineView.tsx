import { t, richText, formatNumber } from '../localization'
import { getOutlineFolderProgress } from '../folderProgress'
import { FolderProgressIcon } from './FolderProgressIcon'
import { useState, type CSSProperties } from 'react'
import type { OutlineRow, SceneStatus } from '../types'
import { RevisionStatusIcon } from './RevisionStatusIcon'
import { WordCloudModal } from './WordCloudModal'
import { ToolbarFrame } from './PanelFrame'
import type { WordCloudData } from '../wordCloud'

const STATUS_LABELS: Record<SceneStatus | 'inProgress', string> = {
  draft: t("messages.OutlineView.draft"),
  revised: t("messages.OutlineView.revised"),
  needsWork: t("messages.OutlineView.needs.work"),
  complete: t("messages.OutlineView.complete"),
  inProgress: t("messages.OutlineView.in.progress"),
}

function getFolderLabel(row: OutlineRow) {
  return t(row.role === 'act' ? 'common.act' : 'common.chapter')
}

const PACING_COLLAPSED_KEY = 'scrivus-outline-pacing-collapsed'
const PACING_LEGEND: SceneStatus[] = ['draft', 'revised', 'needsWork', 'complete']
const OPTIONAL_COLUMNS = ['comments', 'pov', 'location', 'timeline', 'tags'] as const
type OptionalColumn = typeof OPTIONAL_COLUMNS[number]
const COLUMN_LABELS: Record<OptionalColumn, string> = { comments: t("messages.OutlineView.comments"), pov: t("messages.OutlineView.pov"), location: t("messages.OutlineView.location"), timeline: t("messages.OutlineView.timeline"), tags: t("messages.OutlineView.tags") }
const COLUMNS_KEY = 'scrivus-outline-columns'

function formatReadingTime(words: number, wpm: number) {
  const minutes = words / Math.max(1, wpm)
  return minutes < 1 ? t('reading.lessThanMinute') : t('reading.minutes', { minutes: Math.round(minutes) })
}

// One bar per scene in manuscript order, grouped by chapter. Bar height is
// relative to the longest scene, color follows the scene status.
function PacingStrip({
  sceneRows,
  readingWpm,
  onOpenScene,
}: {
  sceneRows: OutlineRow[]
  readingWpm: number
  onOpenScene: (id: number) => void
}) {
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(PACING_COLLAPSED_KEY) === '1'
    } catch {
      return false
    }
  })

  const toggleCollapsed = () => {
    setCollapsed(prev => {
      const next = !prev
      try {
        localStorage.setItem(PACING_COLLAPSED_KEY, next ? '1' : '0')
      } catch {
        // preference just won't persist
      }
      return next
    })
  }

  const groups: { chapter: string; scenes: OutlineRow[] }[] = []
  for (const row of sceneRows) {
    const lastGroup = groups[groups.length - 1]
    if (lastGroup && lastGroup.chapter === row.chapter) lastGroup.scenes.push(row)
    else groups.push({ chapter: row.chapter, scenes: [row] })
  }

  const maxWords = Math.max(1, ...sceneRows.map(row => row.wordCount))
  const totalWords = sceneRows.reduce((sum, row) => sum + row.wordCount, 0)
  const averageWords = Math.round(totalWords / sceneRows.length)
  const averagePercent = Math.min(100, (averageWords / maxWords) * 100)
  const compact = sceneRows.length < 12

  return (
    <div className="pacing-strip">
      <button
        type="button"
        className="pacing-strip-header"
        onClick={toggleCollapsed}
        title={collapsed ? t("messages.OutlineView.show.pacing.strip") : t("messages.OutlineView.hide.pacing.strip")}
        aria-label={collapsed ? t("messages.OutlineView.show.pacing.strip") : t("messages.OutlineView.hide.pacing.strip")}
        aria-expanded={!collapsed}
      >
        <span className="pacing-strip-title">{t("ui.outline.pacing")}</span>
        {!collapsed && (
          <span className="pacing-strip-average-label">
            {richText("ui.outline.avg.words.scene", { part1: (formatNumber(averageWords)) })}
          </span>
        )}
        {!collapsed && (
          <span className="pacing-strip-legend">
            {PACING_LEGEND.map(status => (
              <span key={status} className={`pacing-legend-item pacing-status-${status}`}>
                {STATUS_LABELS[status]}
              </span>
            ))}
          </span>
        )}
        <span className="pacing-strip-toggle" aria-hidden="true">
          <i className={`ti ti-chevron-${collapsed ? 'up' : 'down'}`} aria-hidden="true" />
        </span>
      </button>
      {!collapsed && (
        <div className="pacing-strip-scroll">
          <div className={`pacing-strip-track${compact ? ' pacing-strip-track-compact' : ''}`}>
            <div
              className="pacing-average-line"
              style={{ '--pacing-average': averagePercent } as CSSProperties}
              title={t("messages.OutlineView.average.scene.length.words", { value1: String(formatNumber(averageWords)) })}
            />
            {groups.map((group, groupIndex) => (
              <div
                key={`${group.chapter}-${groupIndex}`}
                className="pacing-group"
                style={{
                  flexGrow: compact ? undefined : group.scenes.length,
                  '--pacing-scenes': group.scenes.length,
                } as CSSProperties}
              >
                <div className="pacing-group-bars">
                  {group.scenes.map(scene => (
                    <button
                      key={scene.id}
                      type="button"
                      className={`pacing-bar pacing-status-${scene.status}`}
                      style={{ height: `${Math.max(6, (scene.wordCount / maxWords) * 100)}%` }}
                      title={t("messages.OutlineView.words", { value1: String(scene.title), value2: String(group.chapter), value3: String(formatNumber(scene.wordCount)), value4: String(formatReadingTime(scene.wordCount, readingWpm)), value5: String(STATUS_LABELS[scene.status]) })}
                      onClick={() => onOpenScene(scene.id)}
                    />
                  ))}
                </div>
                <div className="pacing-group-label" title={group.chapter}>{group.chapter}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export function OutlineView({
  rows,
  manuscriptWordCount,
  readingWpm,
  collapsedFolderIds,
  onCollapsedFolderIdsChange,
  onOpenScene,
  onOpenCommentsScene,
  loadWordCloud,
  hiddenCloudWords,
  onHiddenCloudWordChange,
  onSceneStatusChange,
  sceneCommentCounts = {},
  readOnly = false,
}: {
  rows: OutlineRow[]
  manuscriptWordCount: number
  readingWpm: number
  collapsedFolderIds: Set<number>
  onCollapsedFolderIdsChange: (ids: Set<number>) => void
  onOpenScene: (id: number, tabIndex?: number) => void
  onOpenCommentsScene: (id: number) => void
  loadWordCloud: (signal: AbortSignal) => Promise<WordCloudData>
  hiddenCloudWords: ReadonlySet<string>
  onHiddenCloudWordChange: (word: string, hidden: boolean) => void
  onSceneStatusChange: (id: number, status: SceneStatus) => void
  sceneCommentCounts?: Record<number, number>
  readOnly?: boolean
}) {
  const sceneRows = rows.filter(row => row.type === 'scene')
  const [columns, setColumns] = useState<OptionalColumn[]>(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(COLUMNS_KEY) ?? 'null')
      if (Array.isArray(saved)) return OPTIONAL_COLUMNS.filter(column => saved.includes(column))
    } catch { /* Fall back to columns containing manuscript data. */ }
    return OPTIONAL_COLUMNS.filter(column => sceneRows.some(row => column === 'comments'
      ? (sceneCommentCounts[row.id] ?? 0) > 0
      : column === 'tags' ? Boolean(row.metadata?.tags.length) : Boolean(row.metadata?.[column])))
  })
  const [expandedSynopsisId, setExpandedSynopsisId] = useState<number | null>(null)
  const [wordCloudOpen, setWordCloudOpen] = useState(false)
  const toggleColumn = (column: OptionalColumn) => {
    const next = columns.includes(column) ? columns.filter(item => item !== column) : [...columns, column]
    setColumns(next)
    try { localStorage.setItem(COLUMNS_KEY, JSON.stringify(next)) } catch { /* Session choice still applies. */ }
  }
  const maxSceneWords = Math.max(1, ...sceneRows.map(row => row.wordCount))
  const folderProgress = getOutlineFolderProgress(rows)
  const folderRows = rows.filter(row => row.type === 'chapter')
  const folderIds = folderRows.map(row => row.id)
  const actCount = folderRows.filter(row => row.role === 'act').length
  const chapterCount = folderRows.filter(row => row.role !== 'act').length
  const collapsedFolderCount = folderIds.filter(id => collapsedFolderIds.has(id)).length
  const sceneCount = sceneRows.length
  const visibleRows: OutlineRow[] = []
  let hiddenDepth: number | null = null
  rows.forEach(row => {
    if (hiddenDepth !== null) {
      if (row.depth > hiddenDepth) return
      hiddenDepth = null
    }
    visibleRows.push(row)
    if (row.type === 'chapter' && collapsedFolderIds.has(row.id)) {
      hiddenDepth = row.depth
    }
  })

  const toggleChapter = (id: number) => {
    const next = new Set(collapsedFolderIds)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    onCollapsedFolderIdsChange(next)
  }

  const expandAllFolders = () => onCollapsedFolderIdsChange(new Set())
  const collapseAllFolders = () => onCollapsedFolderIdsChange(new Set(folderIds))

  return (
    <div data-layout-layer="writing" id="outline-view">
      <ToolbarFrame id="outline-header">
        <div className="outline-title-group">
          <h1>{t("ui.outline.outline")}</h1>
          <div className="outline-folder-actions" aria-label={t("ui.outline.folder.display.controls")}>
            <button
              className="outline-tool-btn"
              onClick={expandAllFolders}
              disabled={folderIds.length === 0 || collapsedFolderCount === 0}
              title={t("ui.outline.expand.all.folders")}
              aria-label={t("ui.outline.expand.all.folders")}
            >
              <i className="ti ti-chevrons-down" aria-hidden="true" />
            </button>
            <button
              className="outline-tool-btn"
              onClick={collapseAllFolders}
              disabled={folderIds.length === 0 || collapsedFolderCount === folderIds.length}
              title={t("ui.outline.collapse.all.folders")}
              aria-label={t("ui.outline.collapse.all.folders")}
            >
              <i className="ti ti-chevrons-up" aria-hidden="true" />
            </button>
          </div>
          <button
            type="button"
            className="outline-tool-btn"
            onClick={() => setWordCloudOpen(true)}
            title={t("ui.outline.word.cloud")}
            aria-label={t("ui.outline.open.word.cloud")}
            aria-haspopup="dialog"
          >
            <i className="ti ti-cloud-star" aria-hidden="true" />
          </button>
        </div>
        <div className="outline-summary" aria-label={t("ui.outline.outline.stats")}>
          <span title={t("ui.outline.act.folders")}>{formatNumber(actCount)} {actCount === 1 ? t("ui.outline.act") : t("ui.outline.acts")}</span>
          <span title={t("ui.outline.chapter.folders")}>{formatNumber(chapterCount)} {chapterCount === 1 ? t("ui.outline.chapter") : t("ui.outline.chapters")}</span>
          <span title={t("ui.outline.scenes")}>{formatNumber(sceneCount)} {sceneCount === 1 ? t("ui.outline.scene") : t("ui.outline.scenes.2")}</span>
          <span title={t("ui.outline.manuscript.words")}>{richText("ui.outline.words", { part1: (formatNumber(manuscriptWordCount)) })}</span>
        </div>
        <details className="outline-columns">
          <summary>{richText("ui.outline.columns", { part1: (<i className="ti ti-columns" aria-hidden="true" />) })}</summary>
          <div>{OPTIONAL_COLUMNS.map(column => <label key={column}><input type="checkbox" checked={columns.includes(column)} onChange={() => toggleColumn(column)} />{COLUMN_LABELS[column]}</label>)}</div>
        </details>
      </ToolbarFrame>

      {rows.length === 0 ? (
        <div className="outline-empty">
          <i className="ti ti-list-details" aria-hidden="true" />
          <p>{t("ui.outline.no.manuscript.scenes.yet")}</p>
        </div>
      ) : (
        <div className="outline-table-wrap">
          <table className="outline-table" data-comments={columns.includes('comments')} data-pov={columns.includes('pov')} data-location={columns.includes('location')} data-timeline={columns.includes('timeline')} data-tags={columns.includes('tags')}>
            <colgroup>
              <col className="outline-col-scene" />
              <col />{/* Synopsis absorbs available space; utility columns stay compact. */}
              <col className="outline-col-status" />
              {columns.includes('comments') && <col className="outline-col-comments" />}
              <col className="outline-col-length" />
              {OPTIONAL_COLUMNS.filter(column => column !== 'comments' && columns.includes(column)).map(column => <col key={column} className={`outline-col-${column}`} />)}
            </colgroup>
            <thead>
              <tr>
                <th>{t("ui.outline.scene.2")}</th>
                <th>{t("ui.outline.synopsis")}</th>
                <th>{t("ui.outline.status")}</th>
                {columns.includes('comments') && <th>{t("ui.outline.comments")}</th>}
                <th>{t("ui.outline.length")}</th>
                {columns.includes('pov') && <th>{t("ui.outline.pov")}</th>}
                {columns.includes('location') && <th>{t("ui.outline.location")}</th>}
                {columns.includes('timeline') && <th>{t("ui.outline.timeline")}</th>}
                {columns.includes('tags') && <th>{t("ui.outline.tags")}</th>}
              </tr>
            </thead>
            <tbody>
              {visibleRows.map(row => (
                <tr
                  key={`${row.type}-${row.id}`}
                  className={`outline-row-${row.type}`}
                  onDoubleClick={row.type === 'scene' ? () => onOpenScene(row.id) : undefined}
                >
                  <td>
                    <div className="outline-title-cell" style={{ '--outline-depth': row.depth } as CSSProperties}>
                      {row.type === 'chapter' ? <>

                          <button
                            className="outline-collapse-btn"
                            onClick={() => toggleChapter(row.id)}
                            title={collapsedFolderIds.has(row.id) ? t("messages.OutlineView.expand.folder") : t("messages.OutlineView.collapse.folder")}
                          >
                            <i className={`ti ti-chevron-${collapsedFolderIds.has(row.id) ? 'right' : 'down'}`} aria-hidden="true" />
                          </button>

                          <i className={`ti ti-${row.role === 'act' ? 'books' : collapsedFolderIds.has(row.id) ? 'folder' : 'folder-open'}`} aria-hidden="true" />

                          <span>{row.title}</span>

                          <span className={`outline-folder-role outline-folder-role-${row.role ?? 'chapter'}`}>{getFolderLabel(row)}</span>

                        </> : <button className="outline-scene-link" onClick={() => onOpenScene(row.id)}>
                          <i className="ti ti-file-text" aria-hidden="true" />
                          <span>{row.title}</span>
                        </button>}
                    </div>
                  </td>
                  <td className="outline-synopsis">{row.type === 'chapter' ? t("ui.outline.scenes.3", { value1: (folderProgress.get(row.id)!.scenes) }) : row.metadata?.synopsis ? <button
                        type="button"
                        className={`outline-synopsis-preview${expandedSynopsisId === row.id ? ' expanded' : ''}`}
                        aria-expanded={expandedSynopsisId === row.id}
                        aria-label={t("messages.OutlineView.synopsis.for", { value1: String(expandedSynopsisId === row.id ? t("phrases.OutlineView.collapse") : t("phrases.OutlineView.expand")), value2: String(row.title) })}
                        title={row.metadata.synopsis}
                        onClick={() => setExpandedSynopsisId(expandedSynopsisId === row.id ? null : row.id)}
                        onDoubleClick={event => event.stopPropagation()}
                      >{row.metadata.synopsis}</button> : <span className="outline-missing-synopsis">{t("ui.outline.no.synopsis.yet")}</span>}</td>
                  <td>
                    {row.type === 'chapter' ? <FolderProgressIcon progress={folderProgress.get(row.id)!} /> : !readOnly ? <label className={`outline-status-select-wrap outline-status-${row.status}`}>
                        <RevisionStatusIcon status={row.status} className="outline-status-icon" />
                        <select
                          className="outline-status-select"
                          value={row.status}
                          aria-label={t("messages.OutlineView.status.for", { value1: String(row.title) })}
                          onChange={e => onSceneStatusChange(row.id, e.target.value as SceneStatus)}
                          onClick={e => e.stopPropagation()}
                          onDoubleClick={e => e.stopPropagation()}
                        >
                          <option value="draft">{t("ui.outline.draft")}</option>
                          <option value="revised">{t("ui.outline.revised")}</option>
                          <option value="needsWork">{t("ui.outline.needs.work")}</option>
                          <option value="complete">{t("ui.outline.complete")}</option>
                        </select>
                      </label> : <span className={`outline-status outline-status-${row.status}`}>
                        <RevisionStatusIcon status={row.status} className="outline-status-icon" />
                        {STATUS_LABELS[row.status]}
                      </span>}
                  </td>
                  {columns.includes('comments') && <td className="outline-comments-cell">
                    {row.type === 'scene' ? (() => {
                        const count = sceneCommentCounts[row.id] ?? 0
                        return count > 0
                          ? (
                            <button
                              type="button"
                              className="outline-comments-link"
                              onClick={() => onOpenCommentsScene(row.id)}
                              title={t("messages.OutlineView.open.in.revision", { value1: String(formatNumber(count)), value2: String(count === 1 ? t("phrases.OutlineView.comment") : t("phrases.OutlineView.comments")) })}
                            >
                              {formatNumber(count)}
                            </button>
                          )
                          : <span className="outline-comments-zero">0</span>
                      })() : <span className="outline-comments-zero">-</span>}
                  </td>}
                  <td className="outline-number"><div className="outline-length"><span>{formatNumber(row.wordCount)}</span>{row.type === 'scene' && <span className="outline-length-track" aria-hidden="true"><span style={{ width: `${(row.wordCount / maxSceneWords) * 100}%` }} /></span>}</div></td>
                  {columns.includes('pov') && <td>{row.metadata?.pov || '—'}</td>}
                  {columns.includes('location') && <td>{row.metadata?.location || '—'}</td>}
                  {columns.includes('timeline') && <td>{row.metadata?.timeline || '—'}</td>}
                  {columns.includes('tags') && <td>{row.metadata?.tags.length ? row.metadata.tags.join(', ') : '—'}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {sceneRows.length > 0 && (
        <PacingStrip sceneRows={sceneRows} readingWpm={readingWpm} onOpenScene={onOpenScene} />
      )}
      {wordCloudOpen && (
        <WordCloudModal
          loadWords={loadWordCloud}
          hiddenWords={hiddenCloudWords}
          onHiddenWordChange={onHiddenCloudWordChange}
          onOpenOccurrence={(sceneId, tabIndex) => {
            setWordCloudOpen(false)
            onOpenScene(sceneId, tabIndex)
          }}
          onClose={() => setWordCloudOpen(false)}
        />
      )}
    </div>
  )
}
