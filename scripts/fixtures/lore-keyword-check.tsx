import React from 'react'
import { createRoot } from 'react-dom/client'
import { LoreEntryEditorModal } from '../../src/components/LoreEditorModals'
import { OverlayHost } from '../../src/components/Overlay'
export function mount() {
  const entry = {id:'keyword-demo',name:'Adam Carrington',prefix:'Sir',suffix:'the Bold',keywords:['Harbor captain'],disabledNameTerms:['Carrington'],fields:{}}
  const category = {id:'characters',name:'Characters',template:[],entries:[entry]}
  createRoot(document.getElementById('root')!).render(<><OverlayHost/><LoreEntryEditorModal entry={entry} category={category} projectPath={null} variables={{}} variableCategories={[]} onCancel={()=>{}} onSave={(_, value)=>{ (window as any).savedKeywordEntry=value }} onPickImage={async()=>null} onSaveCroppedImage={async()=>null} onDeleteImage={async()=>{}} /></>)
}
