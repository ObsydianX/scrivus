import { createRoot } from 'react-dom/client'
import { CommandPalette } from '../../src/components/CommandPalette'
import { WorkspaceViewControls } from '../../src/components/WorkspaceControls'
import { t } from '../../src/localization'
const calls: unknown[] = []
export function mountSymbolLanguage() {
  document.getElementById('root')?.remove()
  const mount = document.createElement('div'); document.body.append(mount)
  createRoot(mount).render(<div id="app" className="app-workspace"><div id="menubar">
    <CommandPalette items={[{ id: 'user-scene', label: 'USER_SCENE', detail: 'USER_DETAIL', icon: 'ti-file-text', run: () => calls.push('scene') }]} />
    <WorkspaceViewControls className="canvas-zoom-dock" buttonClassName="mindmap-tool-btn" label={t('controls.view.canvas')} fitLabel={t('controls.view.fitNodes')} zoom={1.25} onZoomOut={() => calls.push('out')} onZoomIn={() => calls.push('in')} onReset={() => calls.push('reset')} onFit={() => calls.push('fit')} />
  </div></div>)
  return { calls }
}
