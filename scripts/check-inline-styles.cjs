const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const ts = require('typescript')

for (const name of ['CompileModal', 'ConfirmModals', 'ProjectModals', 'LoreEditorModals', 'ContextMenus', 'ProjectVariablesPanel']) {
  const path = `src/components/${name}.tsx`
  const file = ts.createSourceFile(path, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  let runtimeStyles = 0
  function visit(node) {
    if (ts.isJsxAttribute(node) && node.name.text === 'style') {
      runtimeStyles++
      const expression = node.initializer?.expression
      if (expression && ts.isObjectLiteralExpression(expression)) {
        for (const property of expression.properties) {
          if (!ts.isPropertyAssignment(property)) continue
          const value = property.initializer
          assert(!ts.isStringLiteral(value) && !ts.isNumericLiteral(value), `${path}: fixed ${property.name.getText(file)} belongs in App.css`)
        }
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(file)
  console.log(`PASS ${name}: no fixed inline properties; ${runtimeStyles} runtime style inputs`)
}
