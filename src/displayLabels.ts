import { t, type MessageKey } from './localization'
import type { BackupReason } from './backups'
import type { LoreFieldType } from './types'

const fieldLabels: Record<LoreFieldType, MessageKey> = {
  field: 'labels.fields.field', textarea: 'labels.fields.textarea', list: 'labels.fields.list',
  selection: 'labels.fields.selection', 'multi-selection': 'labels.fields.multiSelection',
  derived: 'labels.fields.derived', 'child-of': 'labels.fields.childOf', image: 'labels.fields.image',
  header: 'labels.fields.header', divider: 'labels.fields.divider',
}
const backupLabels: Record<BackupReason, MessageKey> = {
  open: 'labels.backups.open', auto: 'labels.backups.auto', manual: 'labels.backups.manual',
  'pre-restore': 'labels.backups.preRestore', compile: 'labels.backups.compile', close: 'labels.backups.close',
}

export function loreFieldTypeLabel(type: LoreFieldType): string {
  return fieldLabels[type] ? t(fieldLabels[type]) : type
}
export function backupReasonLabel(reason: BackupReason): string {
  return backupLabels[reason] ? t(backupLabels[reason]) : reason
}
