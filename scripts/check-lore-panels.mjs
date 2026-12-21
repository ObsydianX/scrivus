import assert from 'node:assert/strict'
import { openIsolatedBrowser } from './lib/isolated-browser.mjs'

const session = await openIsolatedBrowser('lore-panels')
const { page } = session
const pause = () => new Promise(resolve => setTimeout(resolve, 100))
try {
  await page.run(`(async () => (await import('/scripts/fixtures/lore-panels.tsx')).mountLorePanels())()`)
  await page.wait(() => page.run(`!!document.querySelector('.lore-pinned-row')`))
  for (const width of [1280, 750]) {
    await page.send('Emulation.setDeviceMetricsOverride', { width, height: 800, deviceScaleFactor: 1, mobile: false })
    await pause()
    const initial = await page.run(`document.querySelector('.lore-detail-pane').getBoundingClientRect().width`)
    const pin = await page.run(`(() => { const e = document.querySelector('.lore-pinned-row > span:last-child'); const s = getComputedStyle(e); return { ellipsis:s.textOverflow, wrap:s.whiteSpace, overflow:e.scrollWidth > e.clientWidth, title:e.parentElement.title }; })()`)
    assert.equal(pin.ellipsis, 'ellipsis'); assert.equal(pin.wrap, 'nowrap'); assert(pin.overflow); assert(pin.title.length > 50)
    await page.run(`(() => { const input = document.querySelector('.lore-search input'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, 'a'); input.dispatchEvent(new Event('input', { bubbles: true })); })()`)
    await pause()
    await page.run(`document.querySelector('[aria-label="Collapse category panel"]').click()`)
    await pause()
    assert(await page.run(`document.querySelector('.lore-detail-pane').getBoundingClientRect().width > ${initial}`))
    await page.run(`document.querySelector('[aria-label="Collapse entry browser"]').click()`)
    await pause()
    assert(await page.run(`['.lore-category-rail','.lore-entry-browser'].every(s => document.querySelector(s).getBoundingClientRect().width === 36)`))
    assert(await page.run(`document.querySelector('.lore-detail-pane').getBoundingClientRect().width > ${initial}`))
    assert(await page.run(`document.querySelector('#lore-category-content').hidden && document.querySelector('#lore-entry-content').hidden`))
    await page.run(`document.querySelector('[aria-label="Expand category panel"]').click()`)
    await pause()
    assert(await page.run(`!document.querySelector('#lore-category-content').hidden && document.querySelector('#lore-entry-content').hidden`))
    assert.equal(await page.run(`document.querySelector('.lore-search input').value`), 'a')
    await page.run(`document.querySelector('[aria-label="Expand entry browser"]').click()`)
    await pause()
    assert.equal(await page.run(`document.querySelector('.lore-detail-pane').getBoundingClientRect().width`), initial)
    assert(await page.run(`!!document.querySelector('nav.panel-frame') && !!document.querySelector('section.panel-frame')`))
    console.log(`PASS Lore ${width}px: four panel states, reclaimed space, retained content, pinned ellipsis, semantic frames`)
  }
} finally { await session.close() }
