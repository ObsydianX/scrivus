/// <reference lib="es2022.intl" />

import { parseHtmlFragment } from './html'
import type { SceneTab } from './types'

export type WordFrequency = { word: string; count: number }

export type WordCloudDraft = {
  sceneId: number
  sceneTitle: string
  tabIndex: number
  tabName: string
  text: string
}

export type WordCloudData = {
  words: WordFrequency[]
  drafts: WordCloudDraft[]
  occurrences: Map<string, WordCloudLocation[]>
}

type WordCloudLocation = {
  draftIndex: number
  start: number
  length: number
}

const wordSegmenter = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter(undefined, { granularity: 'word' })
  : null

export function latestWordCloudDraft(tabs: readonly SceneTab[]) {
  for (let index = tabs.length - 1; index >= 0; index--) {
    const body = parseHtmlFragment(tabs[index].content)
    body.querySelectorAll('script, style, template, [hidden]').forEach(element => element.remove())
    // Separate blocks without splitting words across inline formatting.
    body.querySelectorAll('p, div, br, li, h1, h2, h3, h4, h5, h6, blockquote, td, th, hr')
      .forEach(element => {
        element.before(' ')
        element.after(' ')
      })
    const text = (body.textContent ?? '').trim()
    if (text) return { text, tabIndex: index, tabName: tabs[index].name }
  }
  return null
}

function* wordTokens(text: string) {
  if (wordSegmenter) {
    for (const token of wordSegmenter.segment(text)) {
      if (token.isWordLike && /\p{L}/u.test(token.segment)) yield token
    }
  } else {
    for (const match of text.matchAll(/\p{L}[\p{L}\p{M}]*(?:['’][\p{L}\p{M}]+)*/gu)) {
      yield { segment: match[0], index: match.index ?? 0 }
    }
  }
}

function cloudWord(segment: string) {
  return segment.normalize('NFC').replace(/’/g, "'").toLowerCase()
}

export function buildWordCloudData(drafts: WordCloudDraft[]): WordCloudData {
  const occurrences = new Map<string, WordCloudLocation[]>()
  drafts.forEach(({ text }, draftIndex) => {
    for (const { segment, index } of wordTokens(text)) {
      const word = cloudWord(segment)
      const location = { draftIndex, start: index, length: segment.length }
      const locations = occurrences.get(word)
      if (locations) locations.push(location)
      else occurrences.set(word, [location])
    }
  })
  const words = Array.from(occurrences, ([word, locations]) => ({ word, count: locations.length }))
    .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word))
  return { words, drafts, occurrences }
}

export function wordCloudExcerpt(text: string, { start, length }: WordCloudLocation) {
  const contextLength = 56
  const excerptStart = Math.max(0, start - contextLength)
  const matchEnd = start + length
  const excerptEnd = Math.min(text.length, matchEnd + contextLength)
  return {
    before: (excerptStart > 0 ? '…' : '') + text.slice(excerptStart, start).replace(/\s+/g, ' '),
    match: text.slice(start, matchEnd),
    after: text.slice(matchEnd, excerptEnd).replace(/\s+/g, ' ') + (excerptEnd < text.length ? '…' : ''),
  }
}
