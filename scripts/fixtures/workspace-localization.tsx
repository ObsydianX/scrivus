import { createRoot } from 'react-dom/client'
import * as Binder from '../../src/components/BinderSidebar'
import * as OldBinder from '../../node_modules/.workspace-l10n-baseline/BinderSidebar'
import * as Inspector from '../../src/components/InspectorPanel'
import * as OldInspector from '../../node_modules/.workspace-l10n-baseline/InspectorPanel'
import * as Editor from '../../src/components/EditorChrome'
import * as OldEditor from '../../node_modules/.workspace-l10n-baseline/EditorChrome'
import * as Search from '../../src/components/SearchReplacePanels'
import * as OldSearch from '../../node_modules/.workspace-l10n-baseline/SearchReplacePanels'
import * as Revision from '../../src/components/RevisionView'
import * as OldRevision from '../../node_modules/.workspace-l10n-baseline/RevisionView'
import { DEFAULT_SCENE_METADATA } from '../../src/constants'
import { resolveWorkspaceLayout } from '../../src/workspaceLayout'
const calls:unknown[]=[]
const noop=()=>{}
const tabs=[{name:'User {draft}',content:'<p>Literal user content</p>'},{name:'Revision',content:'<p>Revision content</p>'}]
const node={id:3,type:'doc',label:'User {name} <scene>',title:'User scene',file:'fixture',metadata:DEFAULT_SCENE_METADATA}
const tree=[{id:1,type:'folder',label:'User manuscript',role:'chapter',open:true,children:[node]}]
export const workspaceLocalizationCases=['binder','binder-collapsed','inspector','inspector-notes','inspector-collapsed','tabs','toolbar','status','status-long','search','search-empty','replace','comments','comments-collapsed']
function Fixture({name,before}:{name:string;before:boolean}) {
 const B=before?OldBinder:Binder,I=before?OldInspector:Inspector,E=before?OldEditor:Editor,S=before?OldSearch:Search,R=before?OldRevision:Revision
 let view
 if(name.startsWith('binder'))view=<B.BinderSidebar {...{wordCountDisplay:'all',sceneWordCounts:{3:1200},binderOpen:name!=='binder-collapsed',panelLockActive:false,workspace:'editor',projectOpen:true,showFnR:false,canUseFindReplace:true,showSearch:false,tree,manuscripts:[{id:'main',name:'User manuscript',folderId:1}],activeManuscriptId:'main',activeId:3,bookmarkedSceneId:3,selectedIds:new Set(),renamingId:null,dragId:null,dropTarget:null,trashOpen:true,trashItems:[],trashExpanded:new Set(),dragIdRef:{current:null},dropTargetRef:{current:null},onBinderOpenChange:(open:boolean)=>calls.push(['binder',open]),onToggleFindReplace:()=>calls.push('replace'),onToggleSearch:()=>calls.push('search')} as any}/>
 else if(name.startsWith('inspector'))view=<I.InspectorPanel {...{loreBook:{categories:[]},sceneContent:'',onOpenLoreEntry:noop,open:name!=='inspector-collapsed',panelLockActive:false,project:{name:'User project'},activeSceneId:3,activeSceneMetadata:DEFAULT_SCENE_METADATA,quickNote:'User note {name}',checklist:[{id:1,label:'User checklist',checked:false}],renamingChecklistId:null,checklistDragId:null,checklistDropIndex:null,checklistDragIdRef:{current:null},onOpenChange:noop,onSceneMetadataChange:noop,onQuickNoteChange:noop,onToggleChecklistItem:noop,onRenameChecklistItem:noop,onDeleteChecklistItem:noop,onChecklistDrop:noop,onRenamingChecklistIdChange:noop,onChecklistDragIdChange:noop,onChecklistDropIndexChange:noop,onAddChecklistItem:noop} as any}/>
 else if(name==='tabs')view=<E.SceneTabBar tabs={tabs} activeIndex={0} canSelectPreviousScene canSelectNextScene renamingIndex={null} dragIndex={null} dropIndex={null} dragIndexRef={{current:null}} onSelectPreviousScene={noop} onSelectNextScene={noop} onDragIndexChange={noop} onDropIndexChange={noop} onRenamingIndexChange={noop} onContextMenuChange={noop} onSwitchTab={index=>calls.push(['tab',index])} onAddTab={()=>calls.push('add-tab')} onRenameTab={noop} onTabDrop={noop} focusMode={false} onFocusModeChange={noop}/>
 else if(name==='toolbar')view=<E.EditorToolbar editor={null}/>
 else if(name.startsWith('status'))view=<E.StatusBar {...{wordCount:1200,chapterWordCount:name==='status-long'?30000:3574,manuscriptWordCount:82795,readingWpm:250,zoom:1.25,zoomOpen:false,zoomPresets:[1,1.25,2],onZoomOpenChange:noop,onZoomChange:noop,sprint:null,sprintWords:0,onSprintStart:noop,onSprintStop:noop} as any}/>
 else if(name.startsWith('search'))view=<S.SearchPanel open query="User" loading={false} results={name==='search-empty'?[]:[{docId:3,title:'User {name} <scene>',excerpt:'Literal User content',source:'Manuscript',fileId:'fixture',tabIndex:0,tabName:'User draft',inTrash:false}]} inputRef={{current:null}} onQueryChange={noop} onClose={()=>calls.push('close')} onOpenResult={result=>calls.push(['result',result.docId])}/>
 else if(name==='replace')view=<S.FindReplacePanel open find="User" replace="Changed" scope="manuscript" status="" preview={{matches:[{title:'User scene',before:'Literal ',match:'User',after:' content'}]}} undoAvailable inputRef={{current:null}} onFindChange={noop} onReplaceChange={noop} onScopeChange={noop} onClose={noop} onReplaceOne={()=>calls.push('one')} onReplaceAll={()=>calls.push('all')} onUndoReplaceAll={noop}/>
 else view=<R.RevisionCommentsPane open={name!=='comments-collapsed'} onOpenChange={noop} activeId={3} comments={[]} activeCommentId={null} activeTabIndex={0} tabs={tabs} pendingComment={null} content="User content" draftText="" onActiveCommentChange={noop} onDraftTextChange={noop} onDismissPendingComment={noop} onCancelPendingComment={noop} onAddComment={noop} onResolveComment={noop} onUnresolveComment={noop} onDeleteCommentRequest={noop}/>
 return <div id="app" className="app-workspace" data-workspace="editor" style={resolveWorkspaceLayout(innerWidth,'editor',false,null).style}><div id="menubar"/>{view}</div>
}
export function mountWorkspaceLocalization(){document.getElementById('root')?.remove();const mount=document.createElement('div');document.body.append(mount);const root=createRoot(mount);return{calls,render:(name:string,before=false)=>{calls.length=0;root.render(<Fixture key={`${name}-${before}`} name={name} before={before}/>)}}}
