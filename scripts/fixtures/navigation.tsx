import { createRoot } from 'react-dom/client'
import * as Current from '../../src/components/AppMenus'
import * as Old from '../../node_modules/.navigation-baseline/AppMenus'
import { CommandPalette } from '../../src/components/CommandPalette'
import { CommandPalette as OldPalette } from '../../node_modules/.navigation-baseline/CommandPalette'
import { WorkspaceViewControls } from '../../src/components/WorkspaceControls'
import { WorkspaceViewControls as OldControls } from '../../node_modules/.navigation-baseline/WorkspaceControls'
import { CanvasMinimap } from '../../src/components/CanvasMinimap'
import { CanvasMinimap as OldMinimap } from '../../node_modules/.navigation-baseline/CanvasMinimap'
import { LoreImageButton } from '../../src/components/LoreImageButton'
import { LoreImageButton as OldImage } from '../../node_modules/.navigation-baseline/LoreImageButton'
import { workspaceLabel } from '../../src/navigationLabels'
import { OverlayHost } from '../../src/components/Overlay'
const calls: unknown[]=[]
const actions=['FileMenuToggle','ProjectMenuToggle','ReviewMenuToggle','WorldMenuToggle','EditMenuToggle','HelpMenuToggle','NewProject','OpenProject','NewProjectFromWordDoc','OpenReviewPackage','ImportReviewComments','ExportReviewComments','ImportWorldBundle','ExportWorldBundle','CloseProject','BackupNow','RestoreBackup','RestoreBackupPicker','Compile','Exit','Undo','Redo','SelectAll','ProjectSettings','Preferences','Search','FindReplace','About','CheckForUpdates']
function Fixture({name,before}:{name:string;before:boolean}) {
  const Menus=before?Old.AppMenus:Current.AppMenus,Palette=before?OldPalette:CommandPalette,Controls=before?OldControls:WorkspaceViewControls,Mini=before?OldMinimap:CanvasMinimap,Image=before?OldImage:LoreImageButton
  const props:any={projectOpen:!name.includes('empty'),reviewMode:name==='review-package',canUndo:!name.includes('empty'),canRedo:!name.includes('empty'),canUseFindReplace:!name.includes('empty')}
  for(const kind of ['file','edit','project','world','review','help']) {props[`${kind}MenuOpen`]=name.startsWith(kind);props[`${kind}MenuRef`]={current:null}}
  for(const action of actions)props[`on${action}`]=()=>calls.push(action)
  if(name==='palette')return <Palette items={[{id:'workspace-editor',label:workspaceLabel('editor'),detail:'Workspace',icon:'ti-layout',run:()=>calls.push('editor')},{id:'scene-user',label:'User {name} <scene>',detail:'User chapter · Scene',icon:'ti-file-text',run:()=>calls.push('scene')}]}/>
  if(name==='controls')return <><Controls className="canvas-zoom-dock" buttonClassName="mindmap-tool-btn" label="Canvas view controls" zoom={1.25} fitLabel="Fit all nodes" onZoomOut={()=>calls.push('out')} onZoomIn={()=>calls.push('in')} onReset={()=>calls.push('reset')} onFit={()=>calls.push('fit')}/><Controls className="atlas-view-dock" buttonClassName="atlas-tool-btn" label="Map view controls" zoom={1} fitLabel="Fit map" fitDisabled onZoomOut={()=>{}} onZoomIn={()=>{}} onReset={()=>{}} onFit={()=>calls.push('disabled-fit')}/></>
  if(name==='minimap')return <Mini storageKey="navigation-test-mini" nodes={[]} edges={[]} viewport={{x:0,y:0,zoom:1}} view={{x:0,y:0,width:100,height:100}} selectedId={null} onNavigate={view=>calls.push(view)}/>
  if(name==='image')return <Image src="" alt="User {name} <image>" onReplace={()=>calls.push('replace')}/>
  return <Menus {...props}/>
}
export function mountNavigation() {
  document.getElementById('root')?.remove()
  localStorage.removeItem('navigation-test-mini')
  const mount=document.createElement('div');document.body.append(mount)
  const root=createRoot(mount)
  return {calls,render:(name:string,before=false)=>{calls.length=0;root.render(<div key={`${name}-${before}`} id="app" className="app-workspace"><div id="menubar"><Fixture name={name} before={before}/></div><OverlayHost/></div>)}}
}
