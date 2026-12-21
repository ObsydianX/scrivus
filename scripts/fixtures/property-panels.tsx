import { createRoot } from 'react-dom/client'
import { MindMapView } from '../../src/components/MindMapView'
import { AtlasView } from '../../src/components/AtlasView'
import { MindMapView as OldCanvas } from '../../node_modules/.property-baseline/MindMapView'
import { AtlasView as OldAtlas } from '../../node_modules/.property-baseline/AtlasView'
import canvas from '../../src/defaultProject/canvas.json'
import atlas from '../../src/defaultProject/atlas.json'
import sampleMap from '../../src/defaultProject/images/sample_map4k.png'
const noop = () => {}
export function mountPropertyPanels() {
  document.getElementById('root')?.remove()
  ;(window as any).__TAURI_INTERNALS__ = { invoke: async () => sampleMap, convertFileSrc: () => sampleMap }
  const mount = document.createElement('div')
  document.body.append(mount)
  const root = createRoot(mount)
  return { render: (surface: string, before: boolean) => {
    const Canvas = before ? OldCanvas : MindMapView, Atlas = before ? OldAtlas : AtlasView
    root.render(<div id="app" className="app-workspace"><div id="editor-area" key={`${surface}-${before}`}>
      {surface === 'canvas' ? <Canvas map={canvas} scenes={[]} onChange={noop} onOpenScene={noop} onCreateSceneFromNode={async () => null} /> :
        <Atlas atlas={atlas} projectPath="fixture" loreBook={{ categories: [] }} onChange={noop} onChooseImage={async () => null} onImportMap={async () => {}} onDeleteMap={async () => {}} onReplaceMapImage={async () => {}} onOpenLoreEntry={noop} onCreateLoreEntry={async () => null} />}
    </div></div>)
  } }
}
