/** Generate name parts and adjacent combinations, plus title variants. */
export function getLoreNameTerms(name: string, prefix = '', suffix = ''): string[] {
  const parts = name.trim().split(/\s+/u).filter(Boolean)
  if (!parts.length) return []
  const full = parts.join(' '), first = parts[0], last = parts[parts.length - 1]
  const terms = new Map<string, string>()
  const add = (term: string) => { terms.set(term.toLocaleLowerCase(), term) }
  for (let length = parts.length; length > 0; length--) {
    for (let start = 0; start + length <= parts.length; start++) add(parts.slice(start, start + length).join(' '))
  }
  const p = prefix.trim(), s = suffix.trim()
  if (p) for (const term of [full, first, last]) add(`${p} ${term}`)
  if (s) {
    add(`${full} ${s}`)
    const generational = /^(?:jr\.?|sr\.?|junior|senior|[ivxlcdm]+|\d+(?:st|nd|rd|th)?)$/iu.test(s)
    if (!generational) add(`${first} ${s}`)
  }
  if (p && s) add(`${p} ${full} ${s}`)
  return [...terms.values()]
}

export function getLoreMatchTerms(name: string, keywords: string[] = [], disabledNameTerms: string[] = [], prefix = '', suffix = ''): string[] {
  const disabled = new Set(disabledNameTerms.map(term => term.trim().toLocaleLowerCase()))
  const terms = new Map<string, string>()
  for (const term of [...getLoreNameTerms(name, prefix, suffix).filter(term => !disabled.has(term.toLocaleLowerCase())), ...keywords]) {
    const clean = term.trim()
    if (clean) terms.set(clean.toLocaleLowerCase(), clean)
  }
  return [...terms.values()].sort((a, b) => b.length - a.length)
}
