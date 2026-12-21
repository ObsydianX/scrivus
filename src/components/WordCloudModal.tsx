import { t, richText } from '../localization'
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { wordCloudExcerpt, type WordCloudData } from '../wordCloud'
import { CLOUD_FONT_WEIGHT, EMPTY_WORD_CLOUD_LAYOUT, getCachedWordCloudLayout } from '../wordCloudLayout'

const PALETTE_SIZE = 8
const OCCURRENCE_PAGE_SIZE = 80
const CLOUD_MOTION_MS = 500
const WORD_REVEAL_MS = 150

function getColorIndex(word: string, seed: number) {
  let hash = seed
  for (const character of word) hash = Math.imul(hash ^ (character.codePointAt(0) ?? 0), 16777619)
  return (hash >>> 0) % PALETTE_SIZE
}

function WordOccurrences({
  word,
  data,
  onOpenOccurrence,
  onHide,
  hiding,
  onClose,
}: {
  word: string
  data: WordCloudData
  onOpenOccurrence: (sceneId: number, tabIndex: number) => void
  onHide: () => void
  hiding: boolean
  onClose: () => void
}) {
  const matches = data.occurrences.get(word) ?? []
  const [visibleCount, setVisibleCount] = useState(OCCURRENCE_PAGE_SIZE)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const remaining = matches.length - visibleCount

  useLayoutEffect(() => {
    headingRef.current?.focus()
  }, [])

  return (
    <aside className="word-cloud-occurrences" aria-labelledby="word-cloud-occurrence-title">
      <header className="word-cloud-occurrences-header">
        <h3 ref={headingRef} id="word-cloud-occurrence-title" tabIndex={-1}>{word}</h3>
        <span className="lorebook-backlink-repeat" aria-label={t('dialogs.wordCloud.occurrences', { count: matches.length, amount: matches.length.toLocaleString() })}>
          {richText("dialogs.wordCloud.x", { part1: (matches.length.toLocaleString()) })}
        </span>
        <button type="button" className="modal-btn word-cloud-hide" disabled={hiding} onClick={onHide}>{t("dialogs.wordCloud.hide")}</button>
        <button type="button" className="outline-tool-btn" aria-label={t("dialogs.wordCloud.close.occurrences")} disabled={hiding} onClick={onClose}>
          <i className="ti ti-x" aria-hidden="true" />
        </button>
      </header>
      <div className="word-cloud-occurrences-list lorebook-backlinks-list" inert={hiding}>
        {matches.slice(0, visibleCount).map(location => {
          const { sceneId, sceneTitle, tabIndex, tabName, text } = data.drafts[location.draftIndex]
          const { before, match, after } = wordCloudExcerpt(text, location)
          return (
            <button
              type="button"
              className="lorebook-backlink"
              key={`${sceneId}:${tabIndex}:${location.start}`}
              onClick={() => onOpenOccurrence(sceneId, tabIndex)}
            >
              <span className="lorebook-backlink-title" title={sceneTitle}>{sceneTitle}</span>
              <span className="lorebook-backlink-tab" title={tabName}>{tabName}</span>
              <span className="lorebook-backlink-excerpt">{before}<mark>{match}</mark>{after}</span>
            </button>
          )
        })}
        {remaining > 0 && (
          <button
            type="button"
            className="lorebook-backlinks-show-more"
            onClick={() => setVisibleCount(count => count + OCCURRENCE_PAGE_SIZE)}
          >
            {richText("dialogs.wordCloud.show.more", { part1: (Math.min(remaining, OCCURRENCE_PAGE_SIZE)), part2: (<span>{richText("dialogs.wordCloud.remaining", { part1: (remaining.toLocaleString()) })}</span>) })}
          </button>
        )}
      </div>
    </aside>
  )
}

function HiddenWordsPane({
  words,
  onRestore,
  onClose,
}: {
  words: ReadonlySet<string>
  onRestore: (word: string) => void
  onClose: () => void
}) {
  const headingRef = useRef<HTMLHeadingElement>(null)

  useLayoutEffect(() => {
    headingRef.current?.focus()
  }, [])

  return (
    <aside className="word-cloud-occurrences word-cloud-hidden-pane" id="word-cloud-hidden-pane" aria-labelledby="word-cloud-hidden-title">
      <header className="word-cloud-occurrences-header">
        <h3 ref={headingRef} id="word-cloud-hidden-title" tabIndex={-1}>{t("dialogs.wordCloud.hidden.words")}</h3>
        <button type="button" className="outline-tool-btn" aria-label={t("dialogs.wordCloud.close.hidden.words")} onClick={onClose}>
          <i className="ti ti-x" aria-hidden="true" />
        </button>
      </header>
      <div className="word-cloud-occurrences-list lorebook-backlinks-list">
        {[...words].sort((a, b) => a.localeCompare(b)).map(word => (
          <button
            key={word}
            type="button"
            className="lorebook-backlink word-cloud-restore"
            aria-label={t('dialogs.wordCloud.restoreWord', { word })}
            onClick={event => {
              const sibling = event.currentTarget.nextElementSibling ?? event.currentTarget.previousElementSibling
              if (sibling instanceof HTMLButtonElement) sibling.focus()
              onRestore(word)
            }}
          >
            <span className="lorebook-backlink-title" title={word}>{word}</span>
            <span className="lorebook-backlink-tab">{t("dialogs.wordCloud.restore")}</span>
          </button>
        ))}
      </div>
    </aside>
  )
}

