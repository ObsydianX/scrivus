import { createRoot } from 'react-dom/client'
import * as Project from '../../src/components/ProjectModals'
import * as OldProject from '../../node_modules/.cleanup-baseline/ProjectModals'
import * as Lore from '../../src/components/LoreEditorModals'
import * as OldLore from '../../node_modules/.cleanup-baseline/LoreEditorModals'
import * as Menus from '../../src/components/ContextMenus'
import * as OldMenus from '../../node_modules/.cleanup-baseline/ContextMenus'
import { OverlayHost } from '../../src/components/Overlay'
import { DEFAULT_STYLES, normalizeProjectSettings } from '../../src/constants'
const noop = () => {}
const category = { id: 'cat', name: 'Example category', icon: 'ti-user', template: [{ id:'field', type:'field', label:'Example field' }, { id:'description', type:'textarea', label:'Example description' }, { id:'list',type:'list',label:'Example list' }], subcategories:[], entries:[] }
const entry = { id:'entry', name:'User {name} <example>', fields:{field:'Literal project text'} }
export const cleanupCases = ['project-book','project-styles','project-backups','project-dictionary','project-variables','styles-chapter','styles-body','styles-no-indent','preferences','preferences-themes','new-project','lore-template','lore-add','lore-entry','lore-empty','tab','tab-disabled','tab-hover','tab-disabled-hover','binder','binder-multiple','spell','editor']
export function mountDialogCleanup() {
  document.getElementById('root')?.remove()
  const mount=document.createElement('div');document.body.append(mount)
  const root=createRoot(mount)
  return { render: (name: string, before: boolean) => {
    const P=before?OldProject:Project, L=before?OldLore:Lore, M=before?OldMenus:Menus
    let content
    if(name.startsWith('project-'))content=<P.ProjectSettingsModal settings={normalizeProjectSettings({})} manuscripts={[{id:'main',folderId:1,name:'Manuscript',title:'Example'}] as any} activeManuscriptId="main" styles={DEFAULT_STYLES} dictionaryWords={[]} loreDictionaryWords={[]} projectPath={null} activeTab={name.slice(8) as any} onTabChange={noop} onPickCoverImage={async()=>null} onPickBackupFolder={async()=>null} onOpenBackupFolder={async()=>{}} onCancel={noop} onSave={noop}/>
    else if(name.startsWith('styles-'))content=<P.StylesModal styles={DEFAULT_STYLES} activeTab={name==='styles-no-indent'?'body':name.slice(7) as any} onTabChange={noop} onCancel={noop} onApply={noop} onSaveAsDefault={noop}/>
    else if(name.startsWith('preferences'))content=<P.PreferencesModal theme="dark" binderWordCountDisplay="words" incrementNewNodeNumbers readingWpm={250} defaultSceneTargetWordCount={1000} gradientOverlayEnabled={false} gradientOverlayAnimated={false} gradientOverlayIntensity={30} reviseGlowEnabled reviseGlowIntensity={30} onPreviewReviseGlowIntensity={noop} onPreviewIntensity={noop} onCancel={noop} onSave={noop}/>
    else if(name==='new-project')content=<P.NewProjectModal name="Example" parent="" onNameChange={noop} onCancel={noop} onBrowse={noop} onCreate={noop}/>
    else if(name==='lore-template'||name==='lore-add')content=<L.LoreTemplateEditorModal category={category as any} onCancel={noop} onSave={noop}/>
    else if(name.startsWith('lore-'))content=<L.LoreEntryEditorModal category={category as any} entry={{...entry,name:name==='lore-empty'?'':entry.name}} projectPath={null} variables={{}} variableCategories={[]} onCancel={noop} onSave={noop} onPickImage={async()=>null} onSaveCroppedImage={async()=>null} onDeleteImage={async()=>{}}/>
    else if(name.startsWith('tab'))content=<M.TabContextMenu menu={{x:200,y:100,index:0}} canDelete={!name.includes('disabled')} canCompare canOpenSplit splitOpen onRename={noop} onDuplicate={noop} onCompare={noop} onDelete={noop} onOpenSplit={noop} onCloseSplit={noop}/>
    else if(name.startsWith('binder'))content=<M.BinderContextMenu menu={{x:200,y:100,node:{id:10,type:'folder',label:'Example',children:[]} as any,depth:1}} workspace="editor" selectedCount={name==='binder-multiple'?3:1} manuscripts={[]} onRename={noop} onDuplicate={noop} onBulkRename={noop} onAddScene={noop} onAddFolder={noop} onSetFolderRole={noop} onMoveToTrash={noop}/>
    else if(name==='spell')content=<M.SpellcheckContextMenu menu={{x:200,y:100,word:'word',suggestions:[]}} onReplace={noop} onAddToDictionary={noop}/>
    else content=<M.EditorContextMenu menu={{x:200,y:100,showFormatting:true,hasSelection:true,selectedText:'User selection'}} loreBook={{categories:[{...category,entries:[entry]}] as any}} onBold={noop} onItalic={noop} onUnderline={noop} onBulletList={noop} onOrderedList={noop} onBlockQuote={noop} onLinkLoreKeyword={noop} onCreateLoreEntry={noop} onCut={noop} onCopy={noop} onPastePlainText={noop} onSelectAll={noop}/>
    root.render(<div key={`${name}-${before}`}>{content}<OverlayHost/></div>)
  } }
}
