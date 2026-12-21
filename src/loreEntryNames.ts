import type { LoreEntry } from './types'
import { t } from './localization'

export function formatLoreEntryName(entry: Pick<LoreEntry, 'name' | 'prefix' | 'suffix'>): string {
  const name = entry.name.trim() || t('common.unnamedEntry')
  const prefix = entry.prefix?.trim()
  const suffix = entry.suffix?.trim()
  return `${prefix ? `${prefix} ` : ''}${name}${suffix ? `, ${suffix}` : ''}`
}
