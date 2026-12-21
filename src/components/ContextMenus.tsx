import { t, richText } from '../localization'
import { PopupOverlay } from './Overlay'
import { useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react'
import type { LoreBook, Manuscript, TreeNode } from '../types'

type EditorContextMenuState = {
  x: number
  y: number
  showFormatting: boolean
  hasSelection: boolean
  selectedText: string
}

function getFolderRole(node: TreeNode) {
  return node.type === 'folder' ? node.role ?? 'chapter' : null
}

function FloatingContextMenu({
  x,
  y,
  className = '',
  children,
  onClick,
}: {
  x: number
  y: number
  className?: string
  children: ReactNode
  onClick?: (event: MouseEvent<HTMLDivElement>) => void
}) {
  const ref = useRef<HTMLDivElement | null>(null)
  const [style, setStyle] = useState<CSSProperties>({ top: y, left: x })

  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    const rect = element.getBoundingClientRect()
    const margin = 8
    const nextTop = rect.bottom > window.innerHeight - margin
      ? Math.max(margin, y - rect.height)
      : y
    const nextLeft = rect.right > window.innerWidth - margin
      ? Math.max(margin, x - rect.width)
      : x
    setStyle(current =>
      current.top === nextTop && current.left === nextLeft
        ? current
        : { top: nextTop, left: nextLeft }
    )
  }, [x, y])

  return (
    <PopupOverlay
      ref={ref}
      className={`ctx-menu${className ? ` ${className}` : ''}`}
      style={style}
      onClick={onClick}
    >
      {children}
    </PopupOverlay>
  )
}

export function TabContextMenu({
  menu,
  canDelete,
  canCompare,
  canOpenSplit,
  splitOpen,
  onRename,
  onDuplicate,
  onCompare,
  onDelete,
  onOpenSplit,
  onCloseSplit,
}: {
  menu: { x: number; y: number; index: number } | null
  canDelete: boolean
  canCompare: boolean
  canOpenSplit: boolean
  splitOpen: boolean
  onRename: (index: number) => void
  onDuplicate: (index: number) => void
  onCompare: (index: number) => void
  onDelete: (index: number) => void
  onOpenSplit: (index: number) => void
  onCloseSplit: () => void
}) {
  if (!menu) return null

  return (
    <PopupOverlay className="legacy-context-menu tab-context-menu" style={{ top: menu.y, left: menu.x }}
      onClick={e => e.stopPropagation()}
    >
      <button className="ctx-menu-item" onClick={() => onRename(menu.index)}>
        {richText("menus.rename", { part1: (<i className="ti ti-pencil" />) })}
      </button>
      <button className="ctx-menu-item" onClick={() => onDuplicate(menu.index)}>
        {richText("menus.duplicate.tab", { part1: (<i className="ti ti-copy" />) })}
      </button>
      {canCompare && (
        <button className="ctx-menu-item" onClick={() => onCompare(menu.index)}>
          {richText("menus.compare.drafts", { part1: (<i className="ti ti-file-diff" />) })}
        </button>
      )}
      {canOpenSplit && (
        <button className="ctx-menu-item" onClick={() => onOpenSplit(menu.index)}>
          {richText("menus.open.in.split.view", { part1: (<i className="ti ti-layout-bottombar" />) })}
        </button>
      )}
      {splitOpen && (
        <button className="ctx-menu-item" onClick={onCloseSplit}>
          {richText("menus.close.split.view", { part1: (<i className="ti ti-layout-bottombar-collapse" />) })}
        </button>
      )}
      <div className="legacy-context-menu-separator" />
      <button
        className="ctx-menu-item ctx-menu-item-danger"
        disabled={!canDelete}
        onClick={() => { if (canDelete) onDelete(menu.index) }}
      >
        {richText("menus.delete", { part1: (<i className="ti ti-trash" />) })}
      </button>
    </PopupOverlay>
  )
}

