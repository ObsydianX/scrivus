// Compare real dialog components with the committed pre-cleanup sources, without project I/O.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { openIsolatedBrowser } from './lib/isolated-browser.mjs'

mkdirSync('node_modules/.dialog-style-baseline', { recursive: true })
for (const file of ['ConfirmModals.tsx', 'CompileModal.tsx']) {
  let source = execFileSync('git', ['show', `b209018:src/components/${file}`], { encoding: 'utf8' })
  source = `import React from 'react'\n` + source.replaceAll("from './Overlay'", "from '../../src/components/Overlay'").replaceAll("from '../", "from '../../src/")
  writeFileSync(`node_modules/.dialog-style-baseline/${file}`, source)
}
const session = await openIsolatedBrowser('dialog-style')
const { page } = session
try {
  await page.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false })
  const cases = await page.run(`(async () => { const module = await import('/scripts/fixtures/dialog-style-check.tsx'); window.__dialogCheck = module.mountDialogCheck(); return module.dialogCases; })()`)
  const render = async (name, before) => {
    await page.run(`(async () => { window.__dialogCheck.render(${JSON.stringify(name)}, ${before}); await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))); await document.fonts.ready; })()`)
    await page.wait(() => page.run(`!!document.querySelector('[data-overlay-kind=dialog]')`))
  }
  const snapshot = () => page.run(`(() => {
    const props = ['display','position','width','height','min-width','max-width','min-height','max-height','padding-top','padding-right','padding-bottom','padding-left','margin-top','margin-right','margin-bottom','margin-left','border-top-width','border-top-color','border-top-left-radius','background-color','color','font-family','font-size','font-weight','font-style','line-height','letter-spacing','text-align','text-indent','text-transform','gap','opacity','cursor','overflow-x','overflow-y','flex-direction','flex-grow','flex-shrink','align-items','justify-content','box-shadow','accent-color','outline-color','visibility'];
    return Array.from(document.querySelectorAll('[data-overlay-kind=dialog], [data-overlay-kind=dialog] *')).map(e => {
      const r = e.getBoundingClientRect(), s = getComputedStyle(e);
      return { tag: e.tagName, rect: [r.x,r.y,r.width,r.height].map(v => Math.round(v * 10000) / 10000), style: Object.fromEntries(props.map(p => [p,s.getPropertyValue(p)])) };
    });
  })()`)
  let count = 0
  const textRounding = []
  for (const theme of ['dark', 'softPaperLight', 'contrastDark']) {
    await page.run(`document.documentElement.dataset.theme = ${JSON.stringify(theme)}`)
    for (const name of cases) {
      await render(name, true)
      const before = await snapshot()
      await render(name, false)
      const after = await snapshot()
      // React's localized count changes text-node boundaries and glyph rounding.
      // Permit at most two 1/64px layout units only on that emphasized count.
      if (name === 'empty-trash') before.forEach((item, index) => {
        const current = after[index]
        if (item.tag !== 'STRONG' || !current || current.tag !== 'STRONG') return
        const deltas = item.rect.map((value, axis) => Math.abs(value - current.rect[axis]))
        if (deltas.some(delta => delta > 0) && deltas.every(delta => delta <= 1 / 32)) {
          textRounding.push({ name, theme, maxDelta: Math.max(...deltas) })
          current.rect = item.rect
        }
      })
      if (JSON.stringify(before) !== JSON.stringify(after)) {
        const differences = before.flatMap((item, index) => JSON.stringify(item) === JSON.stringify(after[index]) ? [] : [{ index, before: item, after: after[index] }])
        await page.shot(`dialog-style-difference-${name}-${theme}`)
        assert.fail(JSON.stringify({ name, theme, differences: differences.slice(0, 3) }, null, 2))
      }
      count++
      if (theme === 'dark' && name === 'compile-standard' || theme === 'softPaperLight' && name === 'compile-epub' || theme === 'contrastDark' && name === 'error') await page.shot(`dialog-style-${name}-${theme}`)
    }
    console.log(`PASS ${cases.length} dialog states in ${theme}: baseline styles exact; count text rounding <= 1/32px`)
  }
  writeFileSync('node_modules/panel-review/dialog-style-report.json', JSON.stringify({ comparisons: count, themes: ['dark', 'softPaperLight', 'contrastDark'], differences: [], textRounding }, null, 2))
} finally { await session.close() }
