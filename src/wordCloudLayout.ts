import type { WordFrequency } from './wordCloud'

export const CLOUD_FONT_WEIGHT = 400
const FREQUENCY_EXPONENT = 0.58
const WORD_LIMIT = 360
const GLYPH_SEPARATION = 5
const GLYPH_PADDING = Math.ceil(GLYPH_SEPARATION / 2)
const SAMPLE_SPACING = 3
const FIT_RATIO = 0.93
const MAX_LAYOUT_SCALE = 1.16

type PlacedWord = WordFrequency & {
  left: number
  top: number
  lineHeight: number
  fontSize: number
}

export type WordCloudLayout = {
  words: PlacedWord[]
  left: number
  top: number
  scale: number
}

export const EMPTY_WORD_CLOUD_LAYOUT: WordCloudLayout = { words: [], left: 0, top: 0, scale: 1 }

const layoutsByWords = new WeakMap<readonly WordFrequency[], Map<string, WordCloudLayout>>()

export function getCachedWordCloudLayout(
  words: readonly WordFrequency[],
  width: number,
  height: number,
  hiddenWords?: ReadonlySet<string>,
) {
  if (width < 32 || height < 32 || !words.length) return EMPTY_WORD_CLOUD_LAYOUT
  let layouts = layoutsByWords.get(words)
  if (!layouts) {
    layouts = new Map()
    layoutsByWords.set(words, layouts)
  }
  const key = JSON.stringify([width, height, hiddenWords?.size ? [...hiddenWords].sort() : []])
  const cached = layouts.get(key)
  if (cached) return cached
  const visibleWords = hiddenWords?.size ? words.filter(({ word }) => !hiddenWords.has(word)) : words
  const layout = packWordCloud(visibleWords, width, height)
  layouts.set(key, layout)
  if (layouts.size > 3) {
    const oldest = layouts.keys().next()
    if (!oldest.done) layouts.delete(oldest.value)
  }
  return layout
}

type GlyphMask = {
  width: number
  height: number
  originX: number
  baseline: number
  ascent: number
  lineHeight: number
  chunks: { row: number; column: number; bits: number }[]
}

function rasterizeWord(
  context: CanvasRenderingContext2D,
  word: string,
  size: number,
  maxWidth: number,
  maxHeight: number,
): GlyphMask | null {
  const font = `${CLOUD_FONT_WEIGHT} ${size}px Inter, sans-serif`
  context.font = font
  const metrics = context.measureText(word)
  const originX = Math.ceil(metrics.actualBoundingBoxLeft) + GLYPH_PADDING
  const baseline = Math.ceil(metrics.actualBoundingBoxAscent) + GLYPH_PADDING
  const width = Math.max(1, originX + Math.ceil(metrics.actualBoundingBoxRight) + GLYPH_PADDING)
  const height = Math.max(1, baseline + Math.ceil(metrics.actualBoundingBoxDescent) + GLYPH_PADDING)
  if (width > maxWidth || height > maxHeight) return null
  context.canvas.width = width
  context.canvas.height = height
  context.font = font
  context.lineJoin = 'round'
  context.lineWidth = GLYPH_SEPARATION
  context.strokeText(word, originX, baseline)
  context.fillText(word, originX, baseline)
  const pixels = context.getImageData(0, 0, width, height).data
  const chunks: GlyphMask['chunks'] = []

  for (let row = 0; row < height; row++) {
    const rowStart = row * width * 4 + 3
    let first = 0
    while (first < width && pixels[rowStart + first * 4] <= 32) first++
    if (first === width) continue
    let last = width - 1
    while (pixels[rowStart + last * 4] <= 32) last--

    // Keep the glyph-shaped outline but reserve interior gaps so a small word
    // cannot look like part of a larger one.
    const lastColumn = last >>> 5
    for (let column = first >>> 5; column <= lastColumn; column++) {
      const block = column * 32
      const firstBit = Math.max(0, first - block)
      const lastBit = Math.min(31, last - block)
      chunks.push({ row, column, bits: (-1 << firstBit) & (-1 >>> (31 - lastBit)) })
    }
  }

  return {
    width, height, originX, baseline, chunks,
    ascent: metrics.fontBoundingBoxAscent,
    lineHeight: metrics.fontBoundingBoxAscent + metrics.fontBoundingBoxDescent,
  }
}

