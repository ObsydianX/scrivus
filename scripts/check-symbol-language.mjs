import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

async function load(entry, testLanguage) {
  const result = await build({ entryPoints: [entry], bundle: true, platform: 'node', format: 'esm', write: false,
    define: { 'import.meta.env': JSON.stringify(testLanguage ? { VITE_SCRIVUS_TEST_LANGUAGE: testLanguage } : {}) } })
  return import('data:text/javascript;base64,' + Buffer.from(result.outputFiles[0].text).toString('base64'))
}
const { en } = await load('src/localization/en.ts')
const { createSymbolCatalog, symbolizeMessage } = await load('src/localization/symbols.ts')
const original = JSON.stringify(en)
const pack = createSymbolCatalog(en)
const tokenPattern = /(\{\{[^{}]*\}\}|(?<!\{)\{\w+\}(?!\}))/g
const tokens = value => value.match(tokenPattern) ?? []
assert.deepEqual(Object.keys(pack), Object.keys(en))
let forms = 0
for (const [key, value] of Object.entries(en)) {
  const variants = typeof value === 'string' ? { text: value } : value
  const masked = typeof pack[key] === 'string' ? { text: pack[key] } : pack[key]
  assert.deepEqual(Object.keys(masked), Object.keys(variants))
  for (const [form, text] of Object.entries(variants)) {
    assert.deepEqual(tokens(masked[form]), tokens(text), `${key}/${form}: placeholders changed`)
    assert.equal(masked[form].replace(tokenPattern, '').replace(/[@#$%&^*!~+=?\s]/g, ''), '', `${key}/${form}: unmasked text or unsafe punctuation`)
    assert.deepEqual(masked[form].match(/\s/g), text.match(/\s/g), `${key}/${form}: whitespace changed`)
    forms++
  }
}
assert.equal(JSON.stringify(en), original)
assert.deepEqual(createSymbolCatalog(en), pack)
assert.equal(symbolizeMessage('{name} {{Gold * 2}}\n{count}'), '{name} {{Gold * 2}}\n{count}')
const english = await load('src/localization/index.ts')
assert.equal(english.symbolLanguageEnabled, false)
assert.equal(english.t('dialogs.trash.title'), en['dialogs.trash.title'])
const invalid = await load('src/localization/index.ts', 'unknown')
assert.equal(invalid.symbolLanguageEnabled, false)
const symbols = await load('src/localization/index.ts', 'symbols')
assert.equal(symbols.symbolLanguageEnabled, true)
assert.equal(symbols.defaultLocale, 'en')
assert.equal(symbols.formatNumber(1234.5), '1,234.5')
assert.equal(symbols.t('dialogs.trash.title'), pack['dialogs.trash.title'])
const name = 'USER {name} <literal> & name'
assert(symbols.t('dialogs.trash.body', { name }).includes(name))
for (const count of [0,1,2]) {
  assert.equal(symbols.t('fnr.replacedCount', { count }), pack['fnr.replacedCount'][count === 1 ? 'one' : 'other'].replace('{count}', String(count)))
}
const rich = symbols.richText('dialogs.trash.body', { name: createElement('strong', { key: 'name' }, name) })
const html = renderToStaticMarkup(createElement('p', null, ...rich))
assert(html.includes('<strong>USER {name} &lt;literal&gt; &amp; name</strong>'))
assert(!html.includes('will be moved'))
console.log(`PASS symbol language: ${Object.keys(pack).length} keys, ${forms} forms; placeholders/examples, literal values, rich text, plural selection, safe symbols, deterministic generation, and English default`)
