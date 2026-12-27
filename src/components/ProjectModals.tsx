import { isCoverImagePath } from '../imagePaths'
import { ThemeMenu } from './ThemeMenu'
import { CustomThemeList } from './CustomThemeList'
import { ThemeBuilder } from './ThemeBuilder'
import { t, richText, formatNumber } from '../localization'
import { ModalOverlay, type OverlayLayer } from './Overlay'
import { useEffect, useRef, useState } from 'react'
import { convertFileSrc } from '@tauri-apps/api/core'
import { DEFAULT_BACKUP_SETTINGS, DEFAULT_MANUSCRIPT_ID, DEFAULT_STYLES, normalizeProjectSettings, normalizeProjectStyles } from '../constants'
import type { BackupSettings, BodyStyle, EditorStyle, Manuscript, ProjectSettings, ProjectStyles, ThemeId } from '../types'
import { evaluateProjectExpression, isValidProjectVariableName } from '../projectExpressions'
import { type BinderWordCountDisplay } from '../binderWordCounts'
import { ProjectVariablesPanel } from './ProjectVariablesPanel'

// What to do with the project cover image when the settings are saved.
export type CoverImageAction =
  | { type: 'keep' }
  | { type: 'set'; sourcePath: string }
  | { type: 'remove' }
export type ManuscriptCoverImageActions = Record<string, CoverImageAction>

