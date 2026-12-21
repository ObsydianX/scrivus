import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { LoreBookView } from '../../src/components/LoreBookView'
import book from '../../src/defaultProject/lorebook.json'
import type { LoreBook } from '../../src/types'

const noop = () => {}
const loreBook = structuredClone(book) as LoreBook
const category = loreBook.categories.find(category => category.entries.length)!
category.entries[0].pinned = true
category.entries[0].name = 'A deliberately very long pinned entry name that must stay on a single line without widening the category panel'
function Fixture() {
  const [categoryId, setCategory] = useState<string | null>(category.id)
  const [entryId, setEntry] = useState<string | null>(category.entries[0].id)
  return <div id="app" className="app-workspace" data-workspace="lorebook"><div id="editor-area">
    <LoreBookView loreBook={loreBook} loreView="entry" activeCategoryId={categoryId} expandedEntryId={entryId} projectPath={null} backlinks={{}} variables={{}}
      onLoreViewChange={noop} onActiveCategoryChange={setCategory} onExpandedEntryChange={setEntry}
      onNewCategory={noop} onEditCategory={noop} onUpdateCategory={noop} onDeleteCategoryRequest={noop}
      onNewEntry={noop} onEditEntry={noop} onExportEntry={noop} onDeleteEntryRequest={noop} onToggleEntryPinned={noop} onOpenScene={noop} onOpenPresence={noop} />
  </div></div>
}
export function mountLorePanels() {
  document.getElementById('root')?.remove()
  const mount = document.createElement('div')
  document.body.append(mount)
  createRoot(mount).render(<Fixture />)
}
