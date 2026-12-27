import { sanitizeHtml } from '../sanitizeHtml'
import { t, richText } from '../localization'
import { PopupOverlay, ModalOverlay } from './Overlay'
import { useState, type ReactNode, type RefObject } from 'react'
import { EditorContent, type Editor } from '@tiptap/react'
import type { WordCloudData } from '../wordCloud'
import type {
  OutlineRow,
  RevisionComment,
  SceneTab,
  SceneStatus,
  SprintTimerState,
  ProjectVariableCategory,
} from '../types'
import {
  DocumentTitleBar,
  EditorToolbar,
  SceneTabBar,
  StatusBar,
} from './EditorChrome'
import { OutlineView } from './OutlineView'
import { getActiveComments, renderRevisionAnnotatedHtml, RevisionView } from './RevisionView'
import { countHtmlWords } from '../wordCount'
import type { ProjectVariables } from '../projectExpressions'
import { EditorVariableAutocomplete } from './VariableAutocomplete'

export type Workspace = 'editor' | 'revision' | 'outline' | 'lorebook' | 'mindmap' | 'atlas'

type RevisionPendingComment = {
  quote: string
  wrappedHtml: string
  startOffset: number
  endOffset: number
}

type EditorWorkspaceState = {
  showEditor: boolean
  editor: Editor | null
  focusMode: boolean
  typewriterScrolling: boolean
  isNarrow: boolean
  isTrashPreview: boolean
  titleValue: string
  titleBookmarked: boolean
  loreLinksEnabled: boolean
  variableCategories: ProjectVariableCategory[]
  variables: ProjectVariables
  onFocusModeChange: (focusMode: boolean) => void
  onTypewriterScrollingChange: (enabled: boolean) => void
  onLoreLinksEnabledChange: (enabled: boolean) => void
}

type TabWorkspaceState = {
  sceneTabs: SceneTab[]
  activeTabIndex: number
  canSelectPreviousScene: boolean
  canSelectNextScene: boolean
  splitTabIndex: number | null
  activeSceneId: number | null
  revisionComments: RevisionComment[]
  renamingTabIndex: number | null
  tabDragIndex: number | null
  tabDropIndex: number | null
  tabDragIndexRef: { current: number | null }
  onTabDragIndexChange: (index: number | null) => void
  onTabDropIndexChange: (index: number | null) => void
  onRenamingTabIndexChange: (index: number | null) => void
  onTabContextMenuChange: (menu: { x: number; y: number; index: number } | null) => void
  onSelectPreviousScene: () => void
  onSelectNextScene: () => void
  onSwitchTab: (index: number) => void
  onSelectSplitTab: (index: number) => void
  onCloseSplitTab: () => void
  onAddTab: () => void
  onRenameTab: (index: number, name: string) => void
  onTabDrop: (targetIndex: number) => void
}

type StatusWorkspaceState = {
  wordCount: number
  targetWordCount?: number
  onGoalClick?: () => void
  chapterWordCount: number
  manuscriptWordCount: number
  readingWpm: number
  sprint: SprintTimerState | null
  sprintWords: number
  onSprintStart: (minutes: number) => void
  onSprintStop: () => void
  zoom: number
  zoomOpen: boolean
  zoomPresets: number[]
  onZoomOpenChange: (open: boolean | ((open: boolean) => boolean)) => void
  onZoomChange: (zoom: number) => void
}

type OutlineWorkspaceState = {
  rows: OutlineRow[]
  manuscriptWordCount: number
  readingWpm: number
  sceneCommentCounts: Record<number, number>
  collapsedFolderIds: Set<number>
  onCollapsedFolderIdsChange: (ids: Set<number>) => void
  onOpenScene: (id: number, tabIndex?: number) => void
  onOpenCommentsScene: (id: number) => void
  loadWordCloud: (signal: AbortSignal) => Promise<WordCloudData>
  hiddenCloudWords: ReadonlySet<string>
  onHiddenCloudWordChange: (word: string, hidden: boolean) => void
  onSceneStatusChange: (id: number, status: SceneStatus) => void
}