export function BinderContextMenu({
  menu,
  workspace,
  selectedCount,
  manuscripts,
  onRename,
  onDuplicate,
  onBulkRename,
  onAddScene,
  onAddFolder,
  onSetFolderRole,
  onMoveToTrash,
}: {
  menu: { x: number; y: number; node: TreeNode; depth: number } | null
  workspace: 'editor' | 'revision' | 'outline' | 'lorebook' | 'mindmap' | 'atlas'
  selectedCount: number
  manuscripts: Manuscript[]
  onRename: (nodeId: number) => void
  onDuplicate: (nodeId: number) => void
  onBulkRename: (nodeId: number) => void
  onAddScene: (node: TreeNode) => void
  onAddFolder: (node: TreeNode, depth: number) => void
  onSetFolderRole: (nodeId: number, role: 'act' | 'chapter') => void
  onMoveToTrash: (node: TreeNode) => void
}) {
  if (!menu) return null

  const isNotesRoot = menu.node.id === 2
  const isManuscriptRoot = manuscripts.some(manuscript => manuscript.folderId === menu.node.id)
  const canRename = !isNotesRoot
  const canDestructivelyAct = !isNotesRoot && !isManuscriptRoot
  const canAddFolder = menu.node.type === 'folder' || menu.depth >= 0
  const actionCount = Math.max(1, selectedCount)
  const folderRole = getFolderRole(menu.node)

  return (
    <PopupOverlay className="legacy-context-menu binder-context-menu" style={{ top: menu.y, left: menu.x }}
      onClick={e => e.stopPropagation()}
    >
      {canRename && (
        <button className="ctx-menu-item" onClick={() => onRename(menu.node.id)}>
          {richText("menus.rename", { part1: (<i className="ti ti-pencil" />) })}
        </button>
      )}

      {canDestructivelyAct && (
        <button className="ctx-menu-item" onClick={() => onDuplicate(menu.node.id)}>
          <i className="ti ti-copy" /> {t('menus.duplicateCount', { count: actionCount })}
        </button>
      )}

      {canDestructivelyAct && actionCount > 1 && (
        <button className="ctx-menu-item" onClick={() => onBulkRename(menu.node.id)}>
          {richText("menus.bulk.rename", { part1: (<i className="ti ti-list-numbers" />) })}
        </button>
      )}

      {workspace === 'editor' && (
        <>

          <button className="ctx-menu-item" onClick={() => onAddScene(menu.node)}>
            {richText("menus.add.scene", { part1: (<i className="ti ti-file-plus" />) })}
          </button>



          {canAddFolder && (
            <button className="ctx-menu-item" onClick={() => onAddFolder(menu.node, menu.depth)}>
              {richText("menus.add.folder", { part1: (<i className="ti ti-folder-plus" />) })}
            </button>
          )}

        </>
      )}

      {canDestructivelyAct && folderRole && (
        <>

          <div className="legacy-context-menu-separator" />

          <button
            className="ctx-menu-item"
            disabled={folderRole === 'chapter'}
            onClick={() => onSetFolderRole(menu.node.id, 'chapter')}
          >
            {richText("menus.set.as.chapter", { part1: (<i className="ti ti-book-2" />) })}
          </button>

          <button
            className="ctx-menu-item"
            disabled={folderRole === 'act'}
            onClick={() => onSetFolderRole(menu.node.id, 'act')}
          >
            {richText("menus.set.as.act", { part1: (<i className="ti ti-books" />) })}
          </button>

        </>
      )}

      {canDestructivelyAct && (
        <>

          <div className="legacy-context-menu-separator" />

          <button className="ctx-menu-item ctx-menu-item-danger" onClick={() => onMoveToTrash(menu.node)}>
            <i className="ti ti-trash" /> {t('menus.trashCount', { count: actionCount })}
          </button>

        </>
      )}
    </PopupOverlay>
  )
}

