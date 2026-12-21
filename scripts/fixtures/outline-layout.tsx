import { createRoot } from 'react-dom/client'
import { OutlineView } from '../../src/components/OutlineView'
import { OutlineView as Baseline } from '../../node_modules/.outline-baseline/OutlineView'
import type { OutlineRow } from '../../src/types'

const noop = () => {}
const rows: OutlineRow[] = [
  { id: 1, type: 'chapter', role: 'act', chapter: 'Act', title: 'Act', depth: 0, wordCount: 500, status: 'draft' },
  { id: 2, type: 'chapter', chapter: 'Chapter', title: 'Chapter', depth: 1, wordCount: 500, status: 'draft' },
  { id: 3, type: 'scene', chapter: 'Chapter', title: 'Scene', depth: 2, wordCount: 500, status: 'draft' },
]
export function mountOutlineLayout() {
  document.getElementById('root')?.remove()
  const mount = document.createElement('div')
  document.body.append(mount)
  const root = createRoot(mount)
  return { render: (before: boolean, columns: string[]) => {
    localStorage.setItem('scrivus-outline-columns', JSON.stringify(columns))
    const View = before ? Baseline : OutlineView
    root.render(<div id="app" className="app-workspace" data-workspace="outline"><div id="editor-area"><View key={`${before}-${columns.join()}`} rows={rows} manuscriptWordCount={500} readingWpm={250} collapsedFolderIds={new Set()} onCollapsedFolderIdsChange={noop} onOpenScene={noop} onOpenCommentsScene={noop} loadWordCloud={async () => { throw Error('Unused fixture action') }} hiddenCloudWords={new Set()} onHiddenCloudWordChange={noop} onSceneStatusChange={noop} /></div></div>)
  } }
}