type RevisionWorkspaceState = {
  revisionActiveId: number | null
  revisionComments: RevisionComment[]
  revisionActiveCommentId: string | null
  revisionContent: string
  revisionTitle: string
  revisionTabs: SceneTab[]
  revisionActiveTabIndex: number
  variables: ProjectVariables
  revisionPendingComment: RevisionPendingComment | null
  draftText: string
  revisionScrollRef: RefObject<HTMLDivElement | null>
  confirmDeleteRevisionComment: string | null
  onRevisionActiveCommentChange: (id: string | null) => void
  onSwitchRevisionTab: (index: number) => void
  onDraftTextChange: (text: string) => void
  onDismissPendingComment: () => void
  onCancelPendingComment: (strippedContent: string) => void
  onAddRevisionComment: (quote: string, text: string) => void
  onResolveRevisionComment: (id: string) => void
  onUnresolveRevisionComment: (id: string) => void
  onDeleteRevisionCommentRequest: (id: string) => void
  onClearDeleteRevisionComment: () => void
  onConfirmDeleteRevisionComment: () => void
}

type WorkspaceShellProps = {
  workspace: Workspace
  workspaceView: ReactNode
  reviewMode?: boolean
  editorState: EditorWorkspaceState
  tabState: TabWorkspaceState
  statusState: StatusWorkspaceState
  outlineState: OutlineWorkspaceState
  revisionState: RevisionWorkspaceState
}

function EditorSplitView({
  tabs,
  title,
  activeTabIndex,
  activeSceneId,
  splitTabIndex,
  comments,
  zoom,
  onSelectTab,
  onClose,
}: {
  tabs: SceneTab[]
  title: string
  activeTabIndex: number
  activeSceneId: number | null
  splitTabIndex: number
  comments: RevisionComment[]
  zoom: number
  onSelectTab: (index: number) => void
  onClose: () => void
}) {
  const [hoverComment, setHoverComment] = useState<{ comment: RevisionComment; x: number; y: number } | null>(null)
  const splitTab = tabs[splitTabIndex]
  if (!splitTab) return null

  const activeComments = getActiveComments(comments, activeSceneId, splitTabIndex, tabs)
  const hoverCommentText = hoverComment?.comment.text.trim()
  const zoomScale = zoom / 100
  const activeTabName = tabs[activeTabIndex]?.name?.trim()
  const splitTitle = activeTabName && tabs.length > 1 && title.endsWith(` - ${activeTabName}`)
    ? `${title.slice(0, -` - ${activeTabName}`.length)} - ${splitTab.name}`
    : tabs.length > 1
      ? `${title} - ${splitTab.name}`
      : title

  return (
    <div id="editor-split-view">
      <div id="editor-split-tab-bar">
        <div className="editor-split-tabs">
          {tabs.map((tab, index) => (
            <button
              key={`${tab.name}-${index}`}
              className={`editor-split-tab${index === splitTabIndex ? ' active' : ''}`}
              onClick={() => onSelectTab(index)}
              title={tab.name}
            >
              <span>{tab.name}</span>
            </button>
          ))}
        </div>
        <button className="editor-split-close" onClick={onClose} title={t("ui.shell.close.split.view")} aria-label={t("ui.shell.close.split.view")}>
          <i className="ti ti-x" aria-hidden="true" />
        </button>
      </div>
      <DocumentTitleBar title={splitTitle} />
      <div data-layout-layer="writing" className="read-only-text-viewport">
        <div id="editor-split-scroll">
          <div id="editor-split-wrap">
            <div
              id="editor-split-body"
              style={{ fontSize: `calc(var(--editor-body-size, 12pt) * ${zoomScale})` }}
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(renderRevisionAnnotatedHtml(splitTab.content, activeComments)) }}
              onMouseMove={e => {
                const target = e.target as HTMLElement
                const mark = target.closest('[data-comment-id]') as HTMLElement | null
                const id = mark?.dataset.commentId
                const comment = id ? activeComments.find(c => c.id === id) : null
                setHoverComment(comment ? { comment, x: e.clientX, y: e.clientY } : null)
              }}
              onMouseLeave={() => setHoverComment(null)}
            />
          </div>
        </div>
      </div>
      {hoverComment && hoverCommentText && (
        <PopupOverlay kind="tooltip"
          className="editor-split-comment-popover"
          style={{
            left: Math.min(hoverComment.x + 14, window.innerWidth - 290),
            top: Math.min(hoverComment.y + 14, window.innerHeight - 120),
          }}
        >
          <div className="editor-split-comment-text">{hoverCommentText}</div>
        </PopupOverlay>
      )}
    </div>
  )
}

