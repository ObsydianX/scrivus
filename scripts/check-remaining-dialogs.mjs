import assert from 'node:assert/strict'
import { openIsolatedBrowser } from './lib/isolated-browser.mjs'
const session=await openIsolatedBrowser('remaining-dialogs'),{page}=session
const pause=()=>new Promise(resolve=>setTimeout(resolve,120))
try {
  await page.send('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false})
  await page.run(`(async()=>{window.__remaining=(await import('/scripts/fixtures/remaining-dialogs.tsx')).mountRemainingDialogs()})()`)
  const render=async name=>{await page.run(`window.__remaining.render(${JSON.stringify(name)})`);await pause()}
  const text=()=>page.run(`(document.querySelector('dialog[open]')??document.querySelector('.modal-overlay'))?.innerText??''`)
  const click=label=>page.run(`Array.from((document.querySelector('dialog[open]')??document.querySelector('.modal-overlay')??document).querySelectorAll('button')).find(e=>e.textContent.trim()===${JSON.stringify(label)})?.click()`)
  for(const theme of ['dark','softPaperLight','contrastDark']) {
    await page.run(`document.documentElement.dataset.theme=${JSON.stringify(theme)}`)
    for(const [state,expected] of [['draft-diff','+1 word'],['draft-same','Select two different drafts to compare.'],['draft-identical','These drafts have identical text.']]) {
      await render(state);assert((await text()).includes(expected));assert((await text()).includes('User {name} <entry>'))
      await page.run(`document.querySelector('[aria-label="Swap drafts"]').click()`)
      assert.deepEqual(await page.run(`window.__remaining.calls`),[['left',state==='draft-same'?0:1],['right',0]])
    }
    for(const [state,expected] of [['word-loading','Counting manuscript words…'],['word-failed','Could not read the manuscript for the word cloud.'],['word-empty','No words found in this manuscript.'],['word-hidden','All words are hidden.']]) {
      await render(state);await page.wait(async()=> (await text()).includes(expected))
    }
    await render('word-loaded');await page.wait(()=>page.run(`!!document.querySelector('[aria-label="example, 1 occurrence"]')`))
    await page.run(`document.querySelector('[aria-label="example, 1 occurrence"]').click()`);await pause()
    assert.equal(await page.run(`document.querySelector('.lorebook-backlink-repeat').getAttribute('aria-label')`),'1 occurrence')
    await page.run(`document.querySelector('.lorebook-backlink').click()`)
    assert(await page.run(`window.__remaining.calls.some(c=>Array.isArray(c)&&c[0]==='scene'&&c[1]===3&&c[2]===0)`))
    await render('word-restore');await page.wait(()=>page.run(`!!document.querySelector('[aria-label="Hidden Words"]:not(:disabled)')`))
    await page.run(`document.querySelector('[aria-label="Hidden Words"]').click()`);await pause()
    await page.run(`document.querySelector('[aria-label="Restore second"]').click()`);assert(await page.run(`window.__remaining.calls.some(c=>Array.isArray(c)&&c[0]==='hidden'&&c[1]==='second'&&c[2]===false)`))
    for(const [state,expected] of [['lore-empty','Create a Lore Book category'],['lore-no-scenes','No manuscript scenes yet.'],['lore-unmentioned','No entries from'],['lore-populated','1 entry in “User {name} <entry>” has no manuscript mentions.']]) {
      await render(state);assert((await text()).includes(expected))
      if(state==='lore-populated')assert.equal(await page.run(`document.querySelector('.lore-presence-dot').title`),'User {name} <entry> — User chapter\n1 mention in 1 scene')
    }
    for(const state of ['atlas-import','atlas-large','atlas-replace','atlas-mismatch','atlas-delete','atlas-busy']) {
      await render(state)
      const action=state==='atlas-delete'?'Delete active map':state.includes('replace')||state.includes('mismatch')?'Replace map image':'Import map'
      await page.run(`document.querySelector('button[title=${JSON.stringify(action)}]').click()`);await pause()
      assert((await text()).includes(state==='atlas-delete'?'Delete Atlas Map':action==='Replace map image'?'Replace Atlas Map Image':'Import Atlas Map'))
      if(state==='atlas-large')assert((await text()).includes('Import Anyway'))
      if(state==='atlas-mismatch')assert(await page.run(`Array.from(document.querySelectorAll('.modal-footer button')).find(e=>e.textContent==='Replace').disabled`))
      if(state==='atlas-import'){await click('Import');assert(await page.run(`window.__remaining.calls.includes('import')`))}
      if(state==='atlas-replace'){await click('Replace');assert(await page.run(`window.__remaining.calls.includes('replace')`))}
      if(state==='atlas-delete'){await click('Delete Map');assert(await page.run(`window.__remaining.calls.includes('delete')`))}
      if(state==='atlas-busy'){await click('Import');await pause();assert((await text()).includes('Importing...'))}
    }
    console.log(`PASS ${theme}: Draft Comparison, Word Cloud, Lore Presence and Atlas dialog states/actions`)
  }
} finally {await session.close()}
