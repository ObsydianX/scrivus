import { t, richText } from '../localization'
import { PanelFrame, PanelHeader, PanelHeaderActions } from './PanelFrame'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { ChecklistItem, LoreBook, Project, SceneMetadata } from '../types'
import { countLoreMentions } from '../loreBacklinks'
import { htmlToPlainText } from '../wordCount'
import { getLoreFieldText, getLoreListItems } from '../loreImages'

type MutableRef<T> = {
  current: T
}

function InspectorDrawer({
  id,
  label,
  drawerOpen,
  onToggle,
  children,
}: {
  id: string
  label: string
  drawerOpen: Record<string, boolean>
  onToggle: (id: string) => void
  children: ReactNode
}) {
  return (
    <div className="inspector-drawer" data-section={id}>
      <button
        type="button"
        className="inspector-drawer-header"
        aria-expanded={Boolean(drawerOpen[id])}
        onClick={() => onToggle(id)}
      >
        <i className={`ti ti-chevron-${drawerOpen[id] ? 'down' : 'right'}`} aria-hidden="true" />
        <span>{label}</span>
      </button>
      {drawerOpen[id] && (
        <div className="inspector-drawer-body">
          {children}
        </div>
      )}
    </div>
  )
}

export function InspectorPanel({
  hidden = false,
  loreBook,
  sceneContent,
  onOpenLoreEntry,
  open,
  panelLockActive,
  project,
  activeSceneId,
  activeSceneMetadata,
  quickNote,
  checklist,
  renamingChecklistId,
  checklistDragId,
  checklistDropIndex,
  checklistDragIdRef,
  onOpenChange,
  onSceneMetadataChange,
  onQuickNoteChange,
  onToggleChecklistItem,
  onRenameChecklistItem,
  onDeleteChecklistItem,
  onChecklistDrop,
  onRenamingChecklistIdChange,
  onChecklistDragIdChange,
  onChecklistDropIndexChange,
  onAddChecklistItem,
}: {
  hidden?: boolean
  loreBook: LoreBook
  sceneContent: string
  onOpenLoreEntry: (categoryId: string, entryId: string) => void
  open: boolean
  panelLockActive: boolean
  project: Project | null
  activeSceneId: number | null
  activeSceneMetadata: SceneMetadata | null
  quickNote: string
  checklist: ChecklistItem[]
  renamingChecklistId: number | null
  checklistDragId: number | null
  checklistDropIndex: number | null
  checklistDragIdRef: MutableRef<number | null>
  onOpenChange: (open: boolean) => void
  onSceneMetadataChange: (metadata: SceneMetadata, sceneId: number) => void
  onQuickNoteChange: (value: string) => void
  onToggleChecklistItem: (id: number) => void
  onRenameChecklistItem: (id: number, label: string) => void
  onDeleteChecklistItem: (id: number) => void
  onChecklistDrop: (targetIndex: number) => void
  onRenamingChecklistIdChange: (id: number | null) => void
  onChecklistDragIdChange: (id: number | null) => void
  onChecklistDropIndexChange: (index: number | null) => void
  onAddChecklistItem: () => void
}) {
  const [section, setSection] = useState<'scene' | 'notes'>('scene')
  const [peekId, setPeekId] = useState<string | null>(null)
  const mentions = useMemo(() => {
    if (activeSceneId === null) return []
    const text = htmlToPlainText(sceneContent)
    return loreBook.categories.flatMap(category => category.entries.map(entry => ({
      category, entry, count: countLoreMentions(text, entry.name, entry.keywords, entry.disabledNameTerms, entry.prefix, entry.suffix),
    }))).filter(item => item.count > 0).sort((a, b) => b.count - a.count || a.entry.name.localeCompare(b.entry.name))
  }, [loreBook, sceneContent, activeSceneId])
  const peek = mentions.find(item => item.entry.id === peekId)
  const drawerOpen = {
    quickNote: true,
    sceneMetadata: true,
    checklist: true,
    sceneLore: true,
  }

  return (
    <PanelFrame id="inspector" hidden={hidden} className={open ? '' : 'collapsed'}>
      <PanelHeader id="inspector-header">
        <PanelHeaderActions>
          {!open && (
            <button
              title={panelLockActive ? t("messages.InspectorPanel.inspector.unavailable.at.this.window.width") : t("messages.InspectorPanel.expand.inspector")}
              onClick={() => onOpenChange(true)}
              disabled={panelLockActive}
            >
              <i className="ti ti-chevrons-left" aria-hidden="true" />
            </button>
          )}
          {open && (
            <>

              <button title={t("ui.inspector.collapse.inspector")} onClick={() => onOpenChange(false)}>
                <i className="ti ti-chevrons-right" aria-hidden="true" />
              </button>

              <div className="sidebar-sep" />

            </>
          )}
        </PanelHeaderActions>
        {open && <span>{t("ui.inspector.inspector")}</span>}
      </PanelHeader>
      {open && <div className="inspector-sections" role="group" aria-label={t("ui.inspector.inspector.sections")}>
        {([['scene', t("messages.InspectorPanel.scene")], ['notes', t("messages.InspectorPanel.notes")]] as const).map(([id, label]) => <button key={id} type="button" aria-pressed={section === id} onClick={() => setSection(id)}>{label}</button>)}
      </div>}
      {open && (
        <div className={`inspector-section-body inspector-section-${section}`}>
        <InspectorBody
          sceneLore={<div className="inspector-lore">
        <p>{t("ui.inspector.entries.detected.in.the.current.draft")}</p>
        {mentions.map(({ category, entry, count }) => <button key={`${category.id}:${entry.id}`} className="inspector-lore-entry" aria-expanded={peekId === entry.id} onClick={() => setPeekId(peekId === entry.id ? null : entry.id)}><strong>{entry.name}</strong><span>{category.name} · {count} {count === 1 ? t("ui.inspector.mention") : t("ui.inspector.mentions")}</span></button>)}
        {!mentions.length && <p>{activeSceneId === null ? t("ui.inspector.select.a.scene.to.see.its.lore") : t("ui.inspector.no.matching.lore.entries.in.this.draft")}</p>}
        {peek && <section className="inspector-lore-peek"><h3>{peek.entry.name}</h3>
          {peek.category.template.filter(field => !field.removed && field.type !== 'image' && field.type !== 'divider' && field.type !== 'header' && field.type !== 'derived' && field.type !== 'selection' && field.type !== 'multi-selection' && field.type !== 'child-of').map(field => {
            const value = field.type === 'list' ? getLoreListItems(peek.entry.fields[field.id]).map(item => `• ${item}`).join('\n') : getLoreFieldText(peek.entry.fields[field.id])
            return value ? <div key={field.id}><h4>{field.label}</h4><p>{value}</p></div> : null
          })}
          <button onClick={() => onOpenLoreEntry(peek.category.id, peek.entry.id)}>{t("ui.inspector.open.full.lore.entry")}</button>
        </section>}
      </div>}
          project={project}
          activeSceneId={activeSceneId}
          activeSceneMetadata={activeSceneMetadata}
          quickNote={quickNote}
          checklist={checklist}
          renamingChecklistId={renamingChecklistId}
          checklistDragId={checklistDragId}
          checklistDropIndex={checklistDropIndex}
          checklistDragIdRef={checklistDragIdRef}
          drawerOpen={drawerOpen}
          onSceneMetadataChange={onSceneMetadataChange}
          onQuickNoteChange={onQuickNoteChange}
          onToggleChecklistItem={onToggleChecklistItem}
          onRenameChecklistItem={onRenameChecklistItem}
          onDeleteChecklistItem={onDeleteChecklistItem}
          onChecklistDrop={onChecklistDrop}
          onRenamingChecklistIdChange={onRenamingChecklistIdChange}
          onChecklistDragIdChange={onChecklistDragIdChange}
          onChecklistDropIndexChange={onChecklistDropIndexChange}
          onAddChecklistItem={onAddChecklistItem}
        />
        </div>
      )}
    </PanelFrame>
  )
}

