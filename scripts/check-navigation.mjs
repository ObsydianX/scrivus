import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync,writeFileSync } from 'node:fs'
import { openIsolatedBrowser } from './lib/isolated-browser.mjs'
mkdirSync('node_modules/.navigation-baseline',{recursive:true})
for(const name of ['AppMenus','CommandPalette','WorkspaceControls','CanvasMinimap','LoreImageButton']) {
  const source=execFileSync('git',['show',`59bce00:src/components/${name}.tsx`],{encoding:'utf8'})
  writeFileSync(`node_modules/.navigation-baseline/${name}.tsx`,"import React from 'react'\n"+source.replace(/from '(\.\.?\/)(.*?)'/g,(_,prefix,path)=>`from '../../src/${prefix==='./'?'components/':''}${path}'`))
}
const session=await openIsolatedBrowser('navigation'),{page}=session
const pause=()=>new Promise(resolve=>setTimeout(resolve,100))
try {
  await page.send('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false})
  await page.wait(()=>page.run(`!!document.querySelector('.app-welcome')`))
  assert.equal(await page.run(`document.querySelector('.welcome-label').textContent`),'No project open')
  assert(await page.run(`Array.from(document.querySelectorAll('.welcome-actions button')).some(e=>e.textContent.includes('Import from Word Doc'))`))
  await page.run(`(async()=>{window.__navigation=(await import('/scripts/fixtures/navigation.tsx')).mountNavigation()})()`)
  const render=async(name,before=false)=>{await page.run(`window.__navigation.render(${JSON.stringify(name)},${before})`);await pause()}
  const snapshot=()=>page.run(`Array.from(document.querySelectorAll('#menubar, #menubar *, dialog[open], dialog[open] *')).map(e=>{const r=e.getBoundingClientRect();return {tag:e.tagName,text:e.children.length?null:e.textContent,title:e.getAttribute('title'),label:e.getAttribute('aria-label'),placeholder:e.getAttribute('placeholder'),disabled:!!e.disabled,rect:[r.x,r.y,r.width,r.height]}})`)
  for(const theme of ['dark','softPaperLight','contrastDark']) {
    await page.run(`document.documentElement.dataset.theme=${JSON.stringify(theme)}`)
    for(const name of ['file-empty','file','edit-empty','edit','project','world','review','review-package','help','controls','minimap','image','palette']) {
      const results=[]
      for(const before of [true,false]) {
        await render(name,before)
        if(name==='palette'){await page.run(`document.querySelector('.command-palette-trigger').click()`);await pause()}
        await page.run(`document.fonts.ready.then(()=>true)`)
        results.push(await snapshot())
      }
      assert.deepEqual(results[1],results[0],`${theme}/${name}: English or geometry changed`)
    }
    console.log(`PASS ${theme}: 13 navigation/shared-control baseline comparisons`)
  }
  await render('edit');await page.run(`Array.from(document.querySelectorAll('button')).find(e=>e.textContent.includes('Preferences...')).click()`)
  assert.deepEqual(await page.run(`window.__navigation.calls`),['Preferences'])
  await render('controls');await page.run(`document.querySelectorAll('.canvas-zoom-dock button').forEach(e=>e.click());document.querySelector('.atlas-view-dock button:last-child').click()`)
  assert.deepEqual(await page.run(`window.__navigation.calls`),['out','in','reset','fit'])
  await render('palette');await page.run(`window.dispatchEvent(new KeyboardEvent('keydown',{key:'k',ctrlKey:true,bubbles:true}))`);await pause()
  await page.run(`(()=>{const e=document.querySelector('.command-palette input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'User');e.dispatchEvent(new Event('input',{bubbles:true}))})()`);await pause()
  assert.equal(await page.run(`document.querySelector('#palette-results strong').textContent`),'User {name} <scene>')
  await page.run(`document.querySelector('.command-palette input').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))`);assert.deepEqual(await page.run(`window.__navigation.calls`),['scene'])
  await render('minimap');await page.run(`document.querySelector('.canvas-minimap svg').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}))`)
  assert.equal(await page.run(`window.__navigation.calls[0].x`),10)
  await page.run(`document.querySelector('.canvas-minimap-toggle').click()`);await pause();assert.equal(await page.run(`document.querySelector('.canvas-minimap-toggle').getAttribute('aria-expanded')`),'false')
  await render('image');await page.run(`document.querySelector('button').click()`);assert.deepEqual(await page.run(`window.__navigation.calls`),['replace'])
  console.log('PASS real welcome screen, menu callbacks, palette keyboard/filtering, view controls, minimap pan/collapse, and literal image labels')
} finally {await session.close()}
