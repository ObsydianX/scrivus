import assert from 'node:assert/strict'
import { openIsolatedBrowser } from './lib/isolated-browser.mjs'
const previous = process.env.VITE_SCRIVUS_TEST_LANGUAGE
process.env.VITE_SCRIVUS_TEST_LANGUAGE = 'symbols'
const session = await openIsolatedBrowser('symbol-language')
const { page } = session
const pause = () => new Promise(resolve => setTimeout(resolve, 150))
const masked = value => /^[\s@#$%&^*!~+=?]+$/.test(value)
try {
  await page.wait(() => page.run(`!!document.querySelector('.app-welcome')`))
  assert(await page.run(`(async()=> (await import('/src/localization/index.ts')).symbolLanguageEnabled)()`))
  assert(masked(await page.run(`document.querySelector('.welcome-label').textContent`)))
  assert(await page.run(`Array.from(document.querySelectorAll('.welcome-actions button')).every(e=>!/[A-Za-z]/.test(e.textContent))`))
  // Open Preferences through the unmodified Ctrl+P shortcut label in Edit.
  await page.run(`document.querySelectorAll('.menu-item > button')[1].click()`); await pause()
  await page.run(`Array.from(document.querySelectorAll('.menu-shortcut')).find(e=>e.textContent==='Ctrl+P').closest('button').click()`); await pause()
  assert(masked(await page.run(`document.querySelector('.modal-title').textContent`)))
  await page.run(`document.querySelectorAll('.modal-tabs button')[1].click()`); await pause()
  assert(await page.run(`Array.from(document.querySelectorAll('.theme-option')).every(e=>!/[A-Za-z]/.test(e.textContent))`))
  await page.run(`(async()=>{window.__symbols=(await import('/scripts/fixtures/symbol-language.tsx')).mountSymbolLanguage()})()`); await pause()
  assert.equal(await page.run(`document.querySelector('.workspace-view-controls > span').textContent`), '125%')
  await page.run(`document.querySelectorAll('.workspace-view-controls button').forEach(b=>b.click())`)
  assert.deepEqual(await page.run(`window.__symbols.calls`), ['out','in','reset','fit'])
  await page.run(`window.dispatchEvent(new KeyboardEvent('keydown',{key:'k',ctrlKey:true,bubbles:true}))`); await pause()
  assert(masked(await page.run(`document.querySelector('.command-palette input').placeholder`)))
  assert.equal(await page.run(`document.querySelector('#palette-results strong').textContent`), 'USER_SCENE')
  await page.run(`document.querySelector('.command-palette input').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))`)
  assert(await page.run(`window.__symbols.calls.includes('scene')`))
  console.log('PASS symbol UI: real welcome/menu/preferences/theme labels, cached startup labels, preserved user text and zoom, control callbacks and palette keyboard actions')
} finally {
  await session.close()
  if (previous === undefined) delete process.env.VITE_SCRIVUS_TEST_LANGUAGE
  else process.env.VITE_SCRIVUS_TEST_LANGUAGE = previous
}
