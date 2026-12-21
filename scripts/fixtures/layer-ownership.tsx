import { useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { LayoutDebug, LAYOUT_LAYERS } from '../../src/components/LayoutDebug'
import { StatusBar } from '../../src/components/EditorChrome'
import { RevisionView } from '../../src/components/RevisionView'
import { WorkspaceShell } from '../../src/components/WorkspaceShell'
import { AtlasView } from '../../src/components/AtlasView'
import { AtlasView as BaselineAtlas } from '../../node_modules/.layer-baseline/AtlasView'
import { MindMapView } from '../../src/components/MindMapView'
import { OverlayHost } from '../../src/components/Overlay'
import { resolveWorkspaceLayout } from '../../src/workspaceLayout'
import atlas from '../../src/defaultProject/atlas.json'
import canvas from '../../src/defaultProject/canvas.json'
import sampleMap from '../../src/defaultProject/images/sample_map4k.png'

const noop = () => {}
const tabs = [{ name: 'First Draft', content: '<p>Layer ownership verification.</p>' }, { name: 'Reference', content: '<p>Read-only reference pane.</p>' }]
const status = { wordCount: 100, chapterWordCount: 500, manuscriptWordCount: 1200, readingWpm: 250, zoom: 1, zoomOpen: false, zoomPresets: [1], onZoomOpenChange: noop, onZoomChange: noop, sprint: null, sprintWords: 0, onSprintStart: noop, onSprintStop: noop }

function Fixture({ surface, baselineAtlas }: { surface: string; baselineAtlas?: boolean }) {
  const scrollRef = useRef(null)
  const workspace = surface === 'revise' ? 'revision' : surface === 'canvas' ? 'mindmap' : surface === 'atlas' ? 'atlas' : 'editor'
  const Atlas = baselineAtlas ? BaselineAtlas : AtlasView
  return <div id="app" className="app-workspace" data-workspace={workspace} style={{ ...resolveWorkspaceLayout(innerWidth, workspace, false, null).style, '--revise-glow-opacity': .9 } as React.CSSProperties}>
    <div id="menubar" className="workspace-header">Layer ownership verification</div>
    {surface === 'write' || surface === 'split' ? <WorkspaceShell workspace="editor" workspaceView={null} reviewMode={false}
      editorState={{ showEditor: true, editor: null, focusMode: false, typewriterScrolling: false, isNarrow: false, isTrashPreview: false, titleValue: 'Sample scene', loreLinksEnabled: false, variableCategories: [], variables: {}, onFocusModeChange: noop, onTypewriterScrollingChange: noop, onLoreLinksEnabledChange: noop }}
      tabState={{ sceneTabs: tabs, activeTabIndex: 0, splitTabIndex: surface === 'split' ? 1 : null, activeSceneId: 1, revisionComments: [], renamingTabIndex: null, tabDragIndex: null, tabDropIndex: null, tabDragIndexRef: { current: null } } as any}
      statusState={status} outlineState={{} as any} revisionState={{} as any} /> :
      <div id="editor-area">
        {surface === 'revise' && <RevisionView activeId={1} comments={[]} activeCommentId={null} content={tabs[0].content} title="Sample scene" tabs={tabs} activeTabIndex={0} zoom={1} variables={{}} canSelectPreviousScene={false} canSelectNextScene={false} footer={<StatusBar {...status} />} scrollRef={scrollRef} onActiveCommentChange={noop} onSelectPreviousScene={noop} onSelectNextScene={noop} onSwitchTab={noop} />}
        {surface === 'canvas' && <MindMapView map={canvas} scenes={[]} onChange={noop} onOpenScene={noop} onCreateSceneFromNode={async () => null} />}
        {surface === 'atlas' && <Atlas atlas={atlas} projectPath="fixture-map" loreBook={{ categories: [] }} onChange={noop} onChooseImage={async () => null} onImportMap={async () => {}} onDeleteMap={async () => {}} onReplaceMapImage={async () => {}} onOpenLoreEntry={noop} onCreateLoreEntry={async () => null} />}
      </div>}
    <OverlayHost /><LayoutDebug />
  </div>
}

export function mountLayerOwnership() {
  document.getElementById('root')?.remove()
  // Supply only a bundled sample image to the isolated Atlas fixture, not project I/O.
  ;(window as any).__TAURI_INTERNALS__ = {
    invoke: async (command: string) => { if (command.startsWith('plugin:path|')) return sampleMap; throw Error('Unexpected fixture IPC: ' + command) },
    convertFileSrc: () => sampleMap,
  }
  const mount = document.createElement('div')
  document.body.append(mount)
  const root = createRoot(mount)
  return { keys: LAYOUT_LAYERS.map(([key]) => key), render: (surface: string, baselineAtlas = false) => root.render(<Fixture key={`${surface}-${baselineAtlas}`} surface={surface} baselineAtlas={baselineAtlas} />) }
}
