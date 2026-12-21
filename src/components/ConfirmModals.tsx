import { ModalOverlay } from './Overlay'
import { collectDocs } from '../tree'
import type { ProjectBackup } from '../backups'
import type { LoreCategory, LoreEntry, TreeNode } from '../types'
import { formatLoreEntryName } from '../loreEntryNames'

export type AppMessage = {
  title: string
  body: string
  kind: 'info' | 'warning' | 'error'
  wide?: boolean
  action?: { label: string; onClick: () => void }
}

type ConfirmDeleteTarget = {
  sidecarId: string
  node: TreeNode
}

type ConfirmBinDeleteTarget = {
  id: number
  label: string
}

type TrashItem = {
  sidecarId: string
  label: string
  node: TreeNode
  originalFolderId: number
}

export function ConfirmDeleteModal({
  target,
  onCancel,
  onConfirm,
}: {
  target: ConfirmDeleteTarget | null
  onCancel: () => void
  onConfirm: (sidecarId: string, node: TreeNode) => void
}) {
  if (!target) return null
  return (
    <ModalOverlay className="modal-overlay">
      <div className="modal-box modal-danger dialog-size-compact">
        <p className="modal-title">Permanently delete?</p>
        <p className="modal-danger-text">
          <strong className="dialog-emphasis-danger">{target.node.label}</strong> will be permanently deleted and cannot be recovered.
        </p>
        <div className="modal-footer">
          <button className="welcome-btn" onClick={onCancel}>Cancel</button>
          <button className="welcome-btn modal-btn-danger" onClick={() => onConfirm(target.sidecarId, target.node)}>
            Delete permanently
          </button>
        </div>
      </div>
    </ModalOverlay>
  )
}

export function ConfirmBinDeleteModal({
  target,
  onCancel,
  onConfirm,
}: {
  target: ConfirmBinDeleteTarget | null
  onCancel: () => void
  onConfirm: (id: number) => void
}) {
  if (!target) return null
  return (
    <ModalOverlay className="modal-overlay">
      <div className="modal-box dialog-size-compact">
        <p className="modal-title">Move to trash?</p>
        <p className="modal-danger-text">
          <strong className="dialog-emphasis">{target.label}</strong> will be moved to the trash.
        </p>
        <div className="modal-footer">
          <button className="welcome-btn" onClick={onCancel}>Cancel</button>
          <button className="welcome-btn" onClick={() => onConfirm(target.id)}>
            Move to trash
          </button>
        </div>
      </div>
    </ModalOverlay>
  )
}

export function ConfirmEmptyTrashModal({
  open,
  trashItems,
  onCancel,
  onConfirm,
}: {
  open: boolean
  trashItems: TrashItem[]
  onCancel: () => void
  onConfirm: () => void
}) {
  if (!open) return null
  const total = trashItems.reduce((acc, item) => {
    if (item.node.type === 'folder') return acc + 1 + collectDocs(item.node).length
    return acc + 1
  }, 0)
  return (
    <ModalOverlay className="modal-overlay">
      <div className="modal-box modal-danger dialog-size-compact">
        <p className="modal-title">Empty Trash?</p>
        <p className="modal-danger-text">
          All <strong className="dialog-emphasis-danger">{total} {total === 1 ? 'item' : 'items'}</strong> in the trash will be permanently deleted and cannot be recovered.
        </p>
        <div className="modal-footer">
          <button className="welcome-btn" onClick={onCancel}>Cancel</button>
          <button className="welcome-btn modal-btn-danger" onClick={onConfirm}>
            Empty Trash
          </button>
        </div>
      </div>
    </ModalOverlay>
  )
}

