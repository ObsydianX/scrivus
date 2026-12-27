import { t, richText, formatDateTime } from '../localization'
import { backupReasonLabel } from '../displayLabels'
import { ModalOverlay } from './Overlay'
import { collectDocs } from '../tree'
import type { ProjectBackup } from '../backups'
import type { LoreCategory, LoreEntry, TreeNode } from '../types'
import { formatLoreEntryName } from '../loreEntryNames'
import { MarkdownContent } from './MarkdownContent'


export type AppMessage = {
  title: string
  body: string
  kind: 'info' | 'warning' | 'error'
  wide?: boolean
  details?: string
  links?: { label: string; url: string }[]
  action?: { label: string; onClick: () => void; primary?: boolean }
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
        <p className="modal-title">{t("dialogs.confirm.permanently.delete")}</p>
        <p className="modal-danger-text">
          {richText("dialogs.confirm.will.be.permanently.deleted.and.cannot.be.recovered", { part1: (<strong className="dialog-emphasis-danger">{target.node.label}</strong>) })}
        </p>
        <div className="modal-footer">
          <button className="welcome-btn" onClick={onCancel}>{t("dialogs.confirm.cancel")}</button>
          <button className="welcome-btn modal-btn-danger" onClick={() => onConfirm(target.sidecarId, target.node)}>
            {t("dialogs.confirm.delete.permanently")}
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
        <p className="modal-title">{t("dialogs.confirm.move.to.trash")}</p>
        <p className="modal-danger-text">
          {richText("dialogs.confirm.will.be.moved.to.the.trash", { part1: (<strong className="dialog-emphasis">{target.label}</strong>) })}
        </p>
        <div className="modal-footer">
          <button className="welcome-btn" onClick={onCancel}>{t("dialogs.confirm.cancel")}</button>
          <button className="welcome-btn" onClick={() => onConfirm(target.id)}>
            {t("dialogs.confirm.move.to.trash.2")}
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
        <p className="modal-title">{t("dialogs.confirm.empty.trash")}</p>
        <p className="modal-danger-text">
          {richText("dialogs.confirm.all.in.the.trash.will.be.permanently.deleted.and", { part1: (<strong className="dialog-emphasis-danger">{richText('dialogs.confirm.itemCount', { count: total })}</strong>) })}
        </p>
        <div className="modal-footer">
          <button className="welcome-btn" onClick={onCancel}>{t("dialogs.confirm.cancel")}</button>
          <button className="welcome-btn modal-btn-danger" onClick={onConfirm}>
            {t("dialogs.confirm.empty.trash.2")}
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
        {message.links && <div className="about-external-links">{message.links.map(link => <a key={link.url} href={link.url}>{link.label}</a>)}</div>}
        {message.details && <details key={message.body + message.details} className="message-details"><summary>Show details</summary><pre>{message.details}</pre></details>}
        <div className="modal-footer">
          {message.action && (
            <button className={`welcome-btn${message.action.primary ? ' modal-btn-primary' : ''}`} onClick={() => { message.action?.onClick(); onClose() }}>
              {message.action.label}
            </button>
          )}
          <button className="welcome-btn" onClick={onClose}>{message.action ? t("dialogs.confirm.cancel") : t("dialogs.confirm.ok")}</button>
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
          <p className="modal-title">{t("dialogs.confirm.project.could.not.open")}</p>
        </div>
        <p className="modal-danger-text">
          {richText("dialogs.confirm.scrivus.could.not.open.you.can.try.restoring.the", { part1: (<strong className="dialog-emphasis">{target.name}</strong>) })}
        </p>
        <pre className="modal-error-details">{target.details}</pre>
        <div className="modal-footer">
          <button className="welcome-btn" onClick={onDismiss}>{t("dialogs.confirm.dismiss")}</button>
          <button className="welcome-btn" onClick={onOpenBackupFolder}>{t("dialogs.confirm.open.backup.folder")}</button>
          <button className="welcome-btn" onClick={onRestoreLatest}>{t("dialogs.confirm.restore.latest.backup")}</button>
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
  onOpenWebsite,
}: {
  open: boolean
  version: string
  changelog: string
  projectFormatCompatibility: string
  privacyNote: string
  thirdPartyLicenses: string
  onClose: () => void
  onOpenGithub: () => void
  onOpenWebsite?: () => void
}) {
  if (!open) return null
  return (
    <>
    <ModalOverlay layer="confirmation" className="modal-overlay">
      <div className="modal-box about-modal">
        <div className="modal-message-header">
          <img src="/scrivus.svg" width="32" height="32" alt="" />
          <p className="modal-title">{t("dialogs.confirm.about.scrivus")}</p>
        </div>
        <div className="about-content">
          <p>{richText("dialogs.confirm.scrivus", { part1: (version) })}</p>
          <p>{t("dialogs.confirm.made.by.obsydianx")}</p>
          <p className="about-muted">{t("dialogs.confirm.application.license.mit")}</p>
          <div className="about-external-links">
            <button className="about-link" onClick={onOpenGithub}>{t("dialogs.confirm.github.page")}</button>
            {onOpenWebsite && <button className="about-link" onClick={onOpenWebsite}>scrivus.dev</button>}
          </div>
          <details className="about-licenses">
            <summary>{t("dialogs.confirm.release.notes")}</summary>
            <MarkdownContent text={changelog} />
          </details>
          <details className="about-licenses">
            <summary>{t("dialogs.confirm.project.compatibility")}</summary>
            <MarkdownContent text={projectFormatCompatibility} />
          </details>
          <details className="about-licenses">
            <summary>{t("dialogs.confirm.privacy")}</summary>
            <MarkdownContent text={privacyNote} />
          </details>
          <details className="about-licenses">
            <summary>{t("dialogs.confirm.third.party.licenses")}</summary>
            <pre>{thirdPartyLicenses}</pre>
          </details>
        </div>
        <div className="modal-footer">
          <button className="welcome-btn" onClick={onClose}>{t("dialogs.confirm.close")}</button>
        </div>
      </div>
    </ModalOverlay>
    </>
  )
}

