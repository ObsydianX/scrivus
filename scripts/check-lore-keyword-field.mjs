import { openIsolatedBrowser } from './lib/isolated-browser.mjs'
const session = await openIsolatedBrowser('lore-keywords')
try {
  const {page}=session
  await page.send('Emulation.setDeviceMetricsOverride',{width:1200,height:1000,deviceScaleFactor:1,mobile:false})
  await page.run(`(async()=>{const m=await import('/scripts/fixtures/lore-keyword-check.tsx');m.mount()})()`)
  await page.wait(()=>page.run(`document.querySelectorAll('.lore-keyword-auto').length===9`))
  await page.shot('lore-keywords-adam')
  console.log(await page.run(`JSON.stringify(Array.from(document.querySelectorAll('.lore-keyword-auto')).map(b=>({text:b.textContent,on:b.getAttribute('aria-pressed')})))`))
} finally {await session.close()}
