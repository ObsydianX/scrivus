// Isolated browser fixture: never connects to the user's native app or project files.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { openIsolatedBrowser } from './lib/isolated-browser.mjs'

const options = readFileSync('src/components/ProjectModals.tsx', 'utf8')
const start = options.indexOf('export const THEME_OPTIONS')
const themes = [...options.slice(start, options.indexOf('\n]', start)).matchAll(/id: '([^']+)'/g)].map(match => match[1])
const baselineCss = execFileSync('git', ['show', '362f591:src/App.css'], { encoding: 'utf8' })
const session = await openIsolatedBrowser('theme-scaling')
const { page } = session
try {
  await page.run(`(async () => { window.__layoutMatrix = (await import('/scripts/fixtures/layout-matrix.tsx')).mountLayoutMatrix(); })()`)
  const currentCss = await page.run(`document.querySelector('style[data-vite-dev-id$="/src/App.css"]').textContent`)
  const setCss = css => page.run(`document.querySelector('style[data-vite-dev-id$="/src/App.css"]').textContent = ${JSON.stringify(css)}`)
  const variables = () => page.run(`(() => { const s = getComputedStyle(document.documentElement); return Object.fromEntries(Array.from(s).filter(k => k.startsWith('--')).map(k => [k, s.getPropertyValue(k).trim()])); })()`)
  const baseline = {}
  await setCss(baselineCss)
  for (const theme of themes) {
    await page.run(`document.documentElement.dataset.theme = ${JSON.stringify(theme)}`)
    baseline[theme] = await variables()
  }
  await setCss(currentCss)

  const profiles = [
    { name: '100', scale: 1, width: 1920, height: 1080 },
    { name: '125', scale: 1.25, width: 1536, height: 864 },
    { name: '150', scale: 1.5, width: 1280, height: 720 },
    { name: '200', scale: 2, width: 960, height: 540 },
    { name: 'compact', scale: 1, width: 750, height: 600 },
  ]
  const geometry = () => page.run(`(() => { const r = document.querySelector('#editor-wrap').getBoundingClientRect(); return [r.x, r.y, r.width]; })()`)
  const render = async state => {
    await page.run(`(async () => { window.__layoutMatrix.render(${JSON.stringify(state)}); await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))); })()`)
    await page.wait(() => page.run(`!!document.querySelector('#editor-wrap')`))
  }
  const differences = []
  let cases = 0
  for (const profile of profiles) {
    await page.send('Emulation.setDeviceMetricsOverride', { width: profile.width, height: profile.height, deviceScaleFactor: profile.scale, mobile: false })
    for (const theme of themes) {
      await page.run(`document.documentElement.dataset.theme = ${JSON.stringify(theme)}`)
      await render({ width: profile.width })
      const actual = await variables()
      for (const [name, value] of Object.entries(baseline[theme])) {
        if (actual[name] !== value) differences.push({ theme, profile: profile.name, name, before: value, after: actual[name] })
      }
      const original = await geometry()
      await render({ width: profile.width, collapsed: true })
      assert.deepEqual(await geometry(), original, `${theme}/${profile.name}: collapsed panels moved manuscript`)
      await render({ width: profile.width, search: true })
      assert.deepEqual(await geometry(), original, `${theme}/${profile.name}: Search moved manuscript`)
      assert(await page.run(`(() => {
        const text = document.querySelector('#editor-wrap').getBoundingClientRect(), panel = document.querySelector('#search-panel').getBoundingClientRect();
        return text.right <= panel.left && text.left >= 0 && document.documentElement.scrollWidth <= innerWidth;
      })()`), `${theme}/${profile.name}: overlap or document overflow`)
      assert(await page.run(`Array.from(document.querySelectorAll('#search-panel input, #search-panel select')).every(e => {
        const r = e.getBoundingClientRect(), p = document.querySelector('#search-panel').getBoundingClientRect();
        return r.left >= p.left && r.right <= p.right;
      })`), `${theme}/${profile.name}: field overflow`)
      cases++
      if ((theme === 'dark' && profile.name === '100') || (theme === 'softPaperLight' && profile.name === '125') || (theme === 'contrastDark' && profile.name === '200')) {
        await render({ width: profile.width, dialog: true })
        await page.shot(`theme-scaling-${theme}-${profile.name}`)
      }
    }
    console.log(`PASS ${themes.length} themes at ${profile.name}${profile.name === 'compact' ? '' : '% emulated scaling'}`)
  }
  assert.deepEqual(differences, [], 'Existing root theme variables changed from the pre-refactor baseline')
  const report = { themes: themes.length, cases, emulatedScaling: [100, 125, 150, 200], compactWidth: 750, existingRootVariableDifferences: differences, scope: 'Shared frame fixture in an isolated browser; not an OS-level scaling or every-workspace interaction test.' }
  writeFileSync('node_modules/panel-review/theme-scaling-report.json', JSON.stringify(report, null, 2))
  console.log(JSON.stringify(report, null, 2))
} finally { await session.close() }