export function ProjectSettingsModal({
  settings,
  manuscripts,
  activeManuscriptId,
  styles,
  dictionaryWords,
  loreDictionaryWords,
  projectPath,
  activeTab,
  onTabChange,
  onPickCoverImage,
  onPickBackupFolder,
  onOpenBackupFolder,
  onCancel,
  onSave,
}: {
  settings: ProjectSettings
  manuscripts: Manuscript[]
  activeManuscriptId: string
  styles: ProjectStyles
  dictionaryWords: string[]
  loreDictionaryWords: readonly string[]
  projectPath: string | null
  activeTab: 'book' | 'variables' | 'styles' | 'backups' | 'dictionary'
  onTabChange: (tab: 'book' | 'variables' | 'styles' | 'backups' | 'dictionary') => void
  onPickCoverImage: () => Promise<string | null>
  onPickBackupFolder: () => Promise<string | null>
  onOpenBackupFolder: (settings: BackupSettings) => Promise<void>
  onCancel: () => void
  onSave: (settings: ProjectSettings, manuscripts: Manuscript[], styles: ProjectStyles, dictionaryWords: string[], coverActions: ManuscriptCoverImageActions) => void
}) {
  const [local, setLocal] = useState<ProjectSettings>(() => normalizeProjectSettings(settings))
  const [localManuscripts, setLocalManuscripts] = useState<Manuscript[]>(manuscripts)
  const [activeBookManuscriptId, setActiveBookManuscriptId] = useState(() =>
    manuscripts.some(manuscript => manuscript.id === activeManuscriptId)
      ? activeManuscriptId
      : manuscripts[0]?.id ?? DEFAULT_MANUSCRIPT_ID)
  const [localStyles, setLocalStyles] = useState<ProjectStyles>(() => normalizeProjectStyles(styles))
  const [localDictionary, setLocalDictionary] = useState<string[]>(dictionaryWords)
  const [dictionaryInput, setDictionaryInput] = useState('')
  const [styleTab, setStyleTab] = useState<'chapter' | 'body' | 'editor'>('chapter')
  const [coverActions, setCoverActions] = useState<ManuscriptCoverImageActions>({})
  const [variableName, setVariableName] = useState('')
  const [variableValue, setVariableValue] = useState('')
  const [variableCategoryId, setVariableCategoryId] = useState('')
  const [newVariableCategoryName, setNewVariableCategoryName] = useState('')
  const [collapsedVariableCategories, setCollapsedVariableCategories] = useState<Set<string>>(new Set())
  const [draggedVariableCategoryId, setDraggedVariableCategoryId] = useState<string | null>(null)
  const [variableCategoryDropId, setVariableCategoryDropId] = useState<string | null>(null)
  const draggedVariableCategoryIdRef = useRef<string | null>(null)
  const [draggedVariable, setDraggedVariable] = useState<{ name: string; categoryId: string } | null>(null)
  const [variableDropTarget, setVariableDropTarget] = useState<{ name: string; categoryId: string } | null>(null)
  const draggedVariableRef = useRef<{ name: string; categoryId: string } | null>(null)

  const activeManuscript = localManuscripts.find(manuscript => manuscript.id === activeBookManuscriptId) ?? localManuscripts[0] ?? null
  const activeCoverAction = activeManuscript ? coverActions[activeManuscript.id] ?? { type: 'keep' as const } : { type: 'keep' as const }
  const coverPreviewSrc = activeCoverAction.type === 'set'
    ? convertFileSrc(activeCoverAction.sourcePath)
    : activeCoverAction.type === 'remove'
      ? null
      : activeManuscript?.coverImage && isCoverImagePath(activeManuscript.coverImage) && projectPath
        ? convertFileSrc(`${projectPath}/${activeManuscript.coverImage}`.replace(/\\/g, '/'))
        : null

  const patchActiveManuscript = (patch: Partial<Manuscript>) => {
    if (!activeManuscript) return
    setLocalManuscripts(prev => prev.map(manuscript =>
      manuscript.id === activeManuscript.id ? { ...manuscript, ...patch } : manuscript
    ))
  }

  const setActiveCoverAction = (action: CoverImageAction) => {
    if (!activeManuscript) return
    setCoverActions(prev => ({ ...prev, [activeManuscript.id]: action }))
  }

  const fonts = ['Georgia', 'Times New Roman', 'Garamond', 'Palatino', 'Arial', 'Helvetica', 'Courier New']

  const setChapterStyle = (patch: Partial<ProjectStyles['chapter']>) => {
    setLocalStyles(prev => ({ ...prev, chapter: { ...prev.chapter, ...patch } }))
  }

  const setBodyStyle = (patch: Partial<BodyStyle>) => {
    setLocalStyles(prev => ({ ...prev, body: { ...prev.body, ...patch } }))
  }

  const setEditorStyle = (patch: Partial<EditorStyle>) => {
    setLocalStyles(prev => ({ ...prev, editor: { ...prev.editor, ...patch } }))
  }

  const setBackupSettings = (patch: Partial<BackupSettings>) => {
    setLocal(prev => ({ ...prev, backups: { ...prev.backups, ...patch } }))
  }

  const addDictionaryWord = () => {
    const word = dictionaryInput.trim()
    if (!word) return
    setLocalDictionary(prev => {
      if (prev.some(item => item.toLocaleLowerCase() === word.toLocaleLowerCase())) return prev
      return [...prev, word].sort((a, b) => a.localeCompare(b))
    })
    setDictionaryInput('')
  }
  const missingBackupFolder = !local.backups.useDefaultLocation && !local.backups.backupFolder.trim()

  const addVariable = () => {
    const name = variableName.trim()
    if (!variableValue.trim()) return
    const value = variableValue.trim()
    if (!isValidProjectVariableName(name)) return
    setLocal(prev => ({
      ...prev,
      variables: { ...prev.variables, [name]: value },
      variableCategories: prev.variableCategories.map(category => category.id === variableCategoryId
        ? { ...category, variableNames: [...category.variableNames.filter(variableName => variableName !== name), name] }
        : { ...category, variableNames: category.variableNames.filter(variableName => variableName !== name) }),
    }))
    setVariableName('')
    setVariableValue('')
  }

  const addVariableCategory = () => {
    const name = newVariableCategoryName.trim()
    if (!name) return
    const id = `variable-category-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
    setLocal(prev => ({
      ...prev,
      variableCategories: [...prev.variableCategories, { id, name, variableNames: [] }],
    }))
    setVariableCategoryId(id)
    setNewVariableCategoryName('')
  }

  const removeVariable = (name: string) => {
    setLocal(prev => {
      const variables = { ...prev.variables }
      delete variables[name]
      return {
        ...prev,
        variables,
        variableCategories: prev.variableCategories.map(category => ({
          ...category,
          variableNames: category.variableNames.filter(variableName => variableName !== name),
        })),
      }
    })
  }

  const moveVariableToCategory = (name: string, categoryId: string) => {
    setLocal(prev => ({
      ...prev,
      variableCategories: prev.variableCategories.map(category => ({
        ...category,
        variableNames: category.id === categoryId
          ? [...category.variableNames.filter(variableName => variableName !== name), name]
          : category.variableNames.filter(variableName => variableName !== name),
      })),
    }))
  }

  const reorderVariableCategory = (targetId?: string) => {
    const sourceId = draggedVariableCategoryIdRef.current
    if (!sourceId || sourceId === targetId) return
    setLocal(prev => {
      const categories = [...prev.variableCategories]
      const sourceIndex = categories.findIndex(category => category.id === sourceId)
      if (sourceIndex < 0 || (targetId && !categories.some(category => category.id === targetId))) return prev
      const [moved] = categories.splice(sourceIndex, 1)
      const targetIndex = targetId ? categories.findIndex(category => category.id === targetId) : categories.length
      categories.splice(targetIndex < 0 ? categories.length : targetIndex, 0, moved)
      return { ...prev, variableCategories: categories }
    })
  }

  const reorderVariable = (targetCategoryId: string, targetName?: string) => {
    const source = draggedVariableRef.current
    if (!source) return
    if (targetName === source.name && targetCategoryId === source.categoryId) return
    setLocal(prev => {
      const categorizedNames = new Set(prev.variableCategories.flatMap(category => category.variableNames))
      const uncategorizedNames = Object.keys(prev.variables).filter(name => !categorizedNames.has(name) && name !== source.name)
      const categories = prev.variableCategories.map(category => ({
        ...category,
        variableNames: category.variableNames.filter(name => name !== source.name),
      }))

      if (targetCategoryId) {
        const targetCategory = categories.find(category => category.id === targetCategoryId)
        if (!targetCategory) return prev
        const targetIndex = targetName ? targetCategory.variableNames.indexOf(targetName) : -1
        targetCategory.variableNames.splice(targetIndex < 0 ? targetCategory.variableNames.length : targetIndex, 0, source.name)
        return { ...prev, variableCategories: categories }
      }

      const targetIndex = targetName ? uncategorizedNames.indexOf(targetName) : -1
      uncategorizedNames.splice(targetIndex < 0 ? uncategorizedNames.length : targetIndex, 0, source.name)
      const orderedNames = [...uncategorizedNames, ...Object.keys(prev.variables).filter(name => !uncategorizedNames.includes(name))]
      const variables = Object.fromEntries(orderedNames.map(name => [name, prev.variables[name]]))
      return { ...prev, variables, variableCategories: categories }
    })
  }

  const NumberField = ({
    value,
    min,
    max,
    step = 1,
    onChange,
  }: {
    value: number
    min: number
    max: number
    step?: number
    onChange: (value: number) => void
  }) => {
    const clamp = (next: number) => Number.isFinite(next) ? Math.min(max, Math.max(min, next)) : min
    return (
      <div className="number-stepper">
        <input
          className="modal-input modal-input-sm"
          type="number"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={e => onChange(clamp(Number(e.target.value)))}
        />
        <div className="number-stepper-buttons">
          <button type="button" onClick={() => onChange(clamp(value + step))}>
            <i className="ti ti-chevron-up" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => onChange(clamp(value - step))}>
            <i className="ti ti-chevron-down" aria-hidden="true" />
          </button>
        </div>
      </div>
    )
  }

  return (
    <ModalOverlay className="modal-overlay">
      <div className={`modal-box project-settings-modal${activeTab === 'variables' ? ' variables-layout' : ''}`}>
        <p className="modal-title">{t("dialogs.project.project.settings")}</p>
        <div className="modal-tabs">
          {([
            ['book', t("dialogs.project.options.book.info")],
            ['variables', t("dialogs.project.options.variables")],
            ['styles', t("dialogs.project.options.styles")],
            ['backups', t("dialogs.project.options.backups")],
            ['dictionary', t("dialogs.project.options.dictionary")],
          ] as const).map(([tab, label]) => (
            <button
              key={tab}
              className={`modal-tab${activeTab === tab ? ' active' : ''}`}
              onClick={() => onTabChange(tab)}
            >
              {label}
            </button>
          ))}
        </div>

        {activeTab === 'book' && (
          <div className="modal-fields">
            <div className="manuscript-book-tabs" role="tablist" aria-label={t("dialogs.project.manuscripts")}>
              {localManuscripts.map(manuscript => (
                <button
                  key={manuscript.id}
                  type="button"
                  className={`manuscript-book-tab${activeBookManuscriptId === manuscript.id ? ' active' : ''}`}
                  onClick={() => setActiveBookManuscriptId(manuscript.id)}
                >
                  {manuscript.name || manuscript.title || t("dialogs.project.untitled.manuscript")}
                </button>
              ))}
            </div>
            {activeManuscript && (
              <>

                <div className="modal-field">
                  <label className="modal-label">{t("dialogs.project.manuscript.name")}</label>
                  <input
                    className="modal-input"
                    value={activeManuscript.name}
                    onChange={e => patchActiveManuscript({ name: e.target.value })}
                  />
                </div>

                <div className="modal-field">
                  <label className="modal-label">{t("dialogs.project.novel.title")}</label>
                  <input
                    className="modal-input"
                    value={activeManuscript.title}
                    onChange={e => patchActiveManuscript({ title: e.target.value })}
                  />
                </div>

                <div className="modal-field">
                  <label className="modal-label">{t("dialogs.project.subtitle")}</label>
                  <input
                    className="modal-input"
                    value={activeManuscript.subtitle}
                    onChange={e => patchActiveManuscript({ subtitle: e.target.value })}
                  />
                </div>

                <div className="modal-field">
                  <label className="modal-label">{t("dialogs.project.author")}</label>
                  <input
                    className="modal-input"
                    value={activeManuscript.author}
                    onChange={e => patchActiveManuscript({ author: e.target.value })}
                  />
                </div>

                <div className="modal-field">
                  <label className="modal-label">{t("dialogs.project.cover.image")}</label>
                  <div className="cover-image-field">
                    <div className="cover-image-preview">
                      {coverPreviewSrc ? <img src={coverPreviewSrc} alt={t("dialogs.project.book.cover.preview")} draggable={false} /> : <i className="ti ti-photo" aria-hidden="true" />}
                    </div>
                    <div className="cover-image-actions">
                      <button
                        type="button"
                        className="welcome-btn"
                        onClick={async () => {
                          const sourcePath = await onPickCoverImage()
                          if (sourcePath) setActiveCoverAction({ type: 'set', sourcePath })
                        }}
                      >
                        {t("dialogs.project.choose.image")}
                      </button>
                      {coverPreviewSrc && (
                        <button
                          type="button"
                          className="welcome-btn"
                          onClick={() => setActiveCoverAction(activeManuscript.coverImage ? { type: 'remove' } : { type: 'keep' })}
                        >
                          {t("dialogs.project.remove")}
                        </button>
                      )}
                      <span className="cover-image-hint">{t("dialogs.project.used.as.the.cover.for.epub.exports")}</span>
                    </div>
                  </div>
                </div>

              </>
            )}
          </div>
        )}

        {activeTab === 'styles' && (
          <div className="project-styles-panel">
            <div className="style-tabs">
              {([
                ['chapter', t("messages.ProjectModals.chapter.title")],
                ['body', t("messages.ProjectModals.prose")],
                ['editor', t("messages.ProjectModals.editor")],
              ] as const).map(([tab, label]) => (
                <button
                  key={tab}
                  className={`style-tab${styleTab === tab ? ' active' : ''}`}
                  onClick={() => setStyleTab(tab)}
                >
                  {label}
                </button>
              ))}
            </div>

            {styleTab === 'chapter' && (
              <div className="modal-fields style-editor-grid">
                <div className="modal-field">
                  <label className="modal-label">{t("dialogs.project.font")}</label>
                  <select className="modal-select" value={localStyles.chapter.font}
                    onChange={e => setChapterStyle({ font: e.target.value })}>
                    {fonts.map(f => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
                <div className="modal-field">
                  <label className="modal-label">{t("dialogs.project.size.pt")}</label>
                  <NumberField
                    value={localStyles.chapter.size}
                    min={8}
                    max={72}
                    onChange={size => setChapterStyle({ size })}
                  />
                </div>
                <div className="modal-checkboxes">
                  <label className="modal-checkbox-label">
                    {richText("dialogs.project.bold", { part1: (<input type="checkbox" checked={localStyles.chapter.bold}
                      onChange={e => setChapterStyle({ bold: e.target.checked })} />) })}
                  </label>
                  <label className="modal-checkbox-label">
                    {richText("dialogs.project.italic", { part1: (<input type="checkbox" checked={localStyles.chapter.italic}
                      onChange={e => setChapterStyle({ italic: e.target.checked })} />) })}
                  </label>
                </div>
                <div className="style-preview" style={{
                  fontFamily: localStyles.chapter.font,
                  fontSize: localStyles.chapter.size * 0.72,
                  fontWeight: localStyles.chapter.bold ? 700 : 400,
                  fontStyle: localStyles.chapter.italic ? 'italic' : 'normal',
                }}>
                  {t("dialogs.project.chapter.one")}
                </div>
                <button className="welcome-btn style-reset-btn" onClick={() => setChapterStyle(DEFAULT_STYLES.chapter)}>
                  {t("dialogs.project.reset.chapter.title")}
                </button>
              </div>
            )}

            {styleTab === 'body' && (
              <div className="modal-fields style-editor-grid">
                <div className="modal-field">
                  <label className="modal-label">{t("dialogs.project.font")}</label>
                  <select className="modal-select" value={localStyles.body.font}
                    onChange={e => setBodyStyle({ font: e.target.value })}>
                    {fonts.map(f => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
                <div className="modal-field">
                  <label className="modal-label">{t("dialogs.project.size.pt")}</label>
                  <NumberField
                    value={localStyles.body.size}
                    min={8}
                    max={72}
                    onChange={size => setBodyStyle({ size })}
                  />
                </div>
                <div className="modal-field">
                  <label className="modal-label">{t("dialogs.project.alignment")}</label>
                  <select className="modal-select" value={localStyles.body.justification}
                    onChange={e => setBodyStyle({ justification: e.target.value as BodyStyle['justification'] })}>
                    <option value="left">{t("dialogs.project.left")}</option>
                    <option value="center">{t("dialogs.project.center")}</option>
                    <option value="right">{t("dialogs.project.right")}</option>
                    <option value="both">{t("dialogs.project.justified")}</option>
                  </select>
                </div>
                <div className="modal-field">
                  <label className="modal-label">{t("dialogs.project.line.spacing")}</label>
                  <NumberField
                    value={localStyles.body.lineSpacing}
                    min={1}
                    max={72}
                    step={0.5}
                    onChange={lineSpacing => setBodyStyle({ lineSpacing })}
                  />
                </div>
                <label className="modal-checkbox-label">
                  {richText("dialogs.project.first.line.indent", { part1: (<input type="checkbox" checked={localStyles.body.firstLineIndent}
                    onChange={e => setBodyStyle({ firstLineIndent: e.target.checked })} />) })}
                </label>
                <div className="style-preview" style={{
                  fontFamily: localStyles.body.font,
                  fontSize: localStyles.body.size * 0.75,
                  textAlign: localStyles.body.justification === 'both' ? 'justify' : localStyles.body.justification,
                  lineHeight: localStyles.body.lineSpacing,
                }}>
                  <span className="dialog-preview-prose" data-indented={localStyles.body.firstLineIndent}>
                    {t("dialogs.project.the.road.out.of.calver.runs.north.until.it")}
                  </span>
                </div>
                <button className="welcome-btn style-reset-btn" onClick={() => setBodyStyle(DEFAULT_STYLES.body)}>
                  {t("dialogs.project.reset.prose")}
                </button>
              </div>
            )}

            {styleTab === 'editor' && (
              <div className="modal-fields style-editor-grid">
                <div className="modal-field">
                  <label className="modal-label">{t("dialogs.project.editor.font")}</label>
                  <select className="modal-select" value={localStyles.editor.font}
                    onChange={e => setEditorStyle({ font: e.target.value })}>
                    {fonts.map(f => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
                <div className="modal-field">
                  <label className="modal-label">{t("dialogs.project.editor.size.pt")}</label>
                  <NumberField
                    value={localStyles.editor.size}
                    min={8}
                    max={36}
                    onChange={size => setEditorStyle({ size })}
                  />
                </div>
                <div className="modal-field">
                  <label className="modal-label">{t("dialogs.project.line.height")}</label>
                  <NumberField
                    value={localStyles.editor.lineHeight}
                    min={1}
                    max={3}
                    step={0.05}
                    onChange={lineHeight => setEditorStyle({ lineHeight })}
                  />
                </div>
                <div className="modal-field">
                  <label className="modal-label">{t("dialogs.project.writing.width.px")}</label>
                  <NumberField
                    value={localStyles.editor.contentWidth}
                    min={480}
                    max={1200}
                    step={20}
                    onChange={contentWidth => setEditorStyle({ contentWidth })}
                  />
                </div>
                <div className="style-preview editor-style-preview" style={{
                  fontFamily: localStyles.editor.font,
                  fontSize: localStyles.editor.size * 0.75,
                  lineHeight: localStyles.editor.lineHeight,
                  maxWidth: Math.min(localStyles.editor.contentWidth, 520),
                }}>
                  {t("dialogs.project.begin.writing.the.editor.can.stay.comfortable.without.changing")}
                </div>
                <button className="welcome-btn style-reset-btn" onClick={() => setEditorStyle(DEFAULT_STYLES.editor)}>
                  {t("dialogs.project.reset.editor")}
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'variables' && (
          <ProjectVariablesPanel settings={local} onChange={updater => setLocal(updater)} />
        )}

        {false && (
          <div className="modal-fields project-variables-panel">
            <p className="project-variables-help">
              {richText("dialogs.project.use.variables.in.prose.and.lorebook.text.with.expressions", { part1: (<code>{t("dialogs.project.year.character.age")}</code>), part2: (<code>{t("dialogs.project.year.ha.age")}</code>) })}
            </p>
            <div className="project-variable-category-add-row">
              <input
                className="modal-input"
                value={newVariableCategoryName}
                onChange={e => setNewVariableCategoryName(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addVariableCategory() } }}
                placeholder={t("dialogs.project.new.category.name")}
                aria-label={t("dialogs.project.new.variable.category.name")}
              />
              <button type="button" className="welcome-btn" disabled={!newVariableCategoryName.trim()} onClick={addVariableCategory}>
                {t("dialogs.project.add.category")}
              </button>
            </div>
            <div className="project-variable-add-row">
              <input
                className="modal-input"
                value={variableName}
                onChange={e => setVariableName(e.target.value)}
                placeholder={t("dialogs.project.variable.name")}
                aria-label={t("dialogs.project.variable.name")}
              />
              <input
                className="modal-input"
                value={variableValue}
                onChange={e => setVariableValue(e.target.value)}
                placeholder={t("dialogs.project.number.or.expression")}
                aria-label={t("dialogs.project.variable.value.or.expression")}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addVariable() } }}
              />
              <select
                className="modal-select"
                value={variableCategoryId}
                onChange={e => setVariableCategoryId(e.target.value)}
                aria-label={t("dialogs.project.variable.category")}
              >
                <option value="">{t("dialogs.project.uncategorized")}</option>
                {local.variableCategories.map(category => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
              <button
                type="button"
                className="welcome-btn"
                disabled={!isValidProjectVariableName(variableName.trim()) || !variableValue.trim()}
                onClick={addVariable}
              >
                {t("dialogs.project.add")}
              </button>
            </div>
            {Object.entries(local.variables).length === 0 && local.variableCategories.length === 0 ? (
              <div className="dictionary-empty">{t("dialogs.project.no.project.variables.defined")}</div>
            ) : (
              <div className="project-variable-categories">
                {[...local.variableCategories, {
                  id: '',
                  name: t('common.uncategorized'),
                  variableNames: Object.keys(local.variables).filter(name =>
                    !local.variableCategories.some(category => category.variableNames.includes(name))),
                }].filter(category => category.id || category.variableNames.length > 0).map(category => {
                  const collapsed = collapsedVariableCategories.has(category.id || '__uncategorized')
                  const collapseId = category.id || '__uncategorized'
                  return (
                    <div key={collapseId}>
                    {category.id && variableCategoryDropId === category.id && draggedVariableCategoryId !== category.id && (
                      <div className="drop-line project-variable-category-drop-line" />
                    )}
                    <section
                      className={`project-variable-category${draggedVariableCategoryId === category.id ? ' dragging' : ''}`}
                      onDragOver={event => {
                        if (!category.id || !draggedVariableCategoryIdRef.current) return
                        event.preventDefault()
                        setVariableCategoryDropId(category.id)
                      }}
                      onDrop={event => {
                        if (!category.id || !draggedVariableCategoryIdRef.current) return
                        event.preventDefault()
                        reorderVariableCategory(category.id)
                        setVariableCategoryDropId(null)
                      }}
                    >
                      <div className="project-variable-category-header">
                        {category.id ? (
                          <span
                            className="project-variable-drag-handle"
                            draggable
                            title={t("dialogs.project.drag.to.reorder.category")}
                            onDragStart={event => {
                              event.stopPropagation()
                              draggedVariableCategoryIdRef.current = category.id
                              setDraggedVariableCategoryId(category.id)
                              event.dataTransfer.effectAllowed = 'move'
                            }}
                            onDragEnd={() => {
                              draggedVariableCategoryIdRef.current = null
                              setDraggedVariableCategoryId(null)
                              setVariableCategoryDropId(null)
                            }}
                          >
                            <i className="ti ti-grip-vertical" aria-hidden="true" />
                          </span>
                        ) : <span className="project-variable-drag-spacer" />}
                        <button
                          type="button"
                          className="project-variable-category-toggle"
                          aria-expanded={!collapsed}
                          onClick={() => setCollapsedVariableCategories(prev => {
                            const next = new Set(prev)
                            if (next.has(collapseId)) next.delete(collapseId)
                            else next.add(collapseId)
                            return next
                          })}
                        >
                          <i className={`ti ti-chevron-${collapsed ? 'right' : 'down'}`} aria-hidden="true" />
                        </button>
                        {category.id ? (
                          <input
                            className="project-variable-category-name"
                            value={category.name}
                            aria-label={t("dialogs.project.variable.category.name")}
                            onChange={e => setLocal(prev => ({
                              ...prev,
                              variableCategories: prev.variableCategories.map(item => item.id === category.id
                                ? { ...item, name: e.target.value }
                                : item),
                            }))}
                          />
                        ) : <span className="project-variable-category-name-static">{category.name}</span>}
                        <span className="project-variable-category-count">{category.variableNames.length}</span>
                        {category.id && (
                          <button
                            type="button"
                            className="project-variable-category-remove"
                            title={t("dialogs.project.options.remove.value1.category", { value1: (category.name) })}
                            aria-label={t("dialogs.project.options.remove.value1.category", { value1: (category.name) })}
                            onClick={() => {
                              if (variableCategoryId === category.id) setVariableCategoryId('')
                              setLocal(prev => ({
                                ...prev,
                                variableCategories: prev.variableCategories.filter(item => item.id !== category.id),
                              }))
                            }}
                          >
                            <i className="ti ti-x" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                      {!collapsed && (
                        <div className="project-variable-list">
                          {category.variableNames.length === 0 ? (
                            <div className="project-variable-category-empty">{t("dialogs.project.no.variables.in.this.category")}</div>
                          ) : category.variableNames.map(name => (
                            <div
                              className={`project-variable-row${draggedVariable?.name === name ? ' dragging' : ''}${variableDropTarget?.name === name && variableDropTarget.categoryId === category.id ? ' drop-target' : ''}`}
                              key={name}
                              onDragOver={event => {
                                if (!draggedVariableRef.current) return
                                event.preventDefault()
                                event.stopPropagation()
                                setVariableDropTarget({ name, categoryId: category.id })
                              }}
                              onDrop={event => {
                                if (!draggedVariableRef.current) return
                                event.preventDefault()
                                event.stopPropagation()
                                reorderVariable(category.id, name)
                                setVariableDropTarget(null)
                              }}
                            >
                              <span
                                className="project-variable-drag-handle"
                                draggable
                                title={t("dialogs.project.drag.to.reorder.or.move.variable")}
                                onDragStart={event => {
                                  event.stopPropagation()
                                  const source = { name, categoryId: category.id }
                                  draggedVariableRef.current = source
                                  setDraggedVariable(source)
                                  event.dataTransfer.effectAllowed = 'move'
                                }}
                                onDragEnd={() => {
                                  draggedVariableRef.current = null
                                  setDraggedVariable(null)
                                  setVariableDropTarget(null)
                                }}
                              >
                                <i className="ti ti-grip-vertical" aria-hidden="true" />
                              </span>
                              <code>{name}</code>
                              <input
                                className={`modal-input${evaluateProjectExpression(name, local.variables) === null ? ' project-expression-input-invalid' : ''}`}
                                value={local.variables[name]}
                                aria-label={t("dialogs.project.options.value1.value.or.expression", { value1: (name) })}
                                onChange={e => {
                                  const nextValue = e.target.value
                                  setLocal(prev => ({
                                    ...prev,
                                    variables: { ...prev.variables, [name]: nextValue },
                                  }))
                                }}
                              />
                              <select
                                className="modal-select project-variable-category-select"
                                value={category.id}
                                aria-label={t("dialogs.project.options.value1.category", { value1: (name) })}
                                onChange={e => moveVariableToCategory(name, e.target.value)}
                              >
                                <option value="">{t("dialogs.project.uncategorized")}</option>
                                {local.variableCategories.map(option => (
                                  <option key={option.id} value={option.id}>{option.name}</option>
                                ))}
                              </select>
                              <button type="button" title={t("dialogs.project.options.remove.value1", { value1: (name) })} aria-label={t("dialogs.project.options.remove.value1", { value1: (name) })} onClick={() => removeVariable(name)}>
                                <i className="ti ti-x" aria-hidden="true" />
                              </button>
                            </div>
                          ))}
                          <div
                            className="project-variable-drop-end"
                            onDragOver={event => {
                              if (!draggedVariableRef.current) return
                              event.preventDefault()
                              event.stopPropagation()
                            }}
                            onDrop={event => {
                              if (!draggedVariableRef.current) return
                              event.preventDefault()
                              event.stopPropagation()
                              reorderVariable(category.id)
                              setVariableDropTarget(null)
                            }}
                          />
                        </div>
                      )}
                    </section>
                    </div>
                  )
                })}
                <div
                  className="project-variable-category-drop-end"
                  onDragOver={event => {
                    if (!draggedVariableCategoryIdRef.current) return
                    event.preventDefault()
                  }}
                  onDrop={event => {
                    if (!draggedVariableCategoryIdRef.current) return
                    event.preventDefault()
                    reorderVariableCategory()
                    setVariableCategoryDropId(null)
                  }}
                />
              </div>
            )}
            {variableName.trim() && !isValidProjectVariableName(variableName.trim()) && (
              <div className="project-variable-error">{t("dialogs.project.names.must.begin.with.a.letter.or.underscore.and")}</div>
            )}
          </div>
        )}

        {activeTab === 'dictionary' && (
          <div className="dictionary-panel">
            <div className="dictionary-add-row">
              <input
                className="modal-input"
                value={dictionaryInput}
                onChange={e => setDictionaryInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addDictionaryWord()
                  }
                }}
                placeholder={t("dialogs.project.add.word")}
              />
              <button
                type="button"
                className="welcome-btn"
                disabled={!dictionaryInput.trim()}
                onClick={addDictionaryWord}
              >
                {t("dialogs.project.add")}
              </button>
            </div>
            <div className="dictionary-list-wrap">
              {localDictionary.length === 0 ? (
                <div className="dictionary-empty">
                  {t("dialogs.project.no.manually.added.words")}
                </div>
              ) : (
                <div className="dictionary-list">
                  {localDictionary.map(word => (
                    <div className="dictionary-word-row" key={word}>
                      <span>{word}</span>
                      <button
                        type="button"
                        title={t("dialogs.project.remove.word")}
                        onClick={() => setLocalDictionary(prev => prev.filter(item => item !== word))}
                      >
                        <i className="ti ti-x" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {loreDictionaryWords.length > 0 && (
              <details className="dictionary-lore-words">
                <summary>{richText("dialogs.project.from.lore", { part1: (formatNumber(loreDictionaryWords.length)) })}</summary>
                <div className="dictionary-list">
                  {loreDictionaryWords.map(word => (
                    <div className="dictionary-word-row" key={word}>{word}</div>
                  ))}
                </div>
              </details>
            )}
          </div>
        )}

        {activeTab === 'backups' && (
          <div className="modal-fields backup-settings-panel">
            <label className="modal-checkbox-label">
              {richText("dialogs.project.enable.automatic.backups", { part1: (<input
                type="checkbox"
                checked={local.backups.enabled}
                onChange={e => setBackupSettings({ enabled: e.target.checked })}
              />) })}
            </label>
            <div className="modal-field">
              <label className="modal-label">{t("dialogs.project.backup.interval.minutes")}</label>
              <NumberField
                value={local.backups.intervalMinutes}
                min={1}
                max={120}
                onChange={intervalMinutes => setBackupSettings({ intervalMinutes })}
              />
            </div>
            <div className="modal-field">
              <label className="modal-label">{t("dialogs.project.backups.to.keep")}</label>
              <NumberField
                value={local.backups.retentionCount}
                min={1}
                max={100}
                onChange={retentionCount => setBackupSettings({ retentionCount })}
              />
            </div>
            <label className="modal-checkbox-label">
              {richText("dialogs.project.use.default.backup.location", { part1: (<input
                type="checkbox"
                checked={local.backups.useDefaultLocation}
                onChange={e => setBackupSettings({ useDefaultLocation: e.target.checked })}
              />) })}
            </label>
            <div className="modal-field">
              <label className="modal-label">{t("dialogs.project.backup.folder")}</label>
              <div className="modal-inline-row">
                <div className={`modal-input modal-path-display${!local.backups.backupFolder ? ' modal-path-empty' : ''}`}>
                  {local.backups.backupFolder || t("dialogs.project.no.folder.selected")}
                </div>
                <button
                  type="button"
                  className="welcome-btn btn-nowrap"
                  disabled={local.backups.useDefaultLocation}
                  onClick={async () => {
                    const folder = await onPickBackupFolder()
                    if (folder) setBackupSettings({ backupFolder: folder })
                  }}
                >
                  {t("dialogs.project.browse")}
                </button>
              </div>
              {missingBackupFolder && <p className="modal-danger-text">{t("dialogs.project.choose.a.backup.folder.before.turning.off.the.default")}</p>}
            </div>
            <button
              type="button"
              className="welcome-btn backup-action-btn"
              disabled={missingBackupFolder}
              onClick={() => { void onOpenBackupFolder(local.backups) }}
            >
              {t("dialogs.project.open.backups.folder")}
            </button>
            <button
              className="welcome-btn style-reset-btn backup-action-btn"
              onClick={() => setBackupSettings(DEFAULT_BACKUP_SETTINGS)}
            >
              {t("dialogs.project.reset.backups")}
            </button>
          </div>
        )}

        <div className="modal-footer">
          <button className="welcome-btn" onClick={onCancel}>{t("dialogs.project.cancel")}</button>
          <button className="welcome-btn" disabled={missingBackupFolder} onClick={() => onSave(normalizeProjectSettings(local), localManuscripts, localStyles, localDictionary, coverActions)}>{t("dialogs.project.save")}</button>
        </div>
      </div>
    </ModalOverlay>
  )
}

export const THEME_OPTIONS: { id: ThemeId; name: string; swatches: string[] }[] = [
  { id: 'dark', name: t("dialogs.project.options.dark"), swatches: ['#1e1e1e', '#252526', '#d4d4d4'] },
  { id: 'light', name: t("dialogs.project.options.light"), swatches: ['#f6f7f8', '#ffffff', '#46515f'] },
  { id: 'contrastLight', name: t("dialogs.project.options.high.contrast.light"), swatches: ['#ffffff', '#000000', '#005fcc'] },
  { id: 'contrastDark', name: t("dialogs.project.options.high.contrast.dark"), swatches: ['#000000', '#ffffff', '#ffd400'] },
  { id: 'lavenderLight', name: t("dialogs.project.options.lavender.light"), swatches: ['#f8f3ff', '#eee5fa', '#8a6fc9'] },
  { id: 'lavenderDark', name: t("dialogs.project.options.lavender.dark"), swatches: ['#191523', '#30273f', '#b89cff'] },
  { id: 'mintLight', name: t("dialogs.project.options.mint.light"), swatches: ['#effbf5', '#dff2e9', '#4f9d82'] },
  { id: 'mintDark', name: t("dialogs.project.options.mint.dark"), swatches: ['#101f1a', '#213a32', '#74d3b3'] },
  { id: 'roseLight', name: t("dialogs.project.options.rose.light"), swatches: ['#fff4f6', '#f8e3e8', '#c56f8a'] },
  { id: 'roseDark', name: t("dialogs.project.options.rose.dark"), swatches: ['#23151a', '#422832', '#ff9ab8'] },
  { id: 'skyLight', name: t("dialogs.project.options.sky.light"), swatches: ['#f1f8ff', '#deedf8', '#5f96d6'] },
  { id: 'skyDark', name: t("dialogs.project.options.sky.dark"), swatches: ['#101b29', '#22354d', '#80bfff'] },
  { id: 'softPaperLight', name: t("dialogs.project.options.soft.paper"), swatches: ['#fbf7ef', '#eee4d3', '#8f7a5b'] },
  { id: 'softSageLight', name: t("dialogs.project.options.soft.sage"), swatches: ['#f4f8ef', '#dfe9d5', '#6f8f63'] },
  { id: 'softPeachLight', name: t("dialogs.project.options.soft.peach"), swatches: ['#fff5ef', '#f4ddd1', '#b9795f'] },
  { id: 'softLilacLight', name: t("dialogs.project.options.soft.lilac"), swatches: ['#f8f5fb', '#e7deee', '#8d759f'] },
  { id: 'neonCyber', name: t("dialogs.project.options.neon.cyber"), swatches: ['#05080f', '#00e5ff', '#ff3d9a'] },
  { id: 'neonViolet', name: t("dialogs.project.options.neon.violet"), swatches: ['#0b0614', '#d45cff', '#ff5c8a'] },
  { id: 'neonEmber', name: t("dialogs.project.options.neon.ember"), swatches: ['#110806', '#ff7a1a', '#ff4ec7'] },
  { id: 'neonLagoon', name: t("dialogs.project.options.neon.lagoon"), swatches: ['#03100f', '#39ffcc', '#00b894'] },
]

export function PreferencesModal({
  binderWordCountDisplay,
  theme,
  incrementNewNodeNumbers,
  readingWpm,
  defaultSceneTargetWordCount,
  gradientOverlayEnabled,
  gradientOverlayAnimated,
  gradientOverlayIntensity,
  reviseGlowEnabled,
  reviseGlowIntensity,
  onPreviewReviseGlowIntensity,
  onPreviewIntensity,
  onCancel,
  onSave,
}: {
  theme: ThemeId
  incrementNewNodeNumbers: boolean
  binderWordCountDisplay: BinderWordCountDisplay
  readingWpm: number
  defaultSceneTargetWordCount: number
  gradientOverlayEnabled: boolean
  gradientOverlayAnimated: boolean
  gradientOverlayIntensity: number
  reviseGlowEnabled: boolean
  reviseGlowIntensity: number
  onPreviewReviseGlowIntensity: (intensity: number | null) => void
  onPreviewIntensity: (intensity: number | null) => void
  onCancel: () => void
  onSave: (
    theme: ThemeId,
    incrementNewNodeNumbers: boolean,
    readingWpm: number,
    defaultSceneTargetWordCount: number,
    gradientOverlayEnabled: boolean,
    gradientOverlayAnimated: boolean,
    gradientOverlayIntensity: number,
    binderWordCountDisplay: BinderWordCountDisplay,
    reviseGlowEnabled: boolean,
    reviseGlowIntensity: number,
  ) => void
}) {
  const [localBinderWordCountDisplay, setLocalBinderWordCountDisplay] = useState(binderWordCountDisplay)
  const [builderTint, setBuilderTint] = useState<boolean | null>(null)
  const [builderBase, setBuilderBase] = useState<string | null>(null)
  const [localTheme, setLocalTheme] = useState<ThemeId>(theme)
  const [localIncrementNewNodeNumbers, setLocalIncrementNewNodeNumbers] = useState(incrementNewNodeNumbers)
  const [localReadingWpm, setLocalReadingWpm] = useState(String(readingWpm))
  const [localDefaultSceneTargetWordCount, setLocalDefaultSceneTargetWordCount] = useState(String(defaultSceneTargetWordCount || ''))
  const [localGradientOverlayEnabled, setLocalGradientOverlayEnabled] = useState(gradientOverlayEnabled)
  const [localGradientOverlayAnimated, setLocalGradientOverlayAnimated] = useState(gradientOverlayAnimated)
  const [localGradientOverlayIntensity, setLocalGradientOverlayIntensity] = useState(gradientOverlayIntensity)
  const [localReviseGlowEnabled, setLocalReviseGlowEnabled] = useState(reviseGlowEnabled)
  const [localReviseGlowIntensity, setLocalReviseGlowIntensity] = useState(reviseGlowIntensity)
  const [activeTab, setActiveTab] = useState<'general' | 'themes'>('general')

  useEffect(() => {
    setLocalReviseGlowEnabled(reviseGlowEnabled)
    setLocalReviseGlowIntensity(reviseGlowIntensity)
    setLocalBinderWordCountDisplay(binderWordCountDisplay)
    setLocalTheme(theme)
    setLocalIncrementNewNodeNumbers(incrementNewNodeNumbers)
    setLocalReadingWpm(String(readingWpm))
    setLocalDefaultSceneTargetWordCount(String(defaultSceneTargetWordCount || ''))
    setLocalGradientOverlayEnabled(gradientOverlayEnabled)
    setLocalGradientOverlayAnimated(gradientOverlayAnimated)
    setLocalGradientOverlayIntensity(gradientOverlayIntensity)
  }, [reviseGlowEnabled, reviseGlowIntensity, binderWordCountDisplay, theme, incrementNewNodeNumbers, readingWpm, defaultSceneTargetWordCount, gradientOverlayEnabled, gradientOverlayAnimated, gradientOverlayIntensity])

  useEffect(() => {
    onPreviewIntensity((builderTint ?? localGradientOverlayEnabled) ? localGradientOverlayIntensity : 0)
    return () => onPreviewIntensity(null)
  }, [builderTint, localGradientOverlayEnabled, localGradientOverlayIntensity, onPreviewIntensity])

  useEffect(() => {
    onPreviewReviseGlowIntensity(localReviseGlowEnabled ? localReviseGlowIntensity : 0)
    return () => onPreviewReviseGlowIntensity(null)
  }, [localReviseGlowEnabled, localReviseGlowIntensity, onPreviewReviseGlowIntensity])

  const MIN_READING_WPM = 50
  const MAX_READING_WPM = 1000
  const clampReadingWpm = (value: number) =>
    Number.isFinite(value) ? Math.min(MAX_READING_WPM, Math.max(MIN_READING_WPM, Math.round(value))) : readingWpm
  const normalizeReadingWpmInput = () => {
    const normalized = clampReadingWpm(Number(localReadingWpm))
    setLocalReadingWpm(String(normalized))
    return normalized
  }
  const normalizeDefaultSceneTargetInput = () => {
    const value = Number(localDefaultSceneTargetWordCount)
    const normalized = Number.isFinite(value) ? Math.min(999999, Math.max(0, Math.round(value))) : 0
    setLocalDefaultSceneTargetWordCount(normalized > 0 ? String(normalized) : '')
    return normalized
  }
  const lightThemes = THEME_OPTIONS.filter(theme =>
    theme.id === 'light' || theme.id.endsWith('Light')
  )
  const darkThemes = THEME_OPTIONS.filter(theme => !lightThemes.includes(theme))
  const renderThemeOption = (theme: typeof THEME_OPTIONS[number]) => (
    <div className="theme-choice" key={theme.id}><button
      key={theme.id}
      className={`theme-option${localTheme === theme.id ? ' active' : ''}`}
      onClick={() => setLocalTheme(theme.id)}
      onContextMenu={e => { e.preventDefault(); setBuilderBase(theme.id) }}
    >
      <span className="theme-swatches">
        {theme.swatches.map(color => (
          <span key={color} style={{ background: color }} />
        ))}
      </span>
      <span>{theme.name}</span>
    </button><ThemeMenu label={"Options for " + theme.name}><button role="menuitem" onClick={() => setBuilderBase("new:"+theme.id)}>Duplicate and edit</button></ThemeMenu></div>
  )

  return (
    <ModalOverlay className="modal-overlay">
      {builderBase && <ThemeBuilder initialTint={localGradientOverlayEnabled} onTintPreview={setBuilderTint} base={builderBase} onSave={setLocalTheme} onClose={() => setBuilderBase(null)} />}
      <div className="modal-box project-settings-modal preferences-modal">
        <p className="modal-title">{t("dialogs.project.preferences")}</p>
        <div className="modal-tabs">
          {([
            ['general', t("messages.ProjectModals.general")],
            ['themes', t("messages.ProjectModals.themes")],
          ] as const).map(([tab, label]) => (
            <button
              key={tab}
              className={`modal-tab${activeTab === tab ? ' active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="modal-fields">
          {activeTab === 'general' && (
            <>

              <div className="modal-field">
                <label className="modal-label">{t("dialogs.project.reading.speed.wpm")}</label>
                <input
                  className="modal-input modal-input-sm"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={4}
                  value={localReadingWpm}
                  onChange={e => setLocalReadingWpm(e.target.value.replace(/\D/g, ''))}
                  onBlur={normalizeReadingWpmInput}
                />
              </div>

              <div className="modal-field">
                <label className="modal-label">{t("dialogs.project.default.scene.word.target")}</label>
                <input
                  className="modal-input modal-input-sm"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  value={localDefaultSceneTargetWordCount}
                  onChange={e => setLocalDefaultSceneTargetWordCount(e.target.value.replace(/\D/g, ''))}
                  onBlur={normalizeDefaultSceneTargetInput}
                  placeholder="0"
                />
              </div>

              <div className="modal-field">
                <label className="modal-label" htmlFor="binder-word-count-display">{t("dialogs.project.binder.word.counts")}</label>
                <select id="binder-word-count-display" className="modal-input" value={localBinderWordCountDisplay} onChange={e => setLocalBinderWordCountDisplay(e.target.value as BinderWordCountDisplay)}>
                  <option value="off">{t("dialogs.project.off")}</option>
                  <option value="acts">{t("dialogs.project.acts.only")}</option>
                  <option value="chapters">{t("dialogs.project.acts.and.chapters")}</option>
                  <option value="selectedScene">{t("dialogs.project.acts.chapters.and.selected.scene")}</option>
                  <option value="all">{t("dialogs.project.all.types")}</option>
                </select>
              </div>

              <div className="modal-field preferences-numbering-field" role="group" aria-labelledby="preferences-numbering-label">
                <span id="preferences-numbering-label" className="modal-label">{t("dialogs.project.automatic.numbering")}</span>
              <label className="modal-checkbox-label">
                {richText("dialogs.project.increment.scene.chapter.and.act.numbers.when.adding.new", { part1: (<input
                  type="checkbox"
                  checked={localIncrementNewNodeNumbers}
                  onChange={e => setLocalIncrementNewNodeNumbers(e.target.checked)}
                />) })}
              </label>
              </div>

                <section className="modal-field">
                  <span className="modal-label">{t("dialogs.project.read.only.edge.glow")}</span>
                  <label className="modal-checkbox-label">
                    {richText("dialogs.project.highlight.read.only.text.in.revise.and.split.view", { part1: (<input type="checkbox" checked={localReviseGlowEnabled} onChange={e => setLocalReviseGlowEnabled(e.target.checked)} />) })}
                  </label>
                  <label className="gradient-intensity-control">
                    <span>{richText("dialogs.project.intensity", { part1: (<output>{localReviseGlowIntensity}%</output>) })}</span>
                    <input aria-label={t("dialogs.project.read.only.glow.intensity")} type="range" min={0} max={100} step={1} value={localReviseGlowIntensity} disabled={!localReviseGlowEnabled} onChange={e => setLocalReviseGlowIntensity(Number(e.target.value))} />
                  </label>
                </section>

            </>
          )}
          {activeTab === 'themes' && (
            <div className="modal-field">
              <div className="preferences-theme-sections"><CustomThemeList key={builderBase ?? "list"} active={localTheme} onSelect={setLocalTheme} onEdit={setBuilderBase} />
                <section className="preferences-theme-section">
                  <h3>{t("dialogs.project.light.themes")}</h3>
                  <div className="theme-grid preferences-theme-grid">
                    {lightThemes.map(renderThemeOption)}
                  </div>
                </section>
                <section className="preferences-theme-section">
                  <h3>{t("dialogs.project.dark.themes")}</h3>
                  <div className="theme-grid preferences-theme-grid">
                    {darkThemes.map(renderThemeOption)}
                  </div>
                </section>

                <section className="preferences-theme-section">
                  <h3>{t("dialogs.project.gradient.overlay")}</h3>
                  <label className="modal-checkbox-label">
                    {richText("dialogs.project.tint.the.app.with.a.subtle.gradient.always.off", { part1: (<input
                      type="checkbox"
                      checked={localGradientOverlayEnabled}
                      onChange={e => setLocalGradientOverlayEnabled(e.target.checked)}
                    />) })}
                  </label>
                  <label className="gradient-intensity-control">
                    <span>{richText("dialogs.project.intensity", { part1: (<output>{localGradientOverlayIntensity}%</output>) })}</span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={localGradientOverlayIntensity}
                      disabled={!localGradientOverlayEnabled}
                      onChange={e => setLocalGradientOverlayIntensity(Number(e.target.value))}
                    />
                  </label>
                  <label className="modal-checkbox-label">
                    {richText("dialogs.project.slowly.drift.the.gradient.across.the.window", { part1: (<input
                      type="checkbox"
                      checked={localGradientOverlayAnimated}
                      disabled={!localGradientOverlayEnabled}
                      onChange={e => setLocalGradientOverlayAnimated(e.target.checked)}
                    />) })}
                  </label>
                </section>
              </div>
            </div>
          )}
        </div>
        <div className="modal-footer">
          <button className="welcome-btn" onClick={onCancel}>{t("dialogs.project.cancel")}</button>
          <button className="welcome-btn" onClick={() => onSave(localTheme, localIncrementNewNodeNumbers, normalizeReadingWpmInput(), normalizeDefaultSceneTargetInput(), localGradientOverlayEnabled, localGradientOverlayAnimated, localGradientOverlayIntensity, localBinderWordCountDisplay, localReviseGlowEnabled, localReviseGlowIntensity)}>{t("dialogs.project.save")}</button>
        </div>
      </div>
    </ModalOverlay>
  )
}

export function StylesModal({
  styles,
  activeTab,
  onTabChange,
  onCancel,
  onApply,
  onSaveAsDefault,
  overlayLayer,
}: {
  styles: ProjectStyles
  activeTab: 'chapter' | 'body'
  onTabChange: (tab: 'chapter' | 'body') => void
  onCancel: () => void
  onApply: (styles: ProjectStyles) => void
  onSaveAsDefault: (styles: ProjectStyles) => void
  overlayLayer?: OverlayLayer
}) {
  const [local, setLocal] = useState<ProjectStyles>(styles)

  useEffect(() => {
    setLocal(styles)
  }, [styles])

  const fonts = ['Georgia', 'Times New Roman', 'Garamond', 'Palatino', 'Arial', 'Helvetica', 'Courier New']

  return (
    <ModalOverlay className="modal-overlay" layer={overlayLayer}>
      <div className="modal-box">
        <p className="modal-title">{t("dialogs.project.styles")}</p>
        <div className="modal-tabs">
          {(['chapter', 'body'] as const).map(tab => (
            <button
              key={tab}
              className={`modal-tab${activeTab === tab ? ' active' : ''}`}
              onClick={() => onTabChange(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {activeTab === 'chapter' && (
          <div className="modal-fields">
            <div className="modal-field">
              <label className="modal-label">{t("dialogs.project.font")}</label>
              <select className="modal-select" value={local.chapter.font}
                onChange={e => setLocal(p => ({ ...p, chapter: { ...p.chapter, font: e.target.value } }))}>
                {fonts.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
            <div className="modal-field">
              <label className="modal-label">{t("dialogs.project.size.pt")}</label>
              <input className="modal-input modal-input-sm" type="number" min={8} max={72}
                value={local.chapter.size}
                onChange={e => setLocal(p => ({ ...p, chapter: { ...p.chapter, size: Number(e.target.value) } }))} />
            </div>
            <div className="modal-checkboxes">
              <label className="modal-checkbox-label">
                {richText("dialogs.project.bold", { part1: (<input type="checkbox" checked={local.chapter.bold}
                  onChange={e => setLocal(p => ({ ...p, chapter: { ...p.chapter, bold: e.target.checked } }))} />) })}
              </label>
              <label className="modal-checkbox-label">
                {richText("dialogs.project.italic", { part1: (<input type="checkbox" checked={local.chapter.italic}
                  onChange={e => setLocal(p => ({ ...p, chapter: { ...p.chapter, italic: e.target.checked } }))} />) })}
              </label>
            </div>
            <div className="modal-preview" style={{
              fontFamily: local.chapter.font,
              fontSize: local.chapter.size * 0.75,
              fontWeight: local.chapter.bold ? 700 : 400,
              fontStyle: local.chapter.italic ? 'italic' : 'normal',
            }}>
              {t("dialogs.project.chapter.one")}
            </div>
          </div>
        )}

        {activeTab === 'body' && (
          <div className="modal-fields">
            <div className="modal-field">
              <label className="modal-label">{t("dialogs.project.font")}</label>
              <select className="modal-select" value={local.body.font}
                onChange={e => setLocal(p => ({ ...p, body: { ...p.body, font: e.target.value } }))}>
                {fonts.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
            <div className="modal-field">
              <label className="modal-label">{t("dialogs.project.size.pt")}</label>
              <input className="modal-input modal-input-sm" type="number" min={8} max={72}
                value={local.body.size}
                onChange={e => setLocal(p => ({ ...p, body: { ...p.body, size: Number(e.target.value) } }))} />
            </div>
            <div className="modal-field">
              <label className="modal-label">{t("dialogs.project.justification")}</label>
              <select className="modal-select" value={local.body.justification}
                onChange={e => setLocal(p => ({ ...p, body: { ...p.body, justification: e.target.value as BodyStyle['justification'] } }))}>
                <option value="left">{t("dialogs.project.left")}</option>
                <option value="center">{t("dialogs.project.center")}</option>
                <option value="right">{t("dialogs.project.right")}</option>
                <option value="both">{t("dialogs.project.justified")}</option>
              </select>
            </div>
            <label className="modal-checkbox-label">
              {richText("dialogs.project.first.line.indent", { part1: (<input type="checkbox" checked={local.body.firstLineIndent}
                onChange={e => setLocal(p => ({ ...p, body: { ...p.body, firstLineIndent: e.target.checked } }))} />) })}
            </label>
            <div className="modal-field">
              <label className="modal-label">{t("dialogs.project.line.spacing")}</label>
              <input className="modal-input modal-input-sm" type="number" min={0} max={72} step={0.5}
                value={local.body.lineSpacing}
                onChange={e => setLocal(p => ({ ...p, body: { ...p.body, lineSpacing: Number(e.target.value) } }))} />
            </div>
            <div className="modal-preview" style={{
              fontFamily: local.body.font,
              fontSize: local.body.size * 0.75,
              textAlign: local.body.justification === 'both' ? 'justify' : local.body.justification,
            }}>
              <span className="dialog-preview-prose" data-indented={local.body.firstLineIndent}>
                {t("dialogs.project.the.road.out.of.calver.runs.north.until.it.2")}
              </span>
            </div>
          </div>
        )}

        <div className="modal-footer-split">
          <button className="welcome-btn" onClick={() => onSaveAsDefault(local)}>{t("dialogs.project.save.as.default")}</button>
          <div className="modal-footer-actions">
            <button className="welcome-btn" onClick={onCancel}>{t("dialogs.project.cancel")}</button>
            <button className="welcome-btn" onClick={() => onApply(local)}>{t("dialogs.project.apply")}</button>
          </div>
        </div>
      </div>
    </ModalOverlay>
  )
}

export function NewProjectModal({
  name,
  parent,
  onNameChange,
  onCancel,
  onBrowse,
  onCreate,
}: {
  name: string
  parent: string
  onNameChange: (name: string) => void
  onCancel: () => void
  onBrowse: () => void
  onCreate: () => void
}) {
  return (
    <ModalOverlay className="modal-overlay">
      <div className="modal-box modal-box-sm">
        <p className="modal-title">{t("dialogs.project.new.project")}</p>
        <div className="modal-field">
          <label className="modal-label">{t("dialogs.project.project.name")}</label>
          <input
            className="modal-input"
            type="text"
            autoFocus
            value={name}
            onChange={e => onNameChange(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') onCreate() }}
            placeholder={t("dialogs.project.my.novel")}
          />
          <p className="modal-danger-text">{t("dialogs.project.scrivus.will.create.a.scrivus.project.package.in.the")}</p>
        </div>
        <div className="modal-field">
          <label className="modal-label">{t("dialogs.project.location")}</label>
          <div className="modal-inline-row">
            <div className={`modal-input modal-path-display${!parent ? ' modal-path-empty' : ''}`}>
              {parent || t("dialogs.project.no.folder.selected")}
            </div>
            <button className="welcome-btn btn-nowrap" onClick={onBrowse}>{t("dialogs.project.browse")}</button>
          </div>
        </div>
        <div className="modal-footer">
          <button className="welcome-btn" onClick={onCancel}>{t("dialogs.project.cancel")}</button>
          <button
            className={`welcome-btn modal-btn-create${name.trim() && parent ? '' : ' is-disabled-visual'}`}
            onClick={onCreate}
          >
            {t("dialogs.project.create")}
          </button>
        </div>
      </div>
    </ModalOverlay>
  )
}
