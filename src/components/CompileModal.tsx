import { t, richText, type MessageKey } from '../localization'
import { ModalOverlay } from './Overlay'
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { COMPILE_STYLE_PRESETS, LOREM_PREVIEW } from '../constants'
import type { CompileChapterEntry, CompileFormat, ProjectStyles } from '../types'

type CompileStylePreset = typeof COMPILE_STYLE_PRESETS[number]
const presetLabels: Record<CompileStylePreset, MessageKey> = {
  'Standard Manuscript': 'dialogs.compile.presets.standard',
  'Proof Copy': 'dialogs.compile.presets.proof',
  'Manuscript (Shunn)': 'dialogs.compile.presets.shunn',
}

function folderLabel(chapter: CompileChapterEntry) {
  return chapter.role === 'act' ? t("dialogs.compile.options.act") : t("dialogs.compile.options.chapter")
}

function isRowInFolderRange(chapters: CompileChapterEntry[], parentIndex: number, index: number) {
  if (index === parentIndex) return true
  if (index < parentIndex) return false
  const parentDepth = chapters[parentIndex]?.depth ?? 0
  for (let i = parentIndex + 1; i <= index; i++) {
    const depth = chapters[i]?.depth ?? 0
    if (depth <= parentDepth) return false
  }
  return true
}

type CompileModalProps = {
  loading: boolean
  busy?: boolean
  inert?: boolean
  chapters: CompileChapterEntry[]
  format: CompileFormat
  frontMatter: boolean
  includeActHeadings: boolean
  includeSceneTitles: boolean
  collapsed: Record<string, boolean>
  style: CompileStylePreset
  projectStyles: ProjectStyles
  onClose: () => void
  onFormatChange: (format: CompileFormat) => void
  onStyleChange: (style: CompileStylePreset) => void
  onFrontMatterChange: (value: boolean) => void
  onIncludeActHeadingsChange: (value: boolean) => void
  onIncludeSceneTitlesChange: (value: boolean) => void
  onSelectionChange: (fileId: string, value: string) => void
  onIncludeChange: (updates: Record<string, boolean>) => void
  onCollapsedChange: (updates: Record<string, boolean>) => void
  onOpenStyles: () => void
  onExport: (chapters: CompileChapterEntry[]) => void
  onCreateReviewPackage: (chapters: CompileChapterEntry[]) => void
}

