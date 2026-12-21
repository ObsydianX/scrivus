// Isolated real-component checks; no native project is opened or modified.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { openIsolatedBrowser } from './lib/isolated-browser.mjs'

mkdirSync('node_modules/.layer-baseline', { recursive: true })
let baseline = execFileSync('git', ['show', 'b209018:src/components/AtlasView.tsx'], { encoding: 'utf8' })
baseline = `import React from 'react'\n` + baseline.replace(/from '(\.\.?\/[^']+)'/g, (_, path) => `from '${path.startsWith('./') ? '../../src/components/' + path.slice(2) : '../../src/' + path.slice(3)}'`)
writeFileSync('node_modules/.layer-baseline/AtlasView.tsx', baseline)
const session = await openIsolatedBrowser('layer-ownership')
const { page } = session
const pause = () => page.run(`new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))`)
const visible = selector => page.run(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); return !!e && getComputedStyle(e).visibility === 'visible' && getComputedStyle(e).display !== 'none'; })()`)
try {
  await page.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false })
  await page.run(`(async () => { window.__layerOwnership = (await import('/scripts/fixtures/layer-ownership.tsx')).mountLayerOwnership(); })()`)
  for (const surface of ['write', 'revise', 'split', 'canvas', 'atlas']) {
    await page.run(`window.__layerOwnership.render(${JSON.stringify(surface)})`)
    await pause()
    if (surface === 'atlas') await page.wait(() => page.run(`document.querySelector('.atlas-map-image')?.complete && document.querySelector('.atlas-map-image')?.naturalWidth > 0`))
    if (['write', 'revise', 'split'].includes(surface)) assert(await visible('#statusbar'), `${surface}: expected visible stats before inspection`)
    await page.run(`window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyL', ctrlKey: true, altKey: true, shiftKey: true, bubbles: true }))`)
    await page.wait(() => visible('.layout-debug'))
    await page.run(`document.querySelectorAll('.layout-debug input:checked').forEach(input => input.click())`)
    await pause()
    assert.equal(await page.run(`document.querySelectorAll('.layout-debug input:checked').length`), 0)
    assert(await visible('.layout-debug'), `${surface}: layer inspector itself became hidden`)
    assert(await page.run(`Array.from(document.querySelectorAll('[data-layout-layer]')).every(e => getComputedStyle(e).visibility === 'hidden')`), `${surface}: an owned layer still paints`)
    if (['write', 'revise', 'split'].includes(surface)) assert(!(await visible('#statusbar')), `${surface}: stats bar escaped surface layer`)
    if (surface === 'revise' || surface === 'split') {
      const selector = surface === 'revise' ? '.revision-text-viewport' : '.read-only-text-viewport'
      assert.equal(await page.run(`getComputedStyle(document.querySelector(${JSON.stringify(selector)}), '::after').visibility`), 'hidden', `${surface}: glow escaped surface layer`)
    }
    if (surface === 'atlas') {
      assert(!(await visible('.atlas-map-overlay')), 'Atlas panel escaped Side panels')
      assert(!(await visible('.atlas-map-image')), 'Atlas image escaped Workspace surface')
      assert(!(await visible('.canvas-minimap')), 'Atlas minimap escaped Side panels')
    }
    await page.shot(`layers-all-off-${surface}`)
    await page.run(`document.querySelector('.layout-debug [aria-label="Close layer inspector"]').click()`)
    await pause()
    assert(await page.run(`Array.from(document.querySelectorAll('[data-layout-layer]')).every(e => getComputedStyle(e).visibility === 'visible')`), `${surface}: closing inspector failed to restore owners`)
    console.log(`PASS ${surface}: all layers off and visibility restored`)
  }

  // Workspace content and its panels remain independently inspectable.
  await page.run(`document.documentElement.dataset.hiddenLayoutLayers = 'writing'`)
  assert(!(await visible('.atlas-map-image')))
  assert(await visible('.atlas-map-overlay'), 'Hiding map surface also hid its independently owned panel')
  await page.run(`delete document.documentElement.dataset.hiddenLayoutLayers`)

  const shape = () => page.run(`Array.from(document.querySelectorAll('.atlas-map-overlay, .atlas-map-overlay *')).map(e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return [e.tagName, ...[r.x,r.y,r.width,r.height].map(v => Math.round(v * 1000) / 1000), s.color,s.backgroundColor,s.fontSize,s.padding,s.gap,s.borderRight,s.overflowY]; })`)
  for (const collapsed of [false, true]) {
    const snapshots = []
    for (const before of [true, false]) {
      await page.run(`window.__layerOwnership.render('atlas', ${before})`)
      await pause()
      await page.wait(() => page.run(`document.querySelector('.atlas-map-image')?.complete && document.querySelector('.atlas-map-image')?.naturalWidth > 0`))
      if (collapsed) await page.run(`document.querySelector('[title="Collapse Atlas binder"]').click()`)
      await pause()
      snapshots.push(await shape())
    }
    assert.deepEqual(snapshots[1], snapshots[0], `Atlas ${collapsed ? 'collapsed' : 'expanded'} panel changed appearance`)
  }
  assert(await page.run(`document.querySelector('.atlas-map-overlay').classList.contains('panel-frame')`))
  await page.run(`document.querySelector('[title="Expand Atlas binder"]').click()`)
  await pause()
  await page.shot('atlas-reusable-panel')
  console.log('PASS Atlas shared frame: expanded/collapsed baseline geometry and presentation unchanged')
} finally { await session.close() }
