import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { openIsolatedBrowser } from './lib/isolated-browser.mjs'
mkdirSync('node_modules/.property-baseline', { recursive: true })
for (const file of ['MindMapView.tsx','AtlasView.tsx']) {
  const source = execFileSync('git', ['show', `18ee1c5:src/components/${file}`], { encoding:'utf8' })
  writeFileSync(`node_modules/.property-baseline/${file}`, "import React from 'react'\n" + source.replace(/from '(\.\.?\/)(.*?)'/g, (_, prefix, path) => `from '../../src/${prefix === './' ? 'components/' : ''}${path}'`))
}
const oldCSS = execFileSync('git', ['show','18ee1c5:src/App.css'], { encoding:'utf8', maxBuffer: 2e6 })
const session = await openIsolatedBrowser('property-panels')
const { page } = session
const pause = () => new Promise(resolve => setTimeout(resolve, 120))
try {
  await page.run(`(async () => { window.__properties = (await import('/scripts/fixtures/property-panels.tsx')).mountPropertyPanels(); })()`)
  for (const width of [1280,750]) {
    await page.send('Emulation.setDeviceMetricsOverride', { width, height:800, deviceScaleFactor:1, mobile:false })
    for (const state of ['canvas-empty','canvas-node','canvas-edge','atlas-empty','atlas-marker']) {
      const snapshots = []
      for (const before of [true,false]) {
        const surface = state.split('-')[0]
        await page.run(`document.getElementById('property-old-css')?.remove(); ${before ? `var style = document.createElement('style'); style.id='property-old-css'; style.textContent=${JSON.stringify(oldCSS)}; document.head.append(style);` : ''} window.__properties.render(${JSON.stringify(surface)}, ${before})`)
        await pause()
        if (surface === 'atlas') await page.wait(() => page.run(`document.querySelector('.atlas-map-image')?.complete`))
        if (state === 'canvas-node') await page.run(`document.querySelector('.mindmap-node').dispatchEvent(new MouseEvent('contextmenu', {bubbles:true,clientX:300,clientY:300}));`)
        if (state === 'canvas-edge') await page.run(`document.querySelector('.mindmap-edge').dispatchEvent(new PointerEvent('pointerdown', {bubbles:true}));`)
        if (state === 'atlas-marker') await page.run(`document.querySelector('.atlas-marker-list-focus').click()`)
        await pause()
        snapshots.push(await page.run(`(() => { const panel=document.querySelector(${JSON.stringify(surface === 'canvas' ? '.canvas-properties' : '.atlas-place-card')}); return [panel,...panel.querySelectorAll('*')].map(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return {tag:e.tagName,rect:[r.x,r.y,r.width,r.height],style:Object.fromEntries(['display','position','grid-template-columns','gap','padding','border','border-radius','background-color','color','box-shadow','overflow-x','overflow-y','pointer-events','z-index'].map(k=>[k,s.getPropertyValue(k)]))};}); })()`))
        if (!state.endsWith('empty')) assert(await page.run(`!!document.querySelector('.panel-frame-properties.has-selection') || ${before}`), `${state}: selection missing`)
      }
      assert.deepEqual(snapshots[1],snapshots[0], `${state} ${width}: property presentation changed`)
      await page.run(`document.documentElement.dataset.hiddenLayoutLayers='panels'`)
      assert.equal(await page.run(`getComputedStyle(document.querySelector('.panel-frame-properties')).visibility`),'hidden')
      await page.run(`delete document.documentElement.dataset.hiddenLayoutLayers`)
      console.log(`PASS ${state} ${width}px: baseline presentation and panel ownership`)
    }
  }
} finally { await session.close() }