function InspectorBody({
  sceneLore,
  project,
  activeSceneId,
  activeSceneMetadata,
  quickNote,
  checklist,
  renamingChecklistId,
  checklistDragId,
  checklistDropIndex,
  checklistDragIdRef,
  drawerOpen: initialDrawerOpen,
  onQuickNoteChange,
  onSceneMetadataChange,
  onToggleChecklistItem,
  onRenameChecklistItem,
  onDeleteChecklistItem,
  onChecklistDrop,
  onRenamingChecklistIdChange,
  onChecklistDragIdChange,
  onChecklistDropIndexChange,
  onAddChecklistItem,
}: {
  sceneLore: ReactNode
  project: Project | null
  activeSceneId: number | null
  activeSceneMetadata: SceneMetadata | null
  quickNote: string
  checklist: ChecklistItem[]
  renamingChecklistId: number | null
  checklistDragId: number | null
  checklistDropIndex: number | null
  checklistDragIdRef: MutableRef<number | null>
  drawerOpen: Record<string, boolean>
  onQuickNoteChange: (value: string) => void
  onSceneMetadataChange: (metadata: SceneMetadata, sceneId: number) => void
  onToggleChecklistItem: (id: number) => void
  onRenameChecklistItem: (id: number, label: string) => void
  onDeleteChecklistItem: (id: number) => void
  onChecklistDrop: (targetIndex: number) => void
  onRenamingChecklistIdChange: (id: number | null) => void
  onChecklistDragIdChange: (id: number | null) => void
  onChecklistDropIndexChange: (index: number | null) => void
  onAddChecklistItem: () => void
}) {
  const [drawerOpen, setDrawerOpen] = useState(initialDrawerOpen)
  const [metadataDraft, setMetadataDraft] = useState<SceneMetadata | null>(activeSceneMetadata)
  const metadataSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pendingMetadataRef = useRef<{ metadata: SceneMetadata; sceneId: number } | null>(null)
  const metadataCallbackRef = useRef(onSceneMetadataChange)
  metadataCallbackRef.current = onSceneMetadataChange
  const projectPathRef = useRef(project?.path)
  projectPathRef.current = project?.path
  const toggleDrawer = (id: string) => setDrawerOpen(prev => ({ ...prev, [id]: !prev[id] }))

  const unchecked = checklist
    .filter(i => !i.checked)
    .sort((a, b) => a.order - b.order)
  const checked = checklist.filter(i => i.checked)
  const [tagInput, setTagInput] = useState(activeSceneMetadata?.tags.join(', ') ?? '')

  useEffect(() => {
    if (metadataSaveTimerRef.current) {
      clearTimeout(metadataSaveTimerRef.current)
      metadataSaveTimerRef.current = null
    }
    setMetadataDraft(activeSceneMetadata)
    setTagInput(activeSceneMetadata?.tags.join(', ') ?? '')
    return () => {
      if (metadataSaveTimerRef.current) clearTimeout(metadataSaveTimerRef.current)
      metadataSaveTimerRef.current = null
      const pending = pendingMetadataRef.current
      pendingMetadataRef.current = null
      if (pending && projectPathRef.current === project?.path) metadataCallbackRef.current(pending.metadata, pending.sceneId)
    }
  }, [activeSceneId, project?.path])

  const scheduleMetadataChange = (metadata: SceneMetadata) => {
    if (activeSceneId === null) return
    setMetadataDraft(metadata)
    pendingMetadataRef.current = { metadata, sceneId: activeSceneId }
    if (metadataSaveTimerRef.current) clearTimeout(metadataSaveTimerRef.current)
    metadataSaveTimerRef.current = setTimeout(() => {
      pendingMetadataRef.current = null
      onSceneMetadataChange(metadata, activeSceneId)
      metadataSaveTimerRef.current = null
    }, 700)
  }

  const flushMetadataChange = (metadata: SceneMetadata | null = metadataDraft) => {
    if (!metadata || activeSceneId === null) return
    if (metadataSaveTimerRef.current) {
      clearTimeout(metadataSaveTimerRef.current)
      metadataSaveTimerRef.current = null
    }
    pendingMetadataRef.current = null
    onSceneMetadataChange(metadata, activeSceneId)
  }

  const commitTags = () => {
    if (!metadataDraft) return
    const next = {
      ...metadataDraft,
      tags: tagInput.split(',').map(tag => tag.trim()).filter(Boolean),
    }
    setMetadataDraft(next)
    flushMetadataChange(next)
  }

  const renderItem = (item: ChecklistItem, index: number) => {
    const isDragging = checklistDragId === item.id
    const isDropTarget = checklistDropIndex === index

    return (
      <div key={item.id}>
        {isDropTarget && <div className="checklist-drop-line" />}
        <div
          className="checklist-item"
          data-drag-source={isDragging}
          onDragOver={!item.checked ? e => {
            e.preventDefault()
            e.stopPropagation()
            onChecklistDropIndexChange(index)
          } : undefined}
          onDrop={!item.checked ? e => {
            e.preventDefault()
            e.stopPropagation()
            onChecklistDrop(index)
          } : undefined}
        >
          {!item.checked ? <span
              className="card-drag-handle"
              draggable={renamingChecklistId !== item.id}
              onDragStart={renamingChecklistId !== item.id ? e => {
                e.stopPropagation()
                checklistDragIdRef.current = item.id
                e.dataTransfer.effectAllowed = 'move'
                requestAnimationFrame(() => onChecklistDragIdChange(item.id))
              } : undefined}
              onDragEnd={() => {
                onChecklistDragIdChange(null)
                onChecklistDropIndexChange(null)
                checklistDragIdRef.current = null
              }}
              onClick={e => e.stopPropagation()}
            >
              <i className="ti ti-grip-vertical" aria-hidden="true" />
            </span> : <span className="checklist-handle-spacer" />}
          <input
            type="checkbox"
            checked={item.checked}
            onChange={() => onToggleChecklistItem(item.id)}
            className="checklist-checkbox"
          />
          {renamingChecklistId === item.id ? <input
              className="checklist-rename"
              defaultValue={item.label}
              autoFocus
              ref={el => { if (el) { el.focus(); el.select() } }}
              onClick={e => e.stopPropagation()}
              onKeyDown={e => {
                if (e.key === 'z' || e.key === 'y') e.stopPropagation()
                if (e.key === 'Enter') onRenameChecklistItem(item.id, (e.target as HTMLInputElement).value)
                if (e.key === 'Escape') onRenamingChecklistIdChange(null)
              }}
              onBlur={e => onRenameChecklistItem(item.id, e.target.value)}
            /> : <>

              <span
                className={`checklist-label${item.checked ? ' checked' : ''}`}
                onDoubleClick={() => { if (!item.checked) onRenamingChecklistIdChange(item.id) }}
              >
                {item.label}
              </span>

              {!item.checked && (
                <button
                  className="checklist-delete"
                  title={t("ui.inspector.rename")}
                  onClick={e => { e.stopPropagation(); onRenamingChecklistIdChange(item.id) }}
                >
                  <i className="ti ti-pencil" aria-hidden="true" />
                </button>
              )}

            </>}
          {item.checked && (
            <button
              className="checklist-delete"
              title={t("ui.inspector.delete")}
              onClick={() => onDeleteChecklistItem(item.id)}
            >
              <i className="ti ti-x" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    )
  }

  return (
    <div id="inspector-body">
      {metadataDraft && (
        <InspectorDrawer id="sceneMetadata" label={t("ui.inspector.scene.metadata")} drawerOpen={drawerOpen} onToggle={toggleDrawer}>
          <div className="metadata-form">
            <label className="metadata-field">
              <span>{t("ui.inspector.status")}</span>
              <select
                value={metadataDraft.status}
                onChange={e => {
                  const next = {
                    ...metadataDraft,
                    status: e.target.value as SceneMetadata['status'],
                  }
                  scheduleMetadataChange(next)
                }}
                onBlur={() => flushMetadataChange()}
              >
                <option value="draft">{t("ui.inspector.draft")}</option>
                <option value="revised">{t("ui.inspector.revised")}</option>
                <option value="needsWork">{t("ui.inspector.needs.work")}</option>
                <option value="complete">{t("ui.inspector.complete")}</option>
              </select>
            </label>
            <label className="metadata-field">
              <span>{t("ui.inspector.pov")}</span>
              <input
                value={metadataDraft.pov}
                onChange={e => scheduleMetadataChange({ ...metadataDraft, pov: e.target.value })}
                onBlur={() => flushMetadataChange()}
                placeholder={t("ui.inspector.character.or.narrator")}
              />
            </label>
            <label className="metadata-field">
              <span>{t("ui.inspector.location")}</span>
              <input
                value={metadataDraft.location}
                onChange={e => scheduleMetadataChange({ ...metadataDraft, location: e.target.value })}
                onBlur={() => flushMetadataChange()}
                placeholder={t("ui.inspector.where.this.happens")}
              />
            </label>
            <label className="metadata-field">
              <span>{t("ui.inspector.timeline")}</span>
              <input
                value={metadataDraft.timeline}
                onChange={e => scheduleMetadataChange({ ...metadataDraft, timeline: e.target.value })}
                onBlur={() => flushMetadataChange()}
                placeholder={t("ui.inspector.day.3.winter.1998")}
              />
            </label>
            <label className="metadata-field">
              <span>{t("ui.inspector.word.target")}</span>
              <input
                inputMode="numeric"
                value={metadataDraft.targetWordCount || ''}
                onChange={e => {
                  const targetWordCount = Number(e.target.value.replace(/\D/g, ''))
                  scheduleMetadataChange({ ...metadataDraft, targetWordCount })
                }}
                onBlur={() => flushMetadataChange()}
                placeholder={t("ui.inspector.no.target")}
              />
            </label>
            <label className="metadata-field">
              <span>{t("ui.inspector.tags")}</span>
              <input
                value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                onBlur={commitTags}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    commitTags()
                  }
                }}
                placeholder={t("ui.inspector.clue.romance.fight")}
              />
            </label>
            <label className="metadata-field">
              <span>{t("ui.inspector.synopsis")}</span>
              <textarea
                value={metadataDraft.synopsis}
                onChange={e => scheduleMetadataChange({ ...metadataDraft, synopsis: e.target.value })}
                onBlur={() => flushMetadataChange()}
                placeholder={t("ui.inspector.what.changes.in.this.scene")}
              />
            </label>
          </div>
        </InspectorDrawer>
      )}
      <InspectorDrawer id="sceneLore" label={t("ui.inspector.in.this.scene")} drawerOpen={drawerOpen} onToggle={toggleDrawer}>
        {sceneLore}
      </InspectorDrawer>
      <InspectorDrawer id="quickNote" label={t("ui.inspector.quick.note")} drawerOpen={drawerOpen} onToggle={toggleDrawer}>
        <textarea
          key={project?.path ?? 'none'}
          defaultValue={quickNote}
          onKeyDown={e => { if (e.key === 'z' || e.key === 'y') e.stopPropagation() }}
          onChange={e => onQuickNoteChange(e.target.value)}
          placeholder={t("ui.inspector.project.scratch.pad")}
          className="inspector-textarea inspector-textarea-tall"
        />
      </InspectorDrawer>
      <InspectorDrawer id="checklist" label={t("ui.inspector.checklist")} drawerOpen={drawerOpen} onToggle={toggleDrawer}>
        <div className="checklist-wrap">
          {unchecked.map((item, index) => renderItem(item, index))}
          {checked.map(item => renderItem(item, unchecked.length))}
          <button className="checklist-add" onClick={onAddChecklistItem}>
            {richText("ui.inspector.add.item", { part1: (<i className="ti ti-plus" aria-hidden="true" />) })}
          </button>
        </div>
      </InspectorDrawer>
    </div>
  )
}
