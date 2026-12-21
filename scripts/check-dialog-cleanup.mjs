import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync,writeFileSync } from 'node:fs'
import { openIsolatedBrowser } from './lib/isolated-browser.mjs'
mkdirSync('node_modules/.cleanup-baseline',{recursive:true})
for(const file of ['ProjectModals','LoreEditorModals','ContextMenus']) {
  const source=execFileSync('git',['show',`2b3a1b8:src/components/${file}.tsx`],{encoding:'utf8'})
  writeFileSync(`node_modules/.cleanup-baseline/${file}.tsx`,"import React from 'react'\n"+source.replace(/from '(\.\.?\/)(.*?)'/g,(_,prefix,path)=>`from '../../src/${prefix==='./'?'components/':''}${path}'`))
}
const session=await openIsolatedBrowser('dialog-cleanup'),{page}=session
const pause=()=>new Promise(resolve=>setTimeout(resolve,100))
try {
  await page.send('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false})
  const cases=await page.run(`(async()=>{const m=await import('/scripts/fixtures/dialog-cleanup.tsx');window.__cleanup=m.mountDialogCleanup();return m.cleanupCases})()`)
  for(const theme of ['dark','softPaperLight','contrastDark']) {
    await page.run(`document.documentElement.dataset.theme=${JSON.stringify(theme)}`)
    for(const name of cases) {
      const snapshots=[]
      for(const before of [true,false]) {
        await page.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:0,y:0})
        await page.run(`window.__cleanup.render(${JSON.stringify(name)},${before})`);await pause()
        if(name==='preferences-themes') await page.run(`Array.from(document.querySelectorAll('button')).find(e=>e.textContent==='Themes').click()`)
        if(name==='lore-add')await page.run(`Array.from(document.querySelectorAll('button')).find(e=>e.textContent.includes('Add element')).click()`)
        if(name==='styles-no-indent')await page.run(`document.querySelector('input[type=checkbox]').click()`)
        if(name.endsWith('hover')) {
          const point=await page.run(`(()=>{const r=Array.from(document.querySelectorAll('button')).find(e=>e.textContent.trim()==='Delete').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`)
          await page.send('Input.dispatchMouseEvent',{type:'mouseMoved',...point})
        }
        await pause();await page.run(`document.fonts.ready.then(()=>true)`)
        snapshots.push(await page.run(`Array.from(document.querySelectorAll('[data-overlay-layer], [data-overlay-layer] *')).map(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return {tag:e.tagName,text:e.childNodes.length===1&&e.firstChild.nodeType===3?e.textContent:null,title:e.getAttribute('title'),label:e.getAttribute('aria-label'),placeholder:e.getAttribute('placeholder'),rect:[r.x,r.y,r.width,r.height],styles:Object.fromEntries(['color','background-color','border','padding','opacity','display','visibility','position','text-indent'].map(k=>[k,s.getPropertyValue(k)]))}})`))
      }
      assert(snapshots[0].length>0,`${name}: missing fixture`)
      assert.deepEqual(snapshots[1],snapshots[0],`${name}/${theme}: changed English or presentation`)
    }
    console.log(`PASS ${cases.length} dialog/menu cases in ${theme}: English, geometry, styling and accessibility text`)
  }
} finally {await session.close()}
