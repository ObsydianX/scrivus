import { createRoot } from 'react-dom/client'
import * as Current from '../../src/components/ConfirmModals'
import * as Baseline from '../../node_modules/.dialog-style-baseline/ConfirmModals'
import { CompileModal as CurrentCompile } from '../../src/components/CompileModal'
import { CompileModal as BaselineCompile } from '../../node_modules/.dialog-style-baseline/CompileModal'
import { OverlayHost } from '../../src/components/Overlay'
import { DEFAULT_STYLES } from '../../src/constants'

const noop = () => {}
const chapter = {
  folderId: 1, label: 'Chapter One', role: 'chapter', depth: 2, included: true,
  scenes: [
    { docId: 2, fileId: 'one', label: 'An arrival with a longer scene title', tabs: ['First Draft', 'Revision'], selectedTab: 'last', included: true },
    { docId: 3, fileId: 'two', label: 'An excluded scene', tabs: ['First Draft'], selectedTab: 'last', included: false },
  ],
}

export const dialogCases = [
  'delete', 'trash', 'empty-trash', 'delete-tab', 'delete-category', 'delete-entry', 'recovery', 'restore',
  'info', 'warning', 'error', 'wide-message', 'action-message',
  'compile-standard', 'compile-proof', 'compile-shunn', 'compile-epub', 'compile-busy', 'compile-loading',
] as const

function Showcase({ name, baseline }: { name: string; baseline: boolean }) {
  const C = baseline ? Baseline : Current
  const Compile = baseline ? BaselineCompile : CurrentCompile
  const node = { id: 1, type: 'doc', label: 'Example scene', title: 'Example scene', file: 'example' }
  const category = { id: 'characters', name: 'Characters', icon: 'ti-user', template: [], entries: [] }
  const entry = { id: 'entry', name: 'Example character', fields: {} }
  const common = { onCancel: noop, onConfirm: noop }
  let dialog
  switch (name) {
    case 'delete': dialog = <C.ConfirmDeleteModal target={{ sidecarId: 'example', node }} {...common} />; break
    case 'trash': dialog = <C.ConfirmBinDeleteModal target={{ id: 1, label: node.label }} {...common} />; break
    case 'empty-trash': dialog = <C.ConfirmEmptyTrashModal open trashItems={[{ sidecarId: 'example', label: node.label, node, originalFolderId: 1 }]} {...common} />; break
    case 'delete-tab': dialog = <C.ConfirmDeleteTabModal tabName="First Draft" {...common} />; break
    case 'delete-category': dialog = <C.ConfirmDeleteLoreCategoryModal category={category} {...common} />; break
    case 'delete-entry': dialog = <C.ConfirmDeleteLoreEntryModal categoryId={category.id} entry={entry} {...common} />; break
    case 'recovery': dialog = <C.ProjectRecoveryModal target={{ name: 'Example project', path: '', details: 'A sample recovery message for style verification.' }} onRestoreLatest={noop} onOpenBackupFolder={noop} onDismiss={noop} />; break
    case 'restore': dialog = <C.RestoreBackupModal open backups={[]} selectedBackupName={null} onSelectBackup={noop} onCancel={noop} onRestore={noop} />; break
    default:
      if (!name.startsWith('compile-')) {
        const kind = ['info', 'warning', 'error'].includes(name) ? name : 'info'
        dialog = <C.AppMessageModal message={{ title: 'Style verification', body: 'Long paths and messages should wrap without changing the dialog layout.', kind, wide: name === 'wide-message', action: name === 'action-message' ? { label: 'Retry', onClick: noop } : undefined }} onClose={noop} />
      } else {
        dialog = <Compile loading={name === 'compile-loading'} busy={name === 'compile-busy'} chapters={[chapter]} format={name === 'compile-epub' ? 'epub' : 'docx'}
          frontMatter includeActHeadings includeSceneTitles collapsed={{}} style={name === 'compile-proof' ? 'Proof Copy' : name === 'compile-shunn' ? 'Manuscript (Shunn)' : 'Standard Manuscript'} projectStyles={DEFAULT_STYLES}
          onClose={noop} onFormatChange={noop} onStyleChange={noop} onFrontMatterChange={noop} onIncludeActHeadingsChange={noop} onIncludeSceneTitlesChange={noop}
          onSelectionChange={noop} onIncludeChange={noop} onCollapsedChange={noop} onOpenStyles={noop} onExport={noop} onCreateReviewPackage={noop} />
      }
  }
  return <div id="app" className="app-workspace">{dialog}<OverlayHost /></div>
}

export function mountDialogCheck() {
  document.getElementById('root')?.remove()
  const mount = document.createElement('div')
  document.body.append(mount)
  const root = createRoot(mount)
  return { render: (name: string, baseline: boolean) => root.render(<Showcase name={name} baseline={baseline} />), dispose: () => { root.unmount(); mount.remove() } }
}