export function CompileModal({
  loading,
  busy = false,
  inert = false,
  chapters,
  format,
  frontMatter,
  includeActHeadings,
  includeSceneTitles,
  collapsed,
  style,
  projectStyles,
  onClose,
  onFormatChange,
  onStyleChange,
  onFrontMatterChange,
  onIncludeActHeadingsChange,
  onIncludeSceneTitlesChange,
  onSelectionChange,
  onIncludeChange,
  onCollapsedChange,
  onOpenStyles,
  onExport,
  onCreateReviewPackage,
}: CompileModalProps) {
  const [draftChapters, setDraftChapters] = useState(chapters)
  const [draftCollapsed, setDraftCollapsed] = useState(collapsed)
  const sceneListRef = useRef<HTMLDivElement | null>(null)
  const pendingSceneListScrollRef = useRef<number | null>(null)

  useEffect(() => {
    setDraftChapters(chapters)
  }, [chapters])

  useEffect(() => {
    setDraftCollapsed(collapsed)
  }, [collapsed])

  const preserveSceneListScroll = () => {
    const list = sceneListRef.current
    if (!list) return
    const scrollTop = list.scrollTop
    pendingSceneListScrollRef.current = scrollTop
    requestAnimationFrame(() => {
      if (sceneListRef.current) sceneListRef.current.scrollTop = scrollTop
    })
  }

  useLayoutEffect(() => {
    const scrollTop = pendingSceneListScrollRef.current
    if (scrollTop === null || !sceneListRef.current) return
    sceneListRef.current.scrollTop = scrollTop
    requestAnimationFrame(() => {
      if (sceneListRef.current) sceneListRef.current.scrollTop = scrollTop
      if (pendingSceneListScrollRef.current === scrollTop) pendingSceneListScrollRef.current = null
    })
  }, [draftChapters])

  const collapsedKey = (folderId: number) => `folder:${folderId}`
  const isChapterCollapsed = (chapter: CompileChapterEntry) => draftCollapsed[collapsedKey(chapter.folderId)] === true
  const chapterHasChildren = (chapter: CompileChapterEntry, index: number) => (
    chapter.scenes.length > 0
    || draftChapters.some((_, candidateIndex) => isRowInFolderRange(draftChapters, index, candidateIndex) && candidateIndex !== index)
  )
  const isChapterHidden = (index: number) => {
    let childDepth = draftChapters[index]?.depth ?? 0
    for (let i = index - 1; i >= 0; i--) {
      const candidateDepth = draftChapters[i]?.depth ?? 0
      if (candidateDepth >= childDepth) continue
      if (isChapterCollapsed(draftChapters[i])) return true
      childDepth = candidateDepth
      if (childDepth === 0) break
    }
    return false
  }
  const toggleChapterCollapsed = (chapter: CompileChapterEntry) => {
    const key = collapsedKey(chapter.folderId)
    const nextValue = !draftCollapsed[key]
    setDraftCollapsed(prev => ({ ...prev, [key]: nextValue }))
    onCollapsedChange({ [key]: nextValue })
  }
  const setAllCollapsed = (collapsed: boolean) => {
    const updates: Record<string, boolean> = {}
    draftChapters.forEach((chapter, index) => {
      if (chapterHasChildren(chapter, index)) updates[collapsedKey(chapter.folderId)] = collapsed
    })
    setDraftCollapsed(prev => ({ ...prev, ...updates }))
    onCollapsedChange(updates)
  }
  const setAllIncluded = (included: boolean) => {
    const updates: Record<string, boolean> = {}
    draftChapters.forEach(chapter => {
      updates[`folder:${chapter.folderId}`] = included
      chapter.scenes.forEach(scene => {
        updates[`scene:${scene.fileId}`] = included
      })
    })
    preserveSceneListScroll()
    setDraftChapters(prev => prev.map(chapter => ({
      ...chapter,
      included,
      scenes: chapter.scenes.map(scene => ({ ...scene, included })),
    })))
    onIncludeChange(updates)
  }

  // Derived preview styling for the current format + style preset.
  const isProofPreview = format === 'docx' && style === 'Proof Copy'
  const isShunnPreview = format === 'docx' && style === 'Manuscript (Shunn)'
  const isEpubPreview = format === 'epub'
  const preview = {
    headingFont: isProofPreview ? 'Courier New, Courier, monospace'
      : isShunnPreview ? '"Times New Roman", Times, serif'
        : isEpubPreview ? 'Georgia, serif' : projectStyles.chapter.font,
    headingSize: isProofPreview || isShunnPreview ? '12pt' : isEpubPreview ? '18pt' : `${projectStyles.chapter.size}pt`,
    headingWeight: isProofPreview || isEpubPreview ? 700 : isShunnPreview ? 400 : projectStyles.chapter.bold ? 700 : 400,
    headingStyle: (isProofPreview || isShunnPreview || isEpubPreview ? 'normal' : projectStyles.chapter.italic ? 'italic' : 'normal') as 'normal' | 'italic',
    headingAlign: (isProofPreview || isShunnPreview || isEpubPreview ? 'center' : 'left') as 'center' | 'left',
    chapterText: isProofPreview ? t("remaining.CompileModal.chapter.one") : t("remaining.CompileModal.chapter.one.2"),
    sceneText: isProofPreview ? t("remaining.CompileModal.scene.one") : t("remaining.CompileModal.scene.one.2"),
    bodyFont: isProofPreview ? 'Courier New, Courier, monospace'
      : isShunnPreview ? '"Times New Roman", Times, serif'
        : isEpubPreview ? 'Georgia, serif' : projectStyles.body.font,
    bodySize: isProofPreview || isShunnPreview || isEpubPreview ? '12pt' : `${projectStyles.body.size}pt`,
    bodyAlign: (isProofPreview ? 'justify'
      : isShunnPreview || isEpubPreview ? 'left'
        : projectStyles.body.justification === 'both' ? 'justify'
          : projectStyles.body.justification) as 'left' | 'center' | 'right' | 'justify',
    bodyIndent: isProofPreview || isShunnPreview ? '2em'
      : isEpubPreview ? '1.25em'
        : projectStyles.body.firstLineIndent ? '2em' : '0',
    lineHeight: isProofPreview || isShunnPreview ? 2 : isEpubPreview ? 1.5 : projectStyles.body.lineSpacing,
  }

  return (
    <ModalOverlay layer="compile" className="modal-overlay compile-overlay"
      inert={inert}
      onClick={busy ? undefined : onClose}
    >
      <div
        className="compile-dialog"
        onClick={e => e.stopPropagation()}
      >
        <div className="compile-header">
          <span className="compile-title">
            {t("dialogs.compile.compile.manuscript")}
          </span>
          <div className="compile-header-actions">
            {!loading && (
              <select className="compile-preset-select"
                value={style}
                disabled={format === 'epub' || busy}
                title={format === 'epub' ? t("dialogs.compile.options.style.presets.apply.to.docx.exports.e.readers.control.epub") : undefined}
                onChange={event => onStyleChange(event.target.value as CompileStylePreset)}
                data-format={format}
              >
                {COMPILE_STYLE_PRESETS.map(preset => (
                  <option key={preset} value={preset}>{t(presetLabels[preset])}</option>
                ))}
              </select>
            )}
            <button className="compile-close-button"
              onClick={busy ? undefined : onClose}
            >
              <i className="ti ti-x" />
            </button>
          </div>
        </div>

        {loading ? (
            <div className="compile-loading">
              {richText("dialogs.compile.reading.scenes", { part1: (<span className="compile-loading-ellipsis" aria-hidden="true">...</span>) })}
            </div>
          ) : (
            <div className="compile-body">
              <div className="compile-options">
                <div className="compile-section-label">
                  {t("dialogs.compile.format")}
                </div>
                <label className="compile-option">
                  {richText("dialogs.compile.docx", { part1: (<input className="compile-checkbox"
                    type="radio"
                    name="compile-format"
                    checked={format === 'docx'}
                    onChange={() => onFormatChange('docx')}
                  />) })}
                </label>
                <label className="compile-option">
                  {richText("dialogs.compile.epub", { part1: (<input className="compile-checkbox"
                    type="radio"
                    name="compile-format"
                    checked={format === 'epub'}
                    onChange={() => onFormatChange('epub')}
                  />) })}
                </label>

                <div className="compile-section-label-spaced">
                  {t("dialogs.compile.front.matter")}
                </div>
                <label className="compile-option">
                  {richText("dialogs.compile.cover.page", { part1: (<input
                    type="checkbox"
                    checked={frontMatter}
                    onChange={e => onFrontMatterChange(e.target.checked)}
                  />) })}
                </label>

                <div className="compile-section-label-spaced">
                  {t("dialogs.compile.structure")}
                </div>
                <label className="compile-option">
                  {richText("dialogs.compile.include.act.headings", { part1: (<input
                    type="checkbox"
                    checked={includeActHeadings}
                    onChange={e => onIncludeActHeadingsChange(e.target.checked)}
                  />) })}
                </label>
                <label className="compile-option-spaced">
                  {richText("dialogs.compile.include.scene.titles", { part1: (<input
                    type="checkbox"
                    checked={includeSceneTitles}
                    onChange={e => onIncludeSceneTitlesChange(e.target.checked)}
                  />) })}
                </label>
              </div>

              <div className="compile-preview-pane">
                <div className="compile-preview-label">
                  {t("dialogs.compile.preview")}
                </div>
                <div className="compile-preview-paper">
                  <div className="compile-preview-heading" style={{ fontFamily: preview.headingFont, fontSize: preview.headingSize, fontWeight: preview.headingWeight, fontStyle: preview.headingStyle, textAlign: preview.headingAlign }}>
                    {preview.chapterText}
                  </div>
                  {includeSceneTitles && (
                    <div className="compile-preview-scene-heading" style={{ fontFamily: preview.headingFont, fontSize: preview.headingSize, fontWeight: preview.headingWeight, fontStyle: preview.headingStyle }}>
                      {preview.sceneText}
                    </div>
                  )}
                  {LOREM_PREVIEW.split('\n\n').map((para, i) => (
                    <p className="compile-preview-paragraph" key={i} style={{ fontFamily: preview.bodyFont, fontSize: preview.bodySize, textAlign: preview.bodyAlign, textIndent: preview.bodyIndent, lineHeight: preview.lineHeight }}>
                      {para.trim()}
                    </p>
                  ))}
                </div>
              </div>

              <div className="compile-selection-pane">
                <div className="compile-selection-header">
                  <span>{t("dialogs.compile.scene.selection")}</span>
                  <span className="compile-selection-actions">
                    <button className="compile-tree-action"
                      type="button"
                      title={t("dialogs.compile.expand.all")}
                      onClick={() => setAllCollapsed(false)}
                    >
                      <i className="ti ti-chevrons-down" aria-hidden="true" />
                    </button>
                    <button className="compile-tree-action"
                      type="button"
                      title={t("dialogs.compile.collapse.all")}
                      onClick={() => setAllCollapsed(true)}
                    >
                      <i className="ti ti-chevrons-up" aria-hidden="true" />
                    </button>
                    <button className="compile-bulk-action"
                      type="button"
                      title={t("dialogs.compile.select.all")}
                      onClick={() => setAllIncluded(true)}
                    >
                      {t("dialogs.compile.all")}
                    </button>
                    <button className="compile-bulk-action"
                      type="button"
                      title={t("dialogs.compile.select.none")}
                      onClick={() => setAllIncluded(false)}
                    >
                      {t("dialogs.compile.none")}
                    </button>
                  </span>
                </div>
                <div ref={sceneListRef} className="compile-scene-list compile-scene-list-layout">
                  {draftChapters.map((chapter, ci) => {
                    if (isChapterHidden(ci)) return null
                    const canCollapse = chapterHasChildren(chapter, ci)
                    const chapterCollapsed = isChapterCollapsed(chapter)
                    return (
                    <div className="compile-chapter-group" key={chapter.folderId} >
                      <div className="compile-chapter-row" style={{ '--compile-depth': chapter.depth ?? 0 } as CSSProperties}>
                        {canCollapse ? (
                            <button className="compile-chapter-toggle"
                              type="button"
                              title={chapterCollapsed ? t("dialogs.compile.options.expand") : t("dialogs.compile.options.collapse")}
                              onClick={() => toggleChapterCollapsed(chapter)}
                            >
                              <i className={`ti ti-chevron-${chapterCollapsed ? 'right' : 'down'}`} aria-hidden="true" />
                            </button>
                          ) : <span className="compile-chapter-toggle-placeholder"  />}
                        <input
                          type="checkbox"
                          className="compile-checkbox"
                          checked={chapter.included}
                          disabled={busy}
                          onChange={e => {
                            const checked = e.target.checked
                            const updates: Record<string, boolean> = {}
                            draftChapters.forEach((ch, i) => {
                              if (!isRowInFolderRange(draftChapters, ci, i)) return
                              updates[`folder:${ch.folderId}`] = checked
                              for (const scene of ch.scenes) updates[`scene:${scene.fileId}`] = checked
                            })
                            preserveSceneListScroll()
                            setDraftChapters(prev => (
                              prev.map((ch, i) => {
                                if (!isRowInFolderRange(prev, ci, i)) return ch
                                return {
                                  ...ch,
                                  included: checked,
                                  scenes: ch.scenes.map(s => ({ ...s, included: checked })),
                                }
                              })
                            ))
                            onIncludeChange(updates)
                          }}
                        />
                        <span className="compile-chapter-title">
                          {chapter.label}
                        </span>
                        <span className="compile-chapter-role">
                          {folderLabel(chapter)}
                        </span>
                      </div>

                      {!chapterCollapsed && chapter.scenes.map((scene, si) => (
                        <div className="compile-scene-row" key={scene.docId} style={{ '--compile-depth': chapter.depth ?? 0 } as CSSProperties}>
                          <input className="compile-scene-checkbox"
                            type="checkbox"
                            checked={scene.included}
                            disabled={busy}
                            onChange={e => {
                              const checked = e.target.checked
                              preserveSceneListScroll()
                              setDraftChapters(prev => prev.map((ch, ci2) => {
                                if (ci2 !== ci) return ch
                                const newScenes = ch.scenes.map((s, si2) =>
                                  si2 !== si ? s : { ...s, included: checked }
                                )
                                const anyIncluded = newScenes.some(s => s.included)
                                return { ...ch, included: anyIncluded, scenes: newScenes }
                              }))
                              onIncludeChange({
                                [`folder:${chapter.folderId}`]: checked || chapter.scenes.some((s, si2) => si2 !== si && s.included),
                                [`scene:${scene.fileId}`]: checked,
                              })
                            }}
                          />
                          <span className="compile-scene-title" data-included={scene.included}>
                            {scene.label}
                          </span>
                          <select className="compile-draft-select"
                            value={scene.selectedTab}
                            disabled={!scene.included || busy}
                            onChange={e => {
                              const val = e.target.value
                              preserveSceneListScroll()
                              setDraftChapters(prev => prev.map((ch, ci2) =>
                                ci2 !== ci ? ch : {
                                  ...ch,
                                  scenes: ch.scenes.map((s, si2) =>
                                    si2 !== si ? s : { ...s, selectedTab: val }
                                  ),
                                }
                              ))
                              onSelectionChange(scene.fileId, val)
                            }}
                          >
                            <option value="__last__">{t("dialogs.compile.use.last.tab")}</option>
                            {scene.tabs.map(t => (
                              <option key={t} value={t}>{t}</option>
                            ))}
                          </select>
                        </div>
                      ))}
                    </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

        <div className="compile-footer">
          <button className="modal-btn" onClick={onOpenStyles} disabled={busy}>
            {richText("dialogs.compile.styles", { part1: (<i className="ti ti-palette" aria-hidden="true" />) })}
          </button>
          <div className="compile-footer-actions">
            <button className="modal-btn" onClick={onClose} disabled={busy}>
              {t("dialogs.compile.cancel")}
            </button>
            <button
              className="modal-btn modal-btn-primary"
              onClick={() => onCreateReviewPackage(draftChapters)}
              disabled={loading || busy || draftChapters.every(ch => !ch.included)}
            >
              {t("dialogs.compile.create.review.package")}
            </button>
            <button
              className="modal-btn modal-btn-primary"
              onClick={() => onExport(draftChapters)}
              disabled={loading || busy || draftChapters.every(ch => !ch.included)}
            >
              {t("dialogs.compile.export")}
            </button>
          </div>
        </div>
      </div>
    </ModalOverlay>
  )
}