export function WordCloudModal({
  loadWords,
  hiddenWords,
  onHiddenWordChange,
  onOpenOccurrence,
  onClose,
}: {
  loadWords: (signal: AbortSignal) => Promise<WordCloudData>
  hiddenWords: ReadonlySet<string>
  onHiddenWordChange: (word: string, hidden: boolean) => void
  onOpenOccurrence: (sceneId: number, tabIndex: number) => void
  onClose: () => void
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const viewportRef = useRef<SVGSVGElement>(null)
  const hiddenToggleRef = useRef<HTMLButtonElement>(null)
  const focusHiddenToggle = useRef(false)
  const initialLoadWords = useRef(loadWords)
  const commitHiddenWord = useRef(onHiddenWordChange)
  const [data, setData] = useState<WordCloudData | null>(null)
  const [selectedWord, setSelectedWord] = useState<string | null>(null)
  const [hiddenPaneOpen, setHiddenPaneOpen] = useState(false)
  const [failed, setFailed] = useState(false)
  const [size, setSize] = useState({ width: 0, height: 0 })
  const [fontReady, setFontReady] = useState(false)
  const [colorSeed] = useState(() => Math.floor(Math.random() * 0xffffffff))
  const [pendingHide, setPendingHide] = useState<{ word: string; size: typeof size } | null>(null)

  useLayoutEffect(() => {
    commitHiddenWord.current = onHiddenWordChange
  }, [onHiddenWordChange])

  useLayoutEffect(() => {
    if (!focusHiddenToggle.current) return
    focusHiddenToggle.current = false
    hiddenToggleRef.current?.focus()
  }, [hiddenWords])

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    // Start after mount so an immediately closed dialog does no scene reads.
    void Promise.resolve().then(async () => {
      if (signal.aborted) return
      try {
        const words = await initialLoadWords.current(signal)
        if (!signal.aborted) setData(words)
      } catch {
        if (!signal.aborted) setFailed(true)
      }
    })
    return () => controller.abort()
  }, [])

  useLayoutEffect(() => {
    const body = bodyRef.current
    if (!body) return
    // The pane changes the visible stage, but the packed cloud uses the full dialog body.
    const measure = () => {
      const { clientWidth: width, clientHeight: height } = body
      setSize(previous => previous.width === width && previous.height === height ? previous : { width, height })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(body)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    let mounted = true
    const finish = () => { if (mounted) setFontReady(true) }
    void document.fonts.load(`${CLOUD_FONT_WEIGHT} 16px Inter`).then(finish, finish)
    return () => { mounted = false }
  }, [])

  const layoutSize = pendingHide?.size ?? size
  const layout = useMemo(
    () => data && fontReady
      ? getCachedWordCloudLayout(data.words, layoutSize.width, layoutSize.height, hiddenWords)
      : EMPTY_WORD_CLOUD_LAYOUT,
    [data, fontReady, layoutSize, hiddenWords],
  )
  const fadingOut = pendingHide !== null

  useLayoutEffect(() => {
    if (!pendingHide) return
    const rebuild = () => {
      focusHiddenToggle.current = true
      commitHiddenWord.current(pendingHide.word, true)
      setSelectedWord(null)
      setPendingHide(null)
    }
    const viewport = viewportRef.current
    if (!viewport || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      rebuild()
      return
    }

    // Keep the old layout transparent until React commits the newly packed words.
    const fade = viewport.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: CLOUD_MOTION_MS,
      easing: 'ease-in-out',
      fill: 'forwards',
    })
    let active = true
    void fade.finished.then(() => {
      if (active) rebuild()
    }, () => { /* The dialog closed before the animation finished. */ })
    return () => {
      active = false
      fade.cancel()
    }
  }, [pendingHide])

  const visibleWords = layout.words
  const revealKey = JSON.stringify([...hiddenWords].sort())
  const revealDuration = visibleWords.length > 1 ? WORD_REVEAL_MS : CLOUD_MOTION_MS
  const revealStep = (CLOUD_MOTION_MS - revealDuration) / Math.max(1, visibleWords.length - 1)
  const availableWordCount = data
    ? data.words.length - [...hiddenWords].filter(word => data.occurrences.has(word)).length
    : 0
  const message = failed
    ? t('dialogs.wordCloud.failed')
    : !data || !fontReady
      ? t('dialogs.wordCloud.loading')
      : data.words.length === 0
        ? t('dialogs.wordCloud.empty')
        : availableWordCount === 0 ? t('dialogs.wordCloud.allHidden') : null
  const closeModal = () => {
    if (pendingHide) onHiddenWordChange(pendingHide.word, true)
    onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      className="modal-box word-cloud-modal"
      aria-labelledby="word-cloud-title"
      onCancel={event => {
        event.preventDefault()
        closeModal()
      }}
    >
      <h2 id="word-cloud-title" className="modal-title">{t("dialogs.wordCloud.word.cloud")}</h2>
      <div className="word-cloud-body" ref={bodyRef}>
        {hiddenPaneOpen && hiddenWords.size > 0 && (
          <HiddenWordsPane
            words={hiddenWords}
            onRestore={word => {
              if (hiddenWords.size === 1) {
                stageRef.current?.focus()
                setHiddenPaneOpen(false)
              }
              onHiddenWordChange(word, false)
            }}
            onClose={() => {
              hiddenToggleRef.current?.focus()
              setHiddenPaneOpen(false)
            }}
          />
        )}
        <div className="word-cloud-stage" ref={stageRef} role="group" aria-label={t("dialogs.wordCloud.manuscript.words")} aria-busy={fadingOut} tabIndex={-1}>
          {message && <p className="word-cloud-status" role="status">{message}</p>}
          {visibleWords.length > 0 && (
            <svg ref={viewportRef} className="word-cloud-viewport" viewBox={`0 0 ${layoutSize.width} ${layoutSize.height}`}>
              <foreignObject width={layoutSize.width} height={layoutSize.height}>
                <div
                  key={revealKey}
                  className="word-cloud-layout"
                  style={{
                    transform: `translate(${layout.left}px, ${layout.top}px) scale(${layout.scale})`,
                    '--word-cloud-reveal-duration': `${revealDuration}ms`,
                  } as CSSProperties}
                >
                  {visibleWords.map(({ word, count, fontSize, left, top, lineHeight }, index) => (
                    <button
                      key={word}
                      type="button"
                      className="word-cloud-word"
                      disabled={fadingOut}
                      title={t('dialogs.wordCloud.wordFrequency', { word, amount: count.toLocaleString() })}
                      aria-label={t('dialogs.wordCloud.wordOccurrences', { word, count, amount: count.toLocaleString() })}
                      aria-expanded={selectedWord === word}
                      onClick={() => {
                        setHiddenPaneOpen(false)
                        setSelectedWord(word)
                      }}
                      style={{
                        fontSize, left, top, lineHeight: `${lineHeight}px`, fontWeight: CLOUD_FONT_WEIGHT,
                        '--word-color': `var(--word-cloud-color-${getColorIndex(word, colorSeed)})`,
                        '--word-cloud-reveal-delay': `${index * revealStep}ms`,
                      } as CSSProperties}
                    >{word}</button>
                  ))}
                </div>
              </foreignObject>
            </svg>
          )}
        </div>
        {selectedWord && data && (
          <WordOccurrences
            key={selectedWord}
            word={selectedWord}
            data={data}
            onOpenOccurrence={onOpenOccurrence}
            hiding={fadingOut}
            onHide={() => setPendingHide({ word: selectedWord, size })}
            onClose={() => {
              stageRef.current?.focus()
              setSelectedWord(null)
            }}
          />
        )}
      </div>
      <div className="modal-footer">
        <div className="word-cloud-footer-tools">
          {hiddenWords.size > 0 && (
            <button
              ref={hiddenToggleRef}
              type="button"
              className="modal-btn word-cloud-hidden-toggle"
              disabled={fadingOut}
              aria-label={t("dialogs.wordCloud.hidden.words")}
              title={t("dialogs.wordCloud.hidden.words")}
              aria-expanded={hiddenPaneOpen}
              aria-controls={hiddenPaneOpen ? 'word-cloud-hidden-pane' : undefined}
              onClick={() => {
                setSelectedWord(null)
                setHiddenPaneOpen(open => !open)
              }}
            >
              <i className="ti ti-eye-closed" aria-hidden="true" />
            </button>
          )}
          {visibleWords.length > 0 && visibleWords.length < availableWordCount && (
            <span className="word-cloud-summary">
              {t('dialogs.wordCloud.summary', { count: availableWordCount, visible: visibleWords.length.toLocaleString(), amount: availableWordCount.toLocaleString() })}
            </span>
          )}
        </div>
        <button type="button" className="modal-btn" autoFocus onClick={closeModal}>{t("dialogs.wordCloud.close")}</button>
      </div>
    </dialog>
  )
}
