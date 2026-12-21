import { createRoot } from 'react-dom/client'
import { PanelFrame, PanelHeader, ToolbarFrame } from '../../src/components/PanelFrame'
import { WorkspaceField } from '../../src/components/WorkspaceControls'
import { ModalOverlay, OverlayHost } from '../../src/components/Overlay'
import { resolveWorkspaceLayout } from '../../src/workspaceLayout'

type State = { width: number; collapsed?: boolean; search?: boolean; dialog?: boolean }

function LayoutFixture({ width, collapsed, search, dialog }: State) {
  const layout = resolveWorkspaceLayout(width, 'editor', false, search ? 'search' : null)
  return (
    <div id="app" className="app-workspace" data-workspace="editor" style={layout.style}>
      <div id="menubar" className="workspace-header"><strong>Scrivus · layout verification fixture</strong></div>
      <PanelFrame id="sidebar" className={collapsed || layout.compact ? 'collapsed' : ''}>
        <PanelHeader>Binder</PanelHeader>
        {!collapsed && !layout.compact && <div id="tree"><p>Manuscript</p><p>Chapter One</p><p>First scene</p></div>}
      </PanelFrame>
      <div id="editor-area">
        <ToolbarFrame id="editor-toolbar"><button>Bold</button><button>Italic</button><span>Shared writing surface</span></ToolbarFrame>
        <div id="editor-scroll"><div id="editor-wrap"><div className="ProseMirror">
          <h2>Theme and display scaling</h2>
          {Array.from({ length: 12 }, (_, index) => <p key={index}>The manuscript keeps its position when panels open or close. Its width responds to the window, while shared frames keep controls and content in their own regions.</p>)}
        </div></div></div>
      </div>
      <PanelFrame id={search ? 'search-panel' : 'inspector'} className={!search && (collapsed || layout.compact) ? 'collapsed' : ''}>
        <PanelHeader>{search ? 'Search' : 'Inspector'}</PanelHeader>
        {(search || !collapsed && !layout.compact) && <div id="inspector-body">
          <WorkspaceField className="atlas-field" label={search ? 'Find' : 'Scene'}><input defaultValue="Example" /></WorkspaceField>
          <WorkspaceField className="atlas-field" label="Status"><select defaultValue="Draft"><option>Draft</option><option>Complete</option></select></WorkspaceField>
        </div>}
      </PanelFrame>
      {dialog && <ModalOverlay><div className="modal-box"><p className="modal-title">Shared dialog verification</p><p>Dialog and panel presentation follow the selected theme.</p><div className="modal-footer"><button className="welcome-btn">Close</button></div></div></ModalOverlay>}
      <OverlayHost />
    </div>
  )
}

export function mountLayoutMatrix() {
  // This runs in a disposable headless profile, never in the user's app session.
  document.getElementById('root')?.remove()
  const mount = document.createElement('div')
  document.body.append(mount)
  const root = createRoot(mount)
  return { render: (state: State) => root.render(<LayoutFixture {...state} />), dispose: () => { root.unmount(); mount.remove() } }
}
