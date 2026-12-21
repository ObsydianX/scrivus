import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync,writeFileSync } from 'node:fs'
import { openIsolatedBrowser } from './lib/isolated-browser.mjs'
mkdirSync('node_modules/.workspace-l10n-baseline',{recursive:true})
for(const name of ['BinderSidebar','InspectorPanel','EditorChrome','SearchReplacePanels','RevisionView']){
 const source=execFileSync('git',['show',`15dc8cb:src/components/${name}.tsx`],{encoding:'utf8'})
 writeFileSync(`node_modules/.workspace-l10n-baseline/${name}.tsx`,"import React from 'react'\n"+source.replace(/from '(\.\.?\/)(.*?)'/g,(_,prefix,path)=>`from '../../src/${prefix==='./'?'components/':''}${path}'`))
}
const session=await openIsolatedBrowser('workspace-localization'),{page}=session
const pause=()=>new Promise(resolve=>setTimeout(resolve,100))
try{
 await page.send('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false})
 const cases=await page.run(`(async()=>{const m=await import('/scripts/fixtures/workspace-localization.tsx');window.__workspaceL10n=m.mountWorkspaceLocalization();return m.workspaceLocalizationCases})()`)
 const render=async(name,before=false)=>{await page.run(`window.__workspaceL10n.render(${JSON.stringify(name)},${before})`);await pause();if(name==='inspector-notes'){await page.run(`Array.from(document.querySelectorAll('button')).find(b=>b.textContent==='Notes').click()`);await pause()}await page.run(`document.fonts.ready.then(()=>true)`)}
 const snapshot=()=>page.run(`Array.from(document.querySelectorAll('#app, #app *')).map(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return{tag:e.tagName,text:e.children.length?null:e.textContent,title:e.getAttribute('title'),aria:e.getAttribute('aria-label'),placeholder:e.getAttribute('placeholder'),rect:[r.x,r.y,r.width,r.height],style:[s.color,s.backgroundColor,s.padding,s.display,s.position,s.border]}})`)
 let maxRounding=0
 for(const theme of ['dark','softPaperLight','contrastDark']){
  await page.run(`document.documentElement.dataset.theme=${JSON.stringify(theme)}`)
  for(const name of cases){await render(name,true);const before=await snapshot();await render(name);const after=await snapshot();assert.equal(after.length,before.length,`${name}: DOM structure changed`);for(let i=0;i<before.length;i++){const deltas=before[i].rect.map((v,k)=>Math.abs(v-after[i].rect[k]));assert(deltas.every(v=>v<=.1),`${name}/${theme}: geometry changed at ${i}: ${deltas}`);maxRounding=Math.max(maxRounding,...deltas);after[i].rect=before[i].rect}assert.deepEqual(after,before,`${name}/${theme}: English or styling changed`)}
  console.log(`PASS ${cases.length} workspace states in ${theme}: English, controls, DOM, styles and geometry (text rounding <= 0.1px)`)
 }
 await render('binder');await page.run(`document.querySelector('button[title="Search project"]').click()`);assert.deepEqual(await page.run(`window.__workspaceL10n.calls`),['search'])
 await render('search');await page.run(`document.querySelector('.search-result').click()`);assert.deepEqual(await page.run(`window.__workspaceL10n.calls`),[['result',3]])
 await render('replace');await page.run(`Array.from(document.querySelectorAll('button')).find(b=>b.textContent==='Replace All').click()`);assert.deepEqual(await page.run(`window.__workspaceL10n.calls`),['all'])
 console.log(`PASS workspace callback routing; maximum observed text rounding ${maxRounding}px`)
}finally{await session.close()}
