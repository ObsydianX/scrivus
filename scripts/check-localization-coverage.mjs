import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import ts from 'typescript'
import { build } from 'esbuild'

const result = await build({ entryPoints: ['src/localization/en.ts'], bundle: true, platform: 'node', format: 'esm', write: false })
const { en } = await import('data:text/javascript;base64,' + Buffer.from(result.outputFiles[0].text).toString('base64'))
const files = [...readdirSync('src').filter(n => /\.tsx?$/.test(n)).map(n => 'src/' + n), ...readdirSync('src/components').filter(n => /\.tsx?$/.test(n)).map(n => 'src/components/' + n)].filter(n => !n.endsWith('.d.ts'))
const failures = []
let messages = 0
const humanAttributes = new Set(['title', 'label', 'aria-label', 'ariaLabel', 'placeholder', 'alt', 'fitLabel', 'detail', 'sceneTitle'])
// Brand and keyboard names are identifiers, not translatable app prose.
const fixedDisplay = new Set(['Scrivus', 'Ctrl K', 'Esc'])
const hasWords = text => /[A-Za-z]/.test(text) && !fixedDisplay.has(text)
for (const file of files) {
  const source = readFileSync(file, 'utf8')
  const ast = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS)
  const raw = node => node.getText(ast)
  const fail = (node, message) => failures.push(`${file}:${ast.getLineAndCharacterOfPosition(node.getStart(ast)).line + 1}: ${message}`)
  function checkDisplay(node) {
    if (!node) return
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) { if (hasWords(node.text)) fail(node, `unlocalized display text ${JSON.stringify(node.text)}`); return }
    if (ts.isConditionalExpression(node)) { checkDisplay(node.whenTrue); checkDisplay(node.whenFalse); return }
    if (ts.isParenthesizedExpression(node)) { checkDisplay(node.expression); return }
    if (ts.isTemplateExpression(node)) { if (hasWords(node.head.text) || node.templateSpans.some(s => hasWords(s.literal.text))) fail(node, 'unlocalized display template'); return }
    if (ts.isBinaryExpression(node) && [ts.SyntaxKind.PlusToken, ts.SyntaxKind.BarBarToken, ts.SyntaxKind.QuestionQuestionToken].includes(node.operatorToken.kind)) { checkDisplay(node.left); checkDisplay(node.right) }
  }
  function keys(node) {
    if (ts.isStringLiteral(node)) return [node.text]
    if (ts.isConditionalExpression(node)) return [...keys(node.whenTrue), ...keys(node.whenFalse)]
    return [] // Typed key maps are checked by TypeScript and catalog tests.
  }
  function visit(node) {
    if (ts.isJsxText(node) && hasWords(node.text.trim())) fail(node, 'unlocalized JSX text')
    if (ts.isJsxAttribute(node) && humanAttributes.has(raw(node.name)) && node.initializer) checkDisplay(ts.isJsxExpression(node.initializer) ? node.initializer.expression : node.initializer)
    if (ts.isJsxAttribute(node) && ['id', 'className', 'key', 'role', 'type', 'layer', 'variant', 'value', 'aria-current', 'aria-keyshortcuts'].includes(raw(node.name))) {
      const protect = child => {
        if (ts.isCallExpression(child) && ['t', 'richText'].includes(raw(child.expression))) fail(child, `machine attribute ${raw(node.name)} must not depend on translated text`)
        ts.forEachChild(child, protect)
      }
      ts.forEachChild(node, protect)
    }
    if (ts.isCallExpression(node) && ['t', 'richText'].includes(raw(node.expression)) && node.arguments[0]) {
      for (const key of keys(node.arguments[0])) {
        assert(Object.hasOwn(en, key), `${file}: unknown message key ${key}`)
        const entry = en[key], variants = typeof entry === 'string' ? [entry] : Object.values(entry)
        const required = new Set(variants.flatMap(text => [...text.matchAll(/(?<!\{)\{(\w+)\}(?!\})/g)].map(m => m[1])))
        if (typeof entry !== 'string') required.add('count')
        const params = node.arguments[1]
        if (params && !ts.isObjectLiteralExpression(params)) continue
        const supplied = new Set(params?.properties.map(p => p.name ? p.name.getText(ast).replace(/^['"]|['"]$/g, '') : '') ?? [])
        if (params?.properties.some(ts.isSpreadAssignment)) continue
        for (const name of required) if (!supplied.has(name)) fail(node, `${key} requires placeholder ${name}`)
        messages++
      }
    }
    if (ts.isCallExpression(node) && ['showMessage', 'setFnrStatus', 'setSaveLabel'].includes(raw(node.expression))) node.arguments.slice(0, raw(node.expression) === 'showMessage' ? 2 : 1).forEach(checkDisplay)
    if (ts.isNewExpression(node) && raw(node.expression) === 'Error' && node.arguments?.[0]) checkDisplay(node.arguments[0])
    ts.forEachChild(node, visit)
  }
  visit(ast)
}
assert.equal(failures.length, 0, '\n' + failures.join('\n'))
console.log(`PASS localization coverage: ${files.length} source files; ${messages} statically keyed message calls; JSX, display attributes, message/error sinks and placeholder requirements`)
