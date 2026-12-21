import { cloneElement, isValidElement, type ReactNode } from 'react'
import { en } from './en'
import { createSymbolCatalog } from './symbols'

export const defaultLocale = 'en'
export const symbolLanguageEnabled = import.meta.env?.VITE_SCRIVUS_TEST_LANGUAGE === 'symbols'
const catalog = symbolLanguageEnabled ? createSymbolCatalog(en) : en
export function formatNumber(value: number, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(defaultLocale, options).format(value)
}
export function formatDate(value: Date, options?: Intl.DateTimeFormatOptions): string {
  return value.toLocaleDateString(defaultLocale, options)
}
export function formatTime(value: Date, options?: Intl.DateTimeFormatOptions): string {
  return value.toLocaleTimeString(defaultLocale, options)
}
export function formatDateTime(value: Date, options?: Intl.DateTimeFormatOptions): string {
  return value.toLocaleString(defaultLocale, options)
}
export type MessageKey = keyof typeof en
type Values<T> = Record<string, T> & { count?: number }
const plurals = new Intl.PluralRules(defaultLocale)
export type PluralMessage = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string }

export function selectPluralMessage(forms: PluralMessage, count: number, locale = defaultLocale): string {
  if (!Number.isFinite(count)) throw new Error('Plural messages require a finite count')
  const rule = (locale === defaultLocale ? plurals : new Intl.PluralRules(locale)).select(count)
  return forms[rule] ?? forms.other
}

function message(key: MessageKey, count?: number): string {
  const value = catalog[key]
  if (typeof value === 'string') return value
  if (count === undefined || !Number.isFinite(count)) throw new Error(`Message ${key} requires a finite count`)
  return selectPluralMessage(value, count)
}

/** Interpolate complete messages once; substituted content is never parsed as markup. */
function parts<T>(key: MessageKey, values: Values<T>): (string | T)[] {
  return message(key, values.count).split(/((?<!\{)\{\w+\}(?!\}))/g).map(part => {
    if (!/^\{\w+\}$/.test(part)) return part
    const name = part.slice(1, -1)
    if (!Object.prototype.hasOwnProperty.call(values, name)) throw new Error(`Message ${key} requires ${name}`)
    return values[name]
  })
}

export function t(key: MessageKey, values: Values<string | number> = {}): string {
  return parts(key, values).join('')
}

/** Allows emphasis to move with a named placeholder without HTML in the catalog. */
export function richText(key: MessageKey, values: Values<ReactNode> = {}): ReactNode[] {
  return parts(key, values).map((part, index) => isValidElement(part) ? cloneElement(part, { key: part.key ?? `message-${index}` }) : part)
}
