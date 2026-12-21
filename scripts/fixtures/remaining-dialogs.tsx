import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { DraftDiffModal } from '../../src/components/DraftDiffModal'
import { WordCloudModal } from '../../src/components/WordCloudModal'
import { LorePresenceModal } from '../../src/components/LorePresenceModal'
import { AtlasView } from '../../src/components/AtlasView'
import { OverlayHost } from '../../src/components/Overlay'
import atlas from '../../src/defaultProject/atlas.json'
import sampleMap from '../../src/defaultProject/images/sample_map4k.png'
const noop = () => {}
const userName = 'User {name} <entry>'
const calls: unknown[] = []
const wordData = { words:[{word:'example',count:1},{word:'second',count:2}], drafts:[{sceneId:3,sceneTitle:userName,tabIndex:0,tabName:'User draft',text:'example second second'}], occurrences:new Map([['example',[{draftIndex:0,start:0,length:7}]],['second',[{draftIndex:0,start:8,length:6},{draftIndex:0,start:15,length:6}]]]) }
const category = {id:'cat',name:userName,template:[],entries:[{id:'mentioned',name:userName,fields:{}},{id:'unmentioned',name:'Other entry',fields:{}}]}
function Fixture({name}:{name:string}) {
  const [hidden,setHidden] = useState(new Set(name==='word-hidden'?['example','second']:name==='word-restore'?['second']:[]))
  if(name.startsWith('draft'))return <DraftDiffModal sceneTitle={userName} tabs={[{name:'Original',content:'<p>First text</p>'},{name:'Revision',content:name==='draft-identical'?'<p>First text</p>':'<p>First text added</p>'}]} leftIndex={0} rightIndex={name==='draft-same'?0:1} onLeftIndexChange={index=>calls.push(['left',index])} onRightIndexChange={index=>calls.push(['right',index])} onClose={()=>calls.push('close')}/>
  if(name.startsWith('word'))return <WordCloudModal loadWords={()=>name==='word-loading'?new Promise(()=>{}):name==='word-failed'?Promise.reject(Error('Fixture failure')):Promise.resolve(name==='word-empty'?{words:[],drafts:[],occurrences:new Map()}:wordData)} hiddenWords={hidden} onHiddenWordChange={(word,hide)=>{calls.push(['hidden',word,hide]);setHidden(previous=>{const next=new Set(previous);if(hide)next.add(word);else next.delete(word);return next})}} onOpenOccurrence={(scene,tab)=>calls.push(['scene',scene,tab])} onClose={()=>calls.push('close')}/>
  if(name.startsWith('lore'))return <LorePresenceModal loreBook={{categories:name==='lore-empty'?[]:[category]}} outlineRows={name==='lore-no-scenes'?[]:[{id:3,type:'scene',chapter:'User chapter',title:'User scene',wordCount:3,depth:0,status:'draft'}]} backlinks={name==='lore-populated'?{mentioned:[{entryId:'mentioned',sceneId:3,sceneTitle:'User scene',tabName:'Draft',excerpt:'User text',matchCount:1}]}:{}} onOpenScene={scene=>calls.push(['scene',scene])} onClose={()=>calls.push('close')}/>
  const map=atlas.maps[0]
  const candidate={name:userName,path:'fixture.png',width:map.imageWidth+(name==='atlas-mismatch'?1:0),height:map.imageHeight,megapixels:8.4,overWarningThreshold:name==='atlas-large'}
  return <div id="app" className="app-workspace"><div id="editor-area"><AtlasView atlas={atlas} projectPath="fixture" loreBook={{categories:[]}} onChange={noop} onChooseImage={async()=>candidate} onImportMap={async()=>{calls.push('import');if(name==='atlas-busy')await new Promise(()=>{})}} onDeleteMap={async()=>{calls.push('delete')}} onReplaceMapImage={async()=>{calls.push('replace')}} onOpenLoreEntry={noop} onCreateLoreEntry={async()=>null}/></div></div>
}
export function mountRemainingDialogs() {
  document.getElementById('root')?.remove()
  ;(window as any).__TAURI_INTERNALS__={invoke:async()=>sampleMap,convertFileSrc:()=>sampleMap}
  const mount=document.createElement('div');document.body.append(mount)
  const root=createRoot(mount)
  return {calls,render:(name:string)=>{calls.length=0;root.render(<div key={name}><Fixture name={name}/><OverlayHost/></div>)}}
}
