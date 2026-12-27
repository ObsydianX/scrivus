import { loreTermPattern } from './loreTermPattern'
import { t } from './localization'
import { Extension, Mark, Node as TiptapNode } from '@tiptap/core'
import { Plugin, PluginKey, type EditorState } from '@tiptap/pm/state'
import { Decoration, DecorationSet } from '@tiptap/pm/view'
import type { Spellchecker } from './spellcheck'
import { evaluateProjectExpression, type ProjectVariables } from './projectExpressions'

export const FnrHighlight = Mark.create({
  name: 'fnrHighlight',
  parseHTML() {
    return [{ tag: 'mark[data-fnr]' }]
  },
  renderHTML() {
    return ['mark', { 'data-fnr': '', class: 'fnr-highlight' }, 0]
  },
})

export const UnderlineMark = Mark.create({
  name: 'underline',

  parseHTML() {
    return [
      { tag: 'u' },
      { style: 'text-decoration', consuming: false, getAttrs: value => `${value}`.includes('underline') && null },
    ]
  },

  renderHTML() {
    return ['u', 0]
  },
})

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    pageBreak: {
      setPageBreak: () => ReturnType
    }
  }
}

export const PageBreakNode = TiptapNode.create({
  name: 'pageBreak',
  group: 'block',
  atom: true,
  selectable: true,

  parseHTML() {
    return [{ tag: 'div[data-page-break]' }]
  },

  renderHTML() {
    return ['div', { 'data-page-break': 'true', class: 'page-break-node' }]
  },

  addCommands() {
    return {
      setPageBreak: () => ({ chain }) =>
        chain()
          .insertContent({ type: this.name })
          .insertContent({ type: 'paragraph' })
          .run(),
    }
  },
})