export function SpellcheckContextMenu({
  menu,
  onReplace,
  onAddToDictionary,
}: {
  menu: { x: number; y: number; word: string; suggestions: string[] } | null
  onReplace: (replacement: string) => void
  onAddToDictionary: (word: string) => void
}) {
  if (!menu) return null

  return (
    <FloatingContextMenu
      x={menu.x}
      y={menu.y}
      onClick={e => e.stopPropagation()}
    >
      {menu.suggestions.length > 0 ? (
        menu.suggestions.map(suggestion => (
          <button key={suggestion} className="ctx-menu-item" onClick={() => onReplace(suggestion)}>
            <i className="ti ti-check" aria-hidden="true" /> {suggestion}
          </button>
        ))
      ) : (
        <div className="ctx-menu-empty">{t("menus.no.suggestions")}</div>
      )}
      <div className="ctx-menu-sep" />
      <button className="ctx-menu-item" onClick={() => onAddToDictionary(menu.word)}>
        {richText("menus.add.to.project.dictionary", { part1: (<i className="ti ti-book" aria-hidden="true" />) })}
      </button>
    </FloatingContextMenu>
  )
}

export function EditorContextMenu({
  menu,
  loreBook,
  onBold,
  onItalic,
  onUnderline,
  onBulletList,
  onOrderedList,
  onBlockQuote,
  onLinkLoreKeyword,
  onCreateLoreEntry,
  onCut,
  onCopy,
  onPastePlainText,
  onSelectAll,
}: {
  menu: EditorContextMenuState | null
  loreBook: LoreBook
  onBold: () => void
  onItalic: () => void
  onUnderline: () => void
  onBulletList: () => void
  onOrderedList: () => void
  onBlockQuote: () => void
  onLinkLoreKeyword: (categoryId: string, entryId: string, keyword: string) => void
  onCreateLoreEntry: (categoryId: string, name: string) => void
  onCut: () => void
  onCopy: () => void
  onPastePlainText: () => void
  onSelectAll: () => void
}) {
  const [activeLoreMenu, setActiveLoreMenu] = useState<'link' | 'create' | null>(null)
  const [activeLoreCategory, setActiveLoreCategory] = useState<string | null>(null)

  if (!menu) return null

  const categoriesWithEntries = loreBook.categories
    .map(category => ({
      ...category,
      entries: [...category.entries].sort((a, b) => a.name.localeCompare(b.name)),
    }))
    .filter(category => category.entries.length > 0)
    .sort((a, b) => a.name.localeCompare(b.name))
  const sortedCategories = [...loreBook.categories].sort((a, b) => a.name.localeCompare(b.name))
  const canLinkLoreKeyword = Boolean(menu.selectedText && categoriesWithEntries.length > 0)
  const canCreateLoreEntry = Boolean(menu.selectedText && sortedCategories.length > 0)
  const clearLoreSubmenus = () => {
    setActiveLoreMenu(null)
    setActiveLoreCategory(null)
  }

  return (
    <FloatingContextMenu
      x={menu.x}
      y={menu.y}
      className="editor-ctx-menu"
      onClick={e => e.stopPropagation()}
    >
      {menu.showFormatting && (
        <>

          <div className="editor-ctx-formatbar" aria-label={t("menus.formatting")} onMouseEnter={clearLoreSubmenus}>
            <button type="button" title={t("menus.bold")} onClick={onBold}>
              <i className="ti ti-bold" aria-hidden="true" />
            </button>
            <button type="button" title={t("menus.italic")} onClick={onItalic}>
              <i className="ti ti-italic" aria-hidden="true" />
            </button>
            <button type="button" title={t("menus.underline")} onClick={onUnderline}>
              <i className="ti ti-underline" aria-hidden="true" />
            </button>
            <button type="button" title={t("menus.bulleted.list")} onClick={onBulletList}>
              <i className="ti ti-list" aria-hidden="true" />
            </button>
            <button type="button" title={t("menus.numbered.list")} onClick={onOrderedList}>
              <i className="ti ti-list-numbers" aria-hidden="true" />
            </button>
            <button type="button" title={t("menus.block.quote")} onClick={onBlockQuote}>
              <i className="ti ti-blockquote" aria-hidden="true" />
            </button>
          </div>

          <div className="ctx-menu-sep" />

        </>
      )}
      {menu.hasSelection && (
        <>

          <div
            className="ctx-submenu-wrap"
            onMouseEnter={() => {
              if (!canLinkLoreKeyword) return clearLoreSubmenus()
              setActiveLoreMenu('link')
              setActiveLoreCategory(null)
            }}
          >
            <button className="ctx-menu-item" disabled={!canLinkLoreKeyword}>
              {richText("menus.link.to.lore.book.entry", { part1: (<i className="ti ti-link-plus" aria-hidden="true" />), part2: (<i className="ti ti-chevron-right ctx-menu-chevron" aria-hidden="true" />) })}
            </button>
            {canLinkLoreKeyword && activeLoreMenu === 'link' && (
              <div className="ctx-submenu ctx-submenu-level-1 open">
                {categoriesWithEntries.map(category => (
                  <div
                    key={category.id}
                    className="ctx-submenu-wrap"
                    onMouseEnter={() => setActiveLoreCategory(`link:${category.id}`)}
                  >
                    <button className="ctx-menu-item">
                      <i className="ti ti-folder" aria-hidden="true" /> {category.name}
                      <i className="ti ti-chevron-right ctx-menu-chevron" aria-hidden="true" />
                    </button>
                    {activeLoreCategory === `link:${category.id}` && (
                      <div className="ctx-submenu ctx-submenu-level-2 open">
                        {category.entries.map(entry => (
                          <button
                            key={entry.id}
                            className="ctx-menu-item"
                            onClick={() => onLinkLoreKeyword(category.id, entry.id, menu.selectedText)}
                          >
                            <i className="ti ti-book" aria-hidden="true" />
                            {entry.name || t("menus.unnamed.entry")}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div
            className="ctx-submenu-wrap"
            onMouseEnter={() => {
              if (!canCreateLoreEntry) return clearLoreSubmenus()
              setActiveLoreMenu('create')
              setActiveLoreCategory(null)
            }}
          >
            <button className="ctx-menu-item" disabled={!canCreateLoreEntry}>
              {richText("menus.create.lore.book.entry", { part1: (<i className="ti ti-book-upload" aria-hidden="true" />), part2: (<i className="ti ti-chevron-right ctx-menu-chevron" aria-hidden="true" />) })}
            </button>
            {canCreateLoreEntry && activeLoreMenu === 'create' && (
              <div className="ctx-submenu ctx-submenu-level-1 open">
                {sortedCategories.map(category => (
                  <div
                    key={category.id}
                    className="ctx-submenu-wrap"
                    onMouseEnter={() => setActiveLoreCategory(`create:${category.id}`)}
                  >
                    <button className="ctx-menu-item">
                      <i className="ti ti-folder" aria-hidden="true" /> {category.name}
                      <i className="ti ti-chevron-right ctx-menu-chevron" aria-hidden="true" />
                    </button>
                    {activeLoreCategory === `create:${category.id}` && (
                      <div className="ctx-submenu ctx-submenu-level-2 open">
                        <button
                          className="ctx-menu-item"
                          onClick={() => onCreateLoreEntry(category.id, menu.selectedText)}
                        >
                          {richText("menus.new.entry", { part1: (<i className="ti ti-plus" aria-hidden="true" />) })}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="ctx-menu-sep" />

        </>
      )}
      <button className="ctx-menu-item" disabled={!menu.hasSelection} onMouseEnter={clearLoreSubmenus} onClick={() => { if (menu.hasSelection) onCut() }}>
        {richText("menus.cut", { part1: (<i className="ti ti-cut" aria-hidden="true" />) })}
      </button>
      <button className="ctx-menu-item" disabled={!menu.hasSelection} onMouseEnter={clearLoreSubmenus} onClick={() => { if (menu.hasSelection) onCopy() }}>
        {richText("menus.copy", { part1: (<i className="ti ti-copy" aria-hidden="true" />) })}
      </button>
      <button className="ctx-menu-item" onMouseEnter={clearLoreSubmenus} onClick={onPastePlainText}>
        {richText("menus.paste", { part1: (<i className="ti ti-clipboard" aria-hidden="true" />) })}
      </button>
      <div className="ctx-menu-sep" />
      <button className="ctx-menu-item" onMouseEnter={clearLoreSubmenus} onClick={onSelectAll}>
        {richText("menus.select.all", { part1: (<i className="ti ti-select-all" aria-hidden="true" />) })}
      </button>
    </FloatingContextMenu>
  )
}
