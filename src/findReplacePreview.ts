import { parseHtmlFragment } from './html'

export const FIND_REPLACE_PREVIEW_LIMIT = 100

export type FindReplaceMatch = {
  title: string
  before: string
  match: string
  after: string
}

export function* findMatchOffsets(text: string, needle: string, matchLength: number) {
  if (!needle) return
  const lower = text.toLowerCase()
  let offset = lower.indexOf(needle)
  while (offset !== -1) {
    yield offset
    offset = lower.indexOf(needle, offset + matchLength)
  }
}

export function appendFindReplaceMatches(
  matches: FindReplaceMatch[],
  title: string,
  html: string,
  query: string,
) {
  const contextLength = 40
  const root = parseHtmlFragment(html)
  const text = root.textContent ?? ''
  const needle = query.toLowerCase()
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  let nodeStart = 0

  while (walker.nextNode()) {
    const nodeText = (walker.currentNode as Text).data
    for (const offset of findMatchOffsets(nodeText, needle, query.length)) {
      if (matches.length === FIND_REPLACE_PREVIEW_LIMIT) return true
      const start = nodeStart + offset
      const end = start + query.length
      matches.push({
        title,
        before: (start > contextLength ? '…' : '') + text.slice(Math.max(0, start - contextLength), start),
        match: nodeText.slice(offset, offset + query.length),
        after: text.slice(end, end + contextLength) + (end + contextLength < text.length ? '…' : ''),
      })
    }
    nodeStart += nodeText.length
  }
  return false
}