export const spellcheckPluginKey = new PluginKey('spellcheck')
export const loreLinkPluginKey = new PluginKey('loreLink')
export const projectExpressionPluginKey = new PluginKey('projectExpression')
const SPELLCHECK_TYPING_DELAY_MS = 700
const SPELLCHECK_WORD_RE = /[A-Za-z]+(?:['\u2019-][A-Za-z]+)*/g

export const ProjectExpressionExtension = Extension.create<{
  getVariables: () => ProjectVariables
}>({
  name: 'projectExpression',

  addOptions() {
    return { getVariables: () => ({}) }
  },

  addProseMirrorPlugins() {
    const getVariables = this.options.getVariables
    const buildDecorations = (doc: Parameters<typeof DecorationSet.create>[0]) => {
      const variables = getVariables()
      const decorations: Decoration[] = []
      doc.descendants((node, pos) => {
        if (!node.isText || !node.text) return
        for (const match of node.text.matchAll(/\{\{([\s\S]*?)\}\}/g)) {
          if (evaluateProjectExpression(match[1], variables) !== null) continue
          const start = match.index ?? 0
          decorations.push(Decoration.inline(pos + start, pos + start + match[0].length, {
            class: 'project-expression-invalid',
            title: t("remaining.tiptapExtensions.invalid.project.expression.or.unknown.variable"),
          }))
        }
      })
      return DecorationSet.create(doc, decorations)
    }

    return [new Plugin({
      key: projectExpressionPluginKey,
      state: {
        init: (_, state) => buildDecorations(state.doc),
        apply: (tr, oldDecorations, _oldState, newState) =>
          tr.docChanged || tr.getMeta(projectExpressionPluginKey) ? buildDecorations(newState.doc) : oldDecorations,
      },
      props: { decorations(state) { return this.getState(state) } },
    })]
  },
})

export type LoreLinkMatch = {
  keyword: string
  entryId: string
  categoryId: string
  entryName: string
  categoryName: string
}

export const SpellcheckExtension = Extension.create<{
  getSpellchecker: () => Spellchecker | null
}>({
  name: 'spellcheck',

  addOptions() {
    return {
      getSpellchecker: () => null,
    }
  },

  addProseMirrorPlugins() {
    const getSpellchecker = this.options.getSpellchecker

    const getActiveWordRange = (state: EditorState) => {
      if (!state.selection.empty) return null
      const cursor = state.selection.from
      let activeRange: { from: number; to: number } | null = null

      state.doc.descendants((node, pos) => {
        if (activeRange || !node.isText || !node.text) return
        const nodeEnd = pos + node.text.length
        if (cursor < pos || cursor > nodeEnd) return

        for (const match of node.text.matchAll(SPELLCHECK_WORD_RE)) {
          const index = match.index ?? 0
          const from = pos + index
          const to = from + match[0].length
          if (cursor >= from && cursor <= to) {
            activeRange = { from, to }
            return
          }
        }
      })

      return activeRange
    }

    const rangesOverlap = (a: { from: number; to: number }, b: { from: number; to: number }) =>
      a.from < b.to && a.to > b.from

    const buildDecorations = (state: EditorState, suppressActiveWord = false) => {
      const spellchecker = getSpellchecker()
      if (!spellchecker) return DecorationSet.empty

      const decorations: Decoration[] = []
      const activeWordRange = suppressActiveWord ? getActiveWordRange(state) : null
      state.doc.descendants((node, pos) => {
        if (!node.isText || !node.text) return
        spellchecker.findMisspellings(node.text, pos).forEach(match => {
          if (activeWordRange && rangesOverlap(match, activeWordRange)) return
          decorations.push(Decoration.inline(match.from, match.to, {
            class: 'spellcheck-misspelled',
            'data-spellcheck-word': match.word,
          }))
        })
      })
      return DecorationSet.create(state.doc, decorations)
    }

    return [
      new Plugin({
        key: spellcheckPluginKey,
        state: {
          init: (_, state) => buildDecorations(state),
          apply: (tr, oldDecorations, _oldState, newState) => {
            const meta = tr.getMeta(spellcheckPluginKey)
            if (tr.docChanged || tr.selectionSet || meta) return buildDecorations(newState, true)
            return oldDecorations
          },
        },
        view: () => {
          let refreshTimer: ReturnType<typeof setTimeout> | null = null

          return {
            update(nextView, previousState) {
              if (!nextView.state.doc.eq(previousState.doc)) {
                if (refreshTimer) clearTimeout(refreshTimer)
                refreshTimer = setTimeout(() => {
                  refreshTimer = null
                  if ((nextView as { isDestroyed?: boolean }).isDestroyed) return
                  nextView.dispatch(nextView.state.tr.setMeta(spellcheckPluginKey, { refresh: true }))
                }, SPELLCHECK_TYPING_DELAY_MS)
                return
              }

              if (!nextView.state.selection.eq(previousState.selection) && refreshTimer) {
                clearTimeout(refreshTimer)
                refreshTimer = null
              }
            },
            destroy() {
              if (refreshTimer) clearTimeout(refreshTimer)
            },
          }
        },
        props: {
          decorations(state) {
            return this.getState(state)
          },
        },
      }),
    ]
  },
})


function getLoreLinkVariants(match: LoreLinkMatch): LoreLinkMatch[] {
  const keyword = match.keyword.trim()
  const variants = new Set([keyword, `${keyword}'s`, `${keyword}\u2019s`, `${keyword}s`, `${keyword}s'`, `${keyword}s\u2019`])
  if (/y$/i.test(keyword) && keyword.length > 1) {
    variants.add(`${keyword.slice(0, -1)}ies`)
  }
  return Array.from(variants).map(variant => ({ ...match, keyword: variant }))
}

export const LoreLinkExtension = Extension.create<{
  getMatches: () => LoreLinkMatch[]
  enabled: () => boolean
}>({
  name: 'loreLink',

  addOptions() {
    return {
      getMatches: () => [],
      enabled: () => false,
    }
  },

  addProseMirrorPlugins() {
    const getMatches = this.options.getMatches
    const enabled = this.options.enabled

    const buildDecorations = (doc: Parameters<typeof DecorationSet.create>[0]) => {
      if (!enabled()) return DecorationSet.empty
      const matches = [...getMatches()]
        .filter(match => match.keyword.trim().length >= 2)
        .flatMap(getLoreLinkVariants)
        .sort((a, b) => b.keyword.length - a.keyword.length)
      if (matches.length === 0) return DecorationSet.empty

      const decorations: Decoration[] = []
      doc.descendants((node, pos) => {
        if (!node.isText || !node.text) return
        const linkedRanges: Array<{
          from: number
          to: number
          targets: LoreLinkMatch[]
        }> = []
        for (const match of matches) {
          const pattern = new RegExp(`(^|[^\\p{L}\\p{N}_])(${loreTermPattern(match.keyword)})(?=$|[^\\p{L}\\p{N}_])`, 'giu')
          let result: RegExpExecArray | null
          while ((result = pattern.exec(node.text)) !== null) {
            const prefixLength = result[1]?.length ?? 0
            const start = result.index + prefixLength
            const end = start + result[2].length
            const exactRange = linkedRanges.find(range => range.from === start && range.to === end)
            if (exactRange) {
              const targetKey = `${match.categoryId}:${match.entryId}`
              if (!exactRange.targets.some(target => `${target.categoryId}:${target.entryId}` === targetKey)) {
                exactRange.targets.push(match)
              }
              continue
            }
            if (linkedRanges.some(range => start < range.to && end > range.from)) continue
            linkedRanges.push({ from: start, to: end, targets: [match] })
          }
        }
        linkedRanges.forEach(range => {
          const [firstTarget] = range.targets
          if (!firstTarget) return
          decorations.push(Decoration.inline(pos + range.from, pos + range.to, {
            class: 'lore-link-highlight',
            'data-lore-entry-id': firstTarget.entryId,
            'data-lore-category-id': firstTarget.categoryId,
            'data-lore-targets': JSON.stringify(range.targets.map(target => ({
              entryId: target.entryId,
              categoryId: target.categoryId,
              entryName: target.entryName,
              categoryName: target.categoryName,
            }))),
            title: range.targets.length > 1 ? t("remaining.tiptapExtensions.ctrl.click.to.choose.lore.entry") : t("remaining.tiptapExtensions.ctrl.click.to.open.lore.entry"),
          }))
        })
      })
      return DecorationSet.create(doc, decorations)
    }

    return [
      new Plugin({
        key: loreLinkPluginKey,
        state: {
          init: (_, state) => buildDecorations(state.doc),
          apply: (tr, oldDecorations, _oldState, newState) => {
            if (!tr.docChanged && !tr.getMeta(loreLinkPluginKey)) return oldDecorations
            return buildDecorations(newState.doc)
          },
        },
        props: {
          decorations(state) {
            return this.getState(state)
          },
        },
      }),
    ]
  },
})

export const CommentStart = TiptapNode.create({
  name: 'commentStart',
  group: 'inline',
  inline: true,
  atom: true,
  selectable: false,
  draggable: false,

  addAttributes() {
    return {
      'data-id': { default: null },
    }
  },

  parseHTML() {
    return [{ tag: 'x-comment-start' }]
  },

  renderHTML({ HTMLAttributes }) {
    return ['x-comment-start', HTMLAttributes]
  },
})

export const CommentEnd = TiptapNode.create({
  name: 'commentEnd',
  group: 'inline',
  inline: true,
  atom: true,
  selectable: false,
  draggable: false,

  addAttributes() {
    return {
      'data-id': { default: null },
    }
  },

  parseHTML() {
    return [{ tag: 'x-comment-end' }]
  },

  renderHTML({ HTMLAttributes }) {
    return ['x-comment-end', HTMLAttributes]
  },
})

export const EmbeddedImageNode = TiptapNode.create({
  name: 'image', group: 'inline', inline: true, atom: true,
  addAttributes() { return { src: { default: '' }, alt: { default: '' } } },
  parseHTML() { return [{ tag: 'img[src]' }] },
  renderHTML({ HTMLAttributes }) { return ['img', HTMLAttributes] },
})
