import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

const result = await build({ entryPoints: ['src/localization/index.ts'], bundle: true, platform: 'node', format: 'esm', write: false })
const { t, richText, defaultLocale, formatNumber, formatDate, formatTime, formatDateTime, selectPluralMessage } = await import('data:text/javascript;base64,' + Buffer.from(result.outputFiles[0].text).toString('base64'))
assert.equal(defaultLocale, 'en')
assert.equal(formatNumber(1234.5), '1,234.5')
assert.equal(formatNumber(1.25, { style: 'percent' }), '125%')
const date = new Date('2026-12-21T12:34:56Z')
assert.equal(formatDate(date, { timeZone: 'UTC' }), '12/21/2026')
assert.equal(formatTime(date, { timeZone: 'UTC', hour12: false }), '12:34:56')
assert.equal(formatDateTime(date, { timeZone: 'UTC' }), '12/21/2026, 12:34:56 PM')
const forms = { zero: 'zero', one: 'one', two: 'two', few: 'few', many: 'many', other: 'other' }
for (const [count, expected] of [[0,'zero'],[1,'one'],[2,'two'],[3,'few'],[11,'many'],[100,'other']]) assert.equal(selectPluralMessage(forms, count, 'ar'), expected)
assert.equal(selectPluralMessage({ other: 'fallback' }, 2, 'ar'), 'fallback')
assert.throws(() => selectPluralMessage(forms, Infinity), /finite count/)
const navigationBuild = await build({ entryPoints: ['src/navigationLabels.ts'], bundle: true, platform: 'node', format: 'esm', write: false })
const { workspaceLabel } = await import('data:text/javascript;base64,' + Buffer.from(navigationBuild.outputFiles[0].text).toString('base64'))
for (const [id, label] of Object.entries({ editor: 'Write', revision: 'Revise', outline: 'Outline', lorebook: 'Lore', mindmap: 'Canvas', atlas: 'Atlas' })) assert.equal(workspaceLabel(id), label)
assert.equal(t('navigation.palette.sceneDetail', { chapter: 'User {name}', synopsis: '<literal synopsis>' }), 'User {name} · Scene · <literal synopsis>')
assert.equal(t('navigation.workspaces.dock', { name: 'Lore' }), 'Lore (floating, Shift-click to dock)')
const labelsBuild = await build({ entryPoints: ['src/displayLabels.ts'], bundle: true, platform: 'node', format: 'esm', write: false })
const { loreFieldTypeLabel, backupReasonLabel } = await import('data:text/javascript;base64,' + Buffer.from(labelsBuild.outputFiles[0].text).toString('base64'))
for (const type of ['field','textarea','list','selection','multi-selection','derived','child-of','image','header','divider']) assert.equal(loreFieldTypeLabel(type), type)
for (const reason of ['open','auto','manual','pre-restore','compile','close']) assert.equal(backupReasonLabel(reason), reason)
assert.equal(loreFieldTypeLabel('unknown-field'), 'unknown-field')
assert.equal(backupReasonLabel('unknown-reason'), 'unknown-reason')
const catalogBuild = await build({ entryPoints: ['src/localization/en.ts'], bundle: true, platform: 'node', format: 'esm', write: false })
const { en } = await import('data:text/javascript;base64,' + Buffer.from(catalogBuild.outputFiles[0].text).toString('base64'))
for (const [key, value] of Object.entries(en)) {
  for (const count of [1, 2]) {
    const text = typeof value === 'string' ? value : value[count === 1 ? 'one' : 'other']
    const params = Object.fromEntries([...text.matchAll(/\{(\w+)\}/g)].map(match => [match[1], 'Example']))
    params.count = count
    assert.equal(typeof t(key, params), 'string', `Catalog message failed: ${key}`)
  }
}
assert.equal(t('menus.duplicateCount', { count: 3 }), 'Duplicate 3 items')
assert.equal(t('menus.trashCount', { count: 1 }), 'Move to Trash')
assert.equal(t('dialogs.draftComparison.addedCount', { count: 1, amount: '1' }), '+1 word')
assert.equal(t('dialogs.wordCloud.wordOccurrences', { word: 'User {name}', count: 2, amount: '2' }), 'User {name}, 2 occurrences')
for (const mentions of [1, 2]) for (const scenes of [1, 2]) {
  assert.equal(t(scenes === 1 ? 'dialogs.lorePresence.oneScene' : 'dialogs.lorePresence.manyScenes', { name: 'Entry', chapter: 'Chapter', count: mentions, amount: String(mentions), scenes }), `Entry — Chapter\n${mentions} ${mentions === 1 ? 'mention' : 'mentions'} in ${scenes} ${scenes === 1 ? 'scene' : 'scenes'}`)
}
assert.equal(t('dialogs.trash.title'), 'Move to trash?')
assert.equal(t('dialogs.trash.body', { name: 'My {name} manuscript' }), 'My {name} manuscript will be moved to the trash.')
for (const count of [0, 1, 2, 50]) assert.equal(t('dialogs.bulkRename.confirm', { count }), `Rename ${count} ${count === 1 ? 'item' : 'items'}`)
assert.throws(() => t('dialogs.bulkRename.confirm'), /requires a finite count/)
assert.throws(() => t('dialogs.bulkRename.confirm', { count: NaN }), /requires a finite count/)
assert.throws(() => t('dialogs.trash.body'), /requires name/)
const name = '<img src=x onerror=alert(1)> & {name}'
const output = renderToStaticMarkup(createElement('p', null, ...richText('dialogs.trash.body', { name: createElement('strong', { key:'name' }, name) })))
assert.equal(output, '<p><strong>&lt;img src=x onerror=alert(1)&gt; &amp; {name}</strong> will be moved to the trash.</p>')
assert.equal(t('dialogs.deleteManuscript.body', { name: 'Example' }), "Example will be removed from this project's manuscript list. Its scenes and folders will be moved to Trash.")
console.log('PASS English default, complete messages, plural forms, missing parameters, literal user content, and safe rich-text interpolation')