export function WorkspaceShell({
  workspace,
  workspaceView,
  reviewMode = false,
  editorState,
  tabState,
  statusState,
  outlineState,
  revisionState,
}: WorkspaceShellProps) {
  const {
  showEditor,
  editor,
  focusMode,
  typewriterScrolling,
  isNarrow,
  isTrashPreview,
  titleValue,
  titleBookmarked,
  loreLinksEnabled,
  variableCategories: editorVariableCategories,
  variables: editorVariables,
  onFocusModeChange,
  onTypewriterScrollingChange,
  onLoreLinksEnabledChange,
  } = editorState
  const {
  sceneTabs,
  activeTabIndex,
  canSelectPreviousScene,
  canSelectNextScene,
  splitTabIndex,
  activeSceneId: editorActiveSceneId,
  revisionComments: editorRevisionComments,
  renamingTabIndex,
  tabDragIndex,
  tabDropIndex,
  tabDragIndexRef,
  onTabDragIndexChange,
  onTabDropIndexChange,
  onRenamingTabIndexChange,
  onTabContextMenuChange,
  onSelectPreviousScene,
  onSelectNextScene,
  onSwitchTab,
  onSelectSplitTab,
  onCloseSplitTab,
  onAddTab,
  onRenameTab,
  onTabDrop,
  } = tabState
  const {
  wordCount,
  targetWordCount,
  onGoalClick,
  chapterWordCount,
  manuscriptWordCount,
  readingWpm,
  sprint,
  sprintWords,
  onSprintStart,
  onSprintStop,
  zoom,
  zoomOpen,
  zoomPresets,
  onZoomOpenChange,
  onZoomChange,
  } = statusState
  const {
  rows,
  manuscriptWordCount: outlineManuscriptWordCount,
  readingWpm: outlineReadingWpm,
  sceneCommentCounts,
  collapsedFolderIds: outlineCollapsedFolderIds,
  onCollapsedFolderIdsChange: onOutlineCollapsedFolderIdsChange,
  onOpenScene,
  onOpenCommentsScene,
  loadWordCloud,
  hiddenCloudWords,
  onHiddenCloudWordChange,
  onSceneStatusChange,
  } = outlineState
  const {
  revisionActiveId,
  revisionComments,
  revisionActiveCommentId,
  revisionContent,
  revisionTitle,
  revisionTabs,
  revisionActiveTabIndex,
  variables: revisionVariables,
  revisionScrollRef,
  confirmDeleteRevisionComment,
  onRevisionActiveCommentChange,
  onSwitchRevisionTab,
  onClearDeleteRevisionComment,
  onConfirmDeleteRevisionComment,
  } = revisionState

  return (
    <div id="editor-area" className={focusMode && workspace === 'editor' ? 'focus-mode' : undefined}>
      {workspace === 'editor' && showEditor && (
        <SceneTabBar
          tabs={sceneTabs}
          activeIndex={activeTabIndex}
          canSelectPreviousScene={canSelectPreviousScene}
          canSelectNextScene={canSelectNextScene}
          renamingIndex={renamingTabIndex}
          dragIndex={tabDragIndex}
          dropIndex={tabDropIndex}
          dragIndexRef={tabDragIndexRef}
          onDragIndexChange={onTabDragIndexChange}
          onDropIndexChange={onTabDropIndexChange}
          onRenamingIndexChange={onRenamingTabIndexChange}
          onContextMenuChange={onTabContextMenuChange}
          onSelectPreviousScene={onSelectPreviousScene}
          onSelectNextScene={onSelectNextScene}
          onSwitchTab={onSwitchTab}
          onAddTab={onAddTab}
          onRenameTab={onRenameTab}
          onTabDrop={onTabDrop}
          focusMode={focusMode}
          onFocusModeChange={onFocusModeChange}
        />
      )}
      {workspace === 'editor' && (
        <EditorToolbar
          editor={editor}
          typewriterScrolling={typewriterScrolling}
          onTypewriterScrollingChange={onTypewriterScrollingChange}
          loreLinksEnabled={loreLinksEnabled}
          onLoreLinksEnabledChange={onLoreLinksEnabledChange}
        />
      )}
      {workspace === 'editor' && showEditor && (
        <DocumentTitleBar title={titleValue} bookmarked={titleBookmarked} />
      )}
      {workspaceView}
      {workspace === 'outline' && (
        <OutlineView
          rows={rows}
          manuscriptWordCount={outlineManuscriptWordCount}
          readingWpm={outlineReadingWpm}
          sceneCommentCounts={sceneCommentCounts}
          collapsedFolderIds={outlineCollapsedFolderIds}
          onCollapsedFolderIdsChange={onOutlineCollapsedFolderIdsChange}
          onOpenScene={onOpenScene}
          onOpenCommentsScene={onOpenCommentsScene}
          loadWordCloud={loadWordCloud}
          hiddenCloudWords={hiddenCloudWords}
          onHiddenCloudWordChange={onHiddenCloudWordChange}
          onSceneStatusChange={onSceneStatusChange}
          readOnly={reviewMode}
        />
      )}
      {workspace === 'revision' && (
        <>

          <RevisionView
            activeId={revisionActiveId}
            comments={revisionComments}
            activeCommentId={revisionActiveCommentId}
            content={revisionContent}
            title={revisionTitle}
            bookmarked={titleBookmarked}
            tabs={revisionTabs}
            activeTabIndex={revisionActiveTabIndex}
            zoom={zoom}
            variables={revisionVariables}
            canSelectPreviousScene={canSelectPreviousScene}
            canSelectNextScene={canSelectNextScene}
            footer={!isNarrow && revisionActiveId !== null ? (
              <StatusBar
                wordCount={countHtmlWords(revisionContent)}
                chapterWordCount={chapterWordCount}
                manuscriptWordCount={manuscriptWordCount}
                readingWpm={readingWpm}
                zoom={zoom}
                zoomOpen={zoomOpen}
                zoomPresets={zoomPresets}
                onZoomOpenChange={onZoomOpenChange}
                onZoomChange={onZoomChange}
              />
            ) : undefined}
            scrollRef={revisionScrollRef}
            onActiveCommentChange={onRevisionActiveCommentChange}
            onSelectPreviousScene={onSelectPreviousScene}
            onSelectNextScene={onSelectNextScene}
            onSwitchTab={onSwitchRevisionTab}
          />

        </>
      )}

      {confirmDeleteRevisionComment && (
        <ModalOverlay className="modal-overlay">
          <div className="modal-box">
            <div className="modal-title">{t("ui.shell.delete.comment")}</div>
            <div className="modal-body">{t("ui.shell.this.comment.will.be.permanently.deleted.and.cannot.be")}</div>
            <div className="modal-footer">
              <button className="welcome-btn" onClick={onClearDeleteRevisionComment}>{t("ui.shell.cancel")}</button>
              <button className="welcome-btn dialog-emphasis-danger" onClick={onConfirmDeleteRevisionComment}>{t("ui.shell.delete")}</button>
            </div>
          </div>
        </ModalOverlay>
      )}


      {workspace === 'editor' && (showEditor
        ? <>

          <div data-layout-layer="writing" id="editor-split-stack" className={splitTabIndex !== null ? 'has-split' : ''}>
            <div id="editor-scroll" className={typewriterScrolling ? 'typewriter-mode' : undefined}>
              <div id="editor-wrap">
                {isTrashPreview && (
                  <div className="trash-preview-banner">
                    {richText("ui.shell.this.scene.is.in.the.trash.read.only.restore", { part1: (<i className="ti ti-trash" aria-hidden="true" />) })}
                  </div>
                )}
                <div className="tiptap-wrap">
                  <EditorContent editor={editor} />
                  <EditorVariableAutocomplete editor={editor} categories={editorVariableCategories} variables={editorVariables} />
                </div>
              </div>
            </div>
            {splitTabIndex !== null && (
              <EditorSplitView
                tabs={sceneTabs}
                title={titleValue}
                activeTabIndex={activeTabIndex}
                activeSceneId={editorActiveSceneId}
                splitTabIndex={splitTabIndex}
                comments={editorRevisionComments}
                zoom={zoom}
                onSelectTab={onSelectSplitTab}
                onClose={onCloseSplitTab}
              />
            )}
          </div>

          {!isNarrow && (
            <StatusBar
              wordCount={wordCount}
              targetWordCount={targetWordCount}
              onGoalClick={onGoalClick}
              chapterWordCount={chapterWordCount}
              manuscriptWordCount={manuscriptWordCount}
              readingWpm={readingWpm}
              sprint={sprint}
              sprintWords={sprintWords}
              onSprintStart={onSprintStart}
              onSprintStop={onSprintStop}
              zoom={zoom}
              zoomOpen={zoomOpen}
              zoomPresets={zoomPresets}
              onZoomOpenChange={onZoomOpenChange}
              onZoomChange={onZoomChange}
            />
          )}

        </>
        : <div id="empty-state">
          <i className="ti ti-file-text" aria-hidden="true" />
          <p>{t("ui.shell.select.a.scene.to.start.writing")}</p>
          <p className="empty-state-hint">{t("ui.shell.or.add.one.using.the.buttons")}</p>
        </div>
      )}
    </div>
  )
}
