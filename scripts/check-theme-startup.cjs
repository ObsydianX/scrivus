const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const vm = require('node:vm')

const source = readFileSync('src/components/ProjectModals.tsx', 'utf8')
const start = source.indexOf('export const THEME_OPTIONS')
const themeSection = source.slice(start, source.indexOf('\n]', start))
const themes = [...themeSection.matchAll(/id: '([^']+)'/g)].map(match => match[1])
assert.equal(themes.length, 20)
const boot = readFileSync('public/theme-boot.js', 'utf8')
function run(settings, unavailable = false) {
  const document = { documentElement: { dataset: {} } }
  vm.runInNewContext(boot, { document, localStorage: { getItem() { if (unavailable) throw Error('Unavailable'); return settings } } })
  return document.documentElement.dataset.theme
}
for (const theme of themes) assert.equal(run(JSON.stringify({ theme })), theme, `${theme} must apply before React starts`)
for (const settings of ['{}', 'null', '[]', '{bad', JSON.stringify({ theme: 'missing' })]) assert.equal(run(settings), 'dark')
assert.equal(run(null, true), 'dark')
console.log('PASS first-paint startup selection for all 20 themes and invalid/unavailable storage fallbacks')