function spiralOffsets(radiusX: number, radiusY: number): [number, number][] {
  const offsets: [number, number][] = []
  const largestRadius = Math.max(radiusX, radiusY)
  const radialStep = SAMPLE_SPACING / (2 * Math.PI * largestRadius)
  for (let angle = 0; angle * radialStep <= 1;) {
    const radius = angle * radialStep
    offsets.push([
      Math.round(radiusX * radius * Math.cos(angle)),
      Math.round(radiusY * radius * Math.sin(angle)),
    ])
    angle += Math.min(0.65, SAMPLE_SPACING / (largestRadius * radius))
  }
  return offsets
}

export function packWordCloud(
  words: readonly WordFrequency[],
  width: number,
  height: number,
  exponent = FREQUENCY_EXPONENT,
): WordCloudLayout {
  if (!words.length || width < 32 || height < 32) return EMPTY_WORD_CLOUD_LAYOUT
  const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  if (!context) return EMPTY_WORD_CLOUD_LAYOUT

  const ordered = [...words].sort((a, b) => b.count - a.count || a.word.localeCompare(b.word)).slice(0, WORD_LIMIT)
  const highestCount = ordered[0].count
  const frequencyWeight = (count: number) => highestCount === 1
    ? 0.2
    : Math.pow((count - 1) / (highestCount - 1), exponent)
  const upperDecile = frequencyWeight(ordered[Math.floor((ordered.length - 1) * 0.10)].count)
  const boostStart = frequencyWeight(ordered[Math.floor((ordered.length - 1) * 0.20)].count)
  const boostRange = upperDecile - boostStart
  const minSize = 12
  const maxSize = Math.max(32, Math.min(100, width / 7, height / 4))
  const radiusX = width * 0.48
  const radiusY = height * 0.47
  const offsets = spiralOffsets(radiusX, radiusY)
  // Store each row in 32-pixel chunks, with room for a shifted chunk to spill.
  const stride = Math.ceil(width / 32) + 1
  const occupied = new Uint32Array(stride * Math.ceil(height))
  const placed: PlacedWord[] = []
  let minX = width
  let minY = height
  let maxX = 0
  let maxY = 0

  for (const entry of ordered) {
    const weight = frequencyWeight(entry.count)
    // Ease into the boost below the upper decile and give the maximum less extra room.
    const progress = boostRange > 0 ? Math.min(1, Math.max(0, (weight - boostStart) / boostRange)) : 0
    const boost = 0.24 * progress * progress * (3 - 2 * progress)
    const fontSize = minSize + (maxSize - minSize) * (weight + (1 - weight) * boost)
    const mask = rasterizeWord(context, entry.word, fontSize, radiusX * 2, radiusY * 2)
    if (!mask?.chunks.length) continue

    for (const [dx, dy] of offsets) {
      // Keep the whole word inside the ellipse, using the corner farthest from its center.
      const outerX = (Math.abs(dx) + mask.width / 2 + 1) / radiusX
      const outerY = (Math.abs(dy) + mask.height / 2 + 1) / radiusY
      if (outerX * outerX + outerY * outerY > 1) continue

      const x = Math.round((width - mask.width) / 2 + dx)
      const y = Math.round((height - mask.height) / 2 + dy)
      const shift = x & 31
      const column = x >>> 5
      if (mask.chunks.some(chunk => {
        const index = (y + chunk.row) * stride + column + chunk.column
        return (occupied[index] & (chunk.bits << shift)) !== 0 ||
          (shift !== 0 && (occupied[index + 1] & (chunk.bits >>> (32 - shift))) !== 0)
      })) continue

      for (const chunk of mask.chunks) {
        const index = (y + chunk.row) * stride + column + chunk.column
        occupied[index] |= chunk.bits << shift
        if (shift !== 0) occupied[index + 1] |= chunk.bits >>> (32 - shift)
      }
      placed.push({
        ...entry,
        fontSize,
        left: x + mask.originX,
        top: y + mask.baseline - mask.ascent,
        lineHeight: mask.lineHeight,
      })
      minX = Math.min(minX, x)
      minY = Math.min(minY, y)
      maxX = Math.max(maxX, x + mask.width)
      maxY = Math.max(maxY, y + mask.height)
      break
    }
  }

  if (!placed.length) return EMPTY_WORD_CLOUD_LAYOUT
  const packedWidth = maxX - minX
  const packedHeight = maxY - minY
  const scale = Math.min(width * FIT_RATIO / packedWidth, height * FIT_RATIO / packedHeight, MAX_LAYOUT_SCALE)
  return {
    words: placed,
    left: (width - packedWidth * scale) / 2 - minX * scale,
    top: (height - packedHeight * scale) / 2 - minY * scale,
    scale,
  }
}
