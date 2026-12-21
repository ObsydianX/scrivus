import type { en } from './en'

type EnglishCatalog = typeof en
export type SymbolCatalog = {
  [Key in keyof EnglishCatalog]: EnglishCatalog[Key] extends string
    ? string : { [Form in keyof EnglishCatalog[Key]]: string }
}

// No braces, quotes, angle brackets, or backslashes: generated text stays literal.
const symbols = '@#$%&^*!~+=?'
const protectedTokens = /(\{\{[^{}]*\}\}|(?<!\{)\{\w+\}(?!\}))/g

/** Stable random-looking symbols make missing catalog text obvious on every run. */
export function symbolizeMessage(text: string, seed = 0): string {
  let position = seed >>> 0
  return text.split(protectedTokens).map((part, index) => {
    if (index % 2 === 1) return part // Keep placeholders and expression examples intact.
    return Array.from(part, character => {
      if (/\s/u.test(character)) return character
      position = (position * 1664525 + 1013904223) >>> 0
      return symbols[position % symbols.length]
    }).join('')
  }).join('')
}

/** Derive every key and plural form from English so the test pack cannot drift. */
export function createSymbolCatalog(source: EnglishCatalog): SymbolCatalog {
  return Object.fromEntries(Object.entries(source).map(([key, value], index) => [
    key, typeof value === 'string' ? symbolizeMessage(value, index + 1)
      : Object.fromEntries(Object.entries(value).map(([form, text], formIndex) => [form, symbolizeMessage(text, index + formIndex + 1)])),
  ])) as SymbolCatalog
}
