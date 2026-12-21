import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { openIsolatedBrowser } from './lib/isolated-browser.mjs'

mkdirSync('node_modules/.outline-baseline', { recursive: true })
const source = execFileSync('git', ['show', '0ef9752:src/components/OutlineView.tsx'], { encoding: 'utf8' })
writeFileSync('node_modules/.outline-baseline/OutlineView.tsx', "import React from 'react'\n" + source.replace(/from '\.\/(.*?)'/g, "from '../../src/components/$1'").replace(/from '\.\.\/(.*?)'/g, "from '../../src/$1'"))
const session = await openIsolatedBrowser('outline-layout')
const { page } = session
const pause = () => new Promise(resolve => setTimeout(resolve, 40))
try {
  await page.run(`(async () => { window.__outlineCheck = (await import('/scripts/fixtures/outline-layout.tsx')).mountOutlineLayout(); })()`)
  const snapshot = () => page.run(`Array.from(document.querySelectorAll('#outline-header, .outline-table, .outline-table col, .outline-table th, .outline-table td, .outline-title-cell')).map(e => { const r=e.getBoundingClientRect(), s=getComputedStyle(e); return {tag:e.tagName, rect:[r.x,r.y,r.width,r.height], min:s.minWidth,pad:s.paddingLeft}; })`)
  for (const width of [1280, 750]) {
    await page.send('Emulation.setDeviceMetricsOverride', { width, height: 800, deviceScaleFactor: 1, mobile: false })
    for (let bits = 0; bits < 32; bits++) {
      const columns = ['comments','pov','location','timeline','tags'].filter((_, i) => bits & (1 << i))
      const render = async before => { await page.run(`window.__outlineCheck.render(${before}, ${JSON.stringify(columns)})`); await pause(); await page.run(`document.fonts.ready.then(() => true)`) }
      await render(true)
      const before = await snapshot()
      await render(false)
      assert.deepEqual(await snapshot(), before, `Outline geometry changed: ${width}px ${columns}`)
    }
    await page.run(`document.documentElement.dataset.hiddenLayoutLayers = 'tools'`)
    assert.equal(await page.run(`getComputedStyle(document.querySelector('#outline-header')).visibility`), 'hidden')
    assert.equal(await page.run(`getComputedStyle(document.querySelector('.outline-table')).visibility`), 'visible')
    await page.run(`document.documentElement.dataset.hiddenLayoutLayers = 'writing'`)
    assert.equal(await page.run(`getComputedStyle(document.querySelector('#outline-header')).visibility`), 'visible')
    assert.equal(await page.run(`getComputedStyle(document.querySelector('.outline-table')).visibility`), 'hidden')
    await page.run(`delete document.documentElement.dataset.hiddenLayoutLayers`)
    console.log(`PASS Outline ${width}px: 32 column combinations match baseline; independent toolbar ownership`)
  }
} finally { await session.close() }