export function AppMessageModal({
  message,
  onClose,
  aboveCompile = false,
}: {
  message: AppMessage | null
  onClose: () => void
  aboveCompile?: boolean
}) {
  if (!message) return null
  const icons = { info: 'ti-info-circle', warning: 'ti-alert-triangle', error: 'ti-circle-x' }
  return (
    <ModalOverlay className={aboveCompile ? 'modal-overlay modal-overlay-top' : 'modal-overlay'} layer={aboveCompile ? 'top-dialog' : 'confirmation'}>
      <div className={`modal-box app-message app-message-${message.kind} ${message.wide ? 'dialog-size-wide' : 'dialog-size-compact'}`}>
        <div className="modal-message-header">
          <i className={`ti ${icons[message.kind]} app-message-icon`} aria-hidden="true" />
          <p className="modal-title">{message.title}</p>
        </div>
        <p className="modal-danger-text app-message-body">{message.body}</p>
        <div className="modal-footer">
          {message.action && (
            <button className="welcome-btn" onClick={() => { message.action?.onClick(); onClose() }}>
              {message.action.label}
            </button>
          )}
          <button className="welcome-btn" onClick={onClose}>{message.action ? 'Cancel' : 'OK'}</button>
        </div>
      </div>
    </ModalOverlay>
  )
}

export function ProjectRecoveryModal({
  target,
  onRestoreLatest,
  onOpenBackupFolder,
  onDismiss,
}: {
  target: { name: string; path: string; details: string } | null
  onRestoreLatest: () => void
  onOpenBackupFolder: () => void
  onDismiss: () => void
}) {
  if (!target) return null
  return (
    <ModalOverlay layer="recovery" className="modal-overlay">
      <div className="modal-box dialog-size-medium">
        <div className="modal-message-header">
          <i className="ti ti-alert-triangle dialog-warning-icon"  aria-hidden="true" />
          <p className="modal-title">Project Could Not Open</p>
        </div>
        <p className="modal-danger-text">
          Scrivus could not open <strong className="dialog-emphasis">{target.name}</strong>. You can try restoring the latest backup or inspect the backup folder.
        </p>
        <pre className="modal-error-details">{target.details}</pre>
        <div className="modal-footer">
          <button className="welcome-btn" onClick={onDismiss}>Dismiss</button>
          <button className="welcome-btn" onClick={onOpenBackupFolder}>Open Backup Folder</button>
          <button className="welcome-btn" onClick={onRestoreLatest}>Restore Latest Backup</button>
        </div>
      </div>
    </ModalOverlay>
  )
}

export function AboutModal({
  open,
  version,
  changelog,
  projectFormatCompatibility,
  privacyNote,
  thirdPartyLicenses,
  onClose,
  onOpenGithub,
}: {
  open: boolean
  version: string
  changelog: string
  projectFormatCompatibility: string
  privacyNote: string
  thirdPartyLicenses: string
  onClose: () => void
  onOpenGithub: () => void
}) {
  if (!open) return null
  return (
    <ModalOverlay layer="confirmation" className="modal-overlay">
      <div className="modal-box about-modal">
        <div className="modal-message-header">
          <img src="/scrivus.svg" width="32" height="32" alt="" />
          <p className="modal-title">About Scrivus</p>
        </div>
        <div className="about-content">
          <p>Scrivus {version}</p>
          <p>Made by ObsydianX.</p>
          <p className="about-muted">Application license: MIT.</p>
          <button className="about-link" onClick={onOpenGithub}>GitHub page</button>
          <details className="about-licenses">
            <summary>Release notes</summary>
            <pre>{changelog}</pre>
          </details>
          <details className="about-licenses">
            <summary>Project compatibility</summary>
            <pre>{projectFormatCompatibility}</pre>
          </details>
          <details className="about-licenses">
            <summary>Privacy</summary>
            <pre>{privacyNote}</pre>
          </details>
          <details className="about-licenses">
            <summary>Third-party licenses</summary>
            <pre>{thirdPartyLicenses}</pre>
          </details>
        </div>
        <div className="modal-footer">
          <button className="welcome-btn" onClick={onClose}>Close</button>
        </div>
      </div>
    </ModalOverlay>
  )
}

function formatBackupDate(value: string) {
  const normalized = value.replace(
    /^(\d{4}-\d{2}-\d{2}T\d{2})-(\d{2})-(\d{2})-(\d{3})Z$/,
    '$1:$2:$3.$4Z',
  )
  const date = new Date(normalized)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString()
}