function formatBackupDate(value: string) {
  const normalized = value.replace(
    /^(\d{4}-\d{2}-\d{2}T\d{2})-(\d{2})-(\d{2})-(\d{3})Z$/,
    '$1:$2:$3.$4Z',
  )
  const date = new Date(normalized)
  return Number.isNaN(date.getTime()) ? value : formatDateTime(date)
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
        <p className="modal-title">{t("dialogs.confirm.restore.backup")}</p>
        <p className="modal-danger-text">
          {t("dialogs.confirm.choose.a.backup.to.restore.scrivus.will.create.a")}
        </p>
        <div className="backup-list">
          {backups.length === 0 ? (
            <div className="backup-empty">{t("dialogs.confirm.no.backups.found.for.this.project")}</div>
          ) : backups.map(backup => (
            <button
              key={backup.name}
              className={`backup-row${selectedBackupName === backup.name ? ' selected' : ''}`}
              onClick={() => onSelectBackup(backup.name)}
            >
              <span className="backup-date">{formatBackupDate(backup.createdAt)}</span>
              <span className={`backup-reason backup-reason-${backup.reason}`}>{backupReasonLabel(backup.reason)}</span>
            </button>
          ))}
        </div>
        <div className="modal-footer">
          <button className="welcome-btn" onClick={onCancel}>{t("dialogs.confirm.cancel")}</button>
          <button
            className="welcome-btn"
            disabled={!selected}
            onClick={onRestore}
          >
            {t("dialogs.confirm.restore")}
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
        <p className="modal-title">{t("dialogs.confirm.delete.tab")}</p>
        <p className="modal-danger-text">
          {richText("dialogs.confirm.will.be.removed.its.content.will.be.preserved.in", { part1: (<strong className="dialog-emphasis-danger">{tabName}</strong>) })}
        </p>
        <div className="modal-footer">
          <button className="welcome-btn" onClick={onCancel}>{t("dialogs.confirm.cancel")}</button>
          <button className="welcome-btn modal-btn-danger" onClick={onConfirm}>
            {t("dialogs.confirm.delete")}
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
        <p className="modal-title">{t("dialogs.confirm.delete.category")}</p>
        <p className="modal-danger-text">
          {richText("dialogs.confirm.and.all.its.entries.will.be.permanently.deleted", { part1: (<strong className="dialog-emphasis-danger">{category.name}</strong>) })}
        </p>
        <div className="modal-footer">
          <button className="welcome-btn" onClick={onCancel}>{t("dialogs.confirm.cancel")}</button>
          <button className="welcome-btn modal-btn-danger" onClick={() => onConfirm(category.id)}>
            {t("dialogs.confirm.delete")}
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
        <p className="modal-title">{t("dialogs.confirm.delete.entry")}</p>
        <p className="modal-danger-text">
          {richText("dialogs.confirm.will.be.permanently.deleted", { part1: (<strong className="dialog-emphasis-danger">{formatLoreEntryName(entry)}</strong>) })}
        </p>
        <div className="modal-footer">
          <button className="welcome-btn" onClick={onCancel}>{t("dialogs.confirm.cancel")}</button>
          <button className="welcome-btn modal-btn-danger" onClick={() => categoryId && onConfirm(categoryId, entry.id)}>
            {t("dialogs.confirm.delete")}
          </button>
        </div>
      </div>
    </ModalOverlay>
  )
}