export function RestoreBackupModal({
  open,
  backups,
  selectedBackupName,
  onSelectBackup,
  onCancel,
  onRestore,
}: {
  open: boolean
  backups: ProjectBackup[]
  selectedBackupName: string | null
  onSelectBackup: (name: string) => void
  onCancel: () => void
  onRestore: () => void
}) {
  if (!open) return null
  const selected = backups.find(backup => backup.name === selectedBackupName)
  return (
    <ModalOverlay layer="confirmation" className="modal-overlay">
      <div className="modal-box dialog-size-wide">
        <p className="modal-title">Restore Backup</p>
        <p className="modal-danger-text">
          Choose a backup to restore. Scrivus will create a pre-restore backup first.
        </p>
        <div className="backup-list">
          {backups.length === 0 ? (
            <div className="backup-empty">No backups found for this project.</div>
          ) : backups.map(backup => (
            <button
              key={backup.name}
              className={`backup-row${selectedBackupName === backup.name ? ' selected' : ''}`}
              onClick={() => onSelectBackup(backup.name)}
            >
              <span className="backup-date">{formatBackupDate(backup.createdAt)}</span>
              <span className={`backup-reason backup-reason-${backup.reason}`}>{backup.reason}</span>
            </button>
          ))}
        </div>
        <div className="modal-footer">
          <button className="welcome-btn" onClick={onCancel}>Cancel</button>
          <button
            className="welcome-btn"
            disabled={!selected}
            onClick={onRestore}
          >
            Restore
          </button>
        </div>
      </div>
    </ModalOverlay>
  )
}

export function ConfirmDeleteTabModal({
  tabName,
  onCancel,
  onConfirm,
}: {
  tabName?: string
  onCancel: () => void
  onConfirm: () => void
}) {
  return (
    <ModalOverlay className="modal-overlay">
      <div className="modal-box modal-danger dialog-size-compact">
        <p className="modal-title">Delete tab?</p>
        <p className="modal-danger-text">
          <strong className="dialog-emphasis-danger">{tabName}</strong> will be removed. Its content will be preserved in the scene file and can be manually recovered if needed.
        </p>
        <div className="modal-footer">
          <button className="welcome-btn" onClick={onCancel}>Cancel</button>
          <button className="welcome-btn modal-btn-danger" onClick={onConfirm}>
            Delete
          </button>
        </div>
      </div>
    </ModalOverlay>
  )
}

export function ConfirmDeleteLoreCategoryModal({
  category,
  onCancel,
  onConfirm,
}: {
  category: LoreCategory | null
  onCancel: () => void
  onConfirm: (categoryId: string) => void
}) {
  if (!category) return null
  return (
    <ModalOverlay layer="confirmation" className="modal-overlay">
      <div className="modal-box modal-danger dialog-size-compact">
        <p className="modal-title">Delete category?</p>
        <p className="modal-danger-text">
          <strong className="dialog-emphasis-danger">{category.name}</strong> and all its entries will be permanently deleted.
        </p>
        <div className="modal-footer">
          <button className="welcome-btn" onClick={onCancel}>Cancel</button>
          <button className="welcome-btn modal-btn-danger" onClick={() => onConfirm(category.id)}>
            Delete
          </button>
        </div>
      </div>
    </ModalOverlay>
  )
}

export function ConfirmDeleteLoreEntryModal({
  entry,
  categoryId,
  onCancel,
  onConfirm,
}: {
  entry: LoreEntry | null
  categoryId: string | null
  onCancel: () => void
  onConfirm: (categoryId: string, entryId: string) => void
}) {
  if (!entry) return null
  return (
    <ModalOverlay layer="confirmation" className="modal-overlay">
      <div className="modal-box modal-danger dialog-size-compact">
        <p className="modal-title">Delete entry?</p>
        <p className="modal-danger-text">
          <strong className="dialog-emphasis-danger">{formatLoreEntryName(entry)}</strong> will be permanently deleted.
        </p>
        <div className="modal-footer">
          <button className="welcome-btn" onClick={onCancel}>Cancel</button>
          <button className="welcome-btn modal-btn-danger" onClick={() => categoryId && onConfirm(categoryId, entry.id)}>
            Delete
          </button>
        </div>
      </div>
    </ModalOverlay>
  )
}
