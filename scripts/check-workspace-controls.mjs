// Requires a project open in the development app; the fixture never saves project data.
import assert from 'node:assert/strict'
import { connectScrivus } from './lib/scrivus-webview.mjs'

const page = await connectScrivus()
try {
  await page.run(`(async () => {
    const resource = part => performance.getEntriesByType('resource').find(e => e.name.includes(part))?.name;
    const R = await import(resource('/react.js?v=') ?? '/node_modules/.vite/deps/react.js');
    const Client = await import(resource('/react-dom_client.js?v=') ?? '/node_modules/.vite/deps/react-dom_client.js');
    const { WorkspaceViewControls, WorkspaceField, WorkspaceHeader } = await import('/src/components/WorkspaceControls.tsx');
    const h = R.createElement ?? R.default.createElement;
    const createRoot = Client.createRoot ?? Client.default.createRoot;
    const mount = document.createElement('div'); mount.id = 'workspace-controls-qa';
    document.querySelector('#app').append(mount);
    const root = createRoot(mount), calls = [];
    const render = disabled => root.render(h('section', null,
      h(WorkspaceHeader, null, 'Properties'),
      h(WorkspaceField, { label: 'Scene', className: 'mindmap-field' }, h('input', { defaultValue: 'Example' })),
      h(WorkspaceViewControls, {
        className: 'canvas-zoom-dock', buttonClassName: 'mindmap-tool-btn', label: 'QA view controls',
        zoom: 1.056, fitLabel: 'Fit selection', fitDisabled: disabled,
        onZoomOut: () => calls.push('out'), onZoomIn: () => calls.push('in'),
        onReset: () => calls.push('reset'), onFit: () => calls.push('fit'),
      })));
    window.__workspaceControlsQA = { root, mount, calls, render }; render(true);
  })()`)
  await page.wait(() => page.run(`!!document.querySelector('#workspace-controls-qa input')`))
  assert.equal(await page.run(`document.querySelector('#workspace-controls-qa input').labels[0].textContent`), 'Scene')
  assert.equal(await page.run(`document.querySelector('#workspace-controls-qa [role=toolbar] > span').textContent`), '106%')
  await page.run(`document.querySelectorAll('#workspace-controls-qa button').forEach(button => button.click())`)
  assert.deepEqual(await page.run('window.__workspaceControlsQA.calls'), ['out', 'in', 'reset'])
  await page.run('window.__workspaceControlsQA.render(false)')
  await page.wait(() => page.run(`!document.querySelector('#workspace-controls-qa button:last-child').disabled`))
  await page.run(`document.querySelector('#workspace-controls-qa button:last-child').click()`)
  assert.deepEqual(await page.run('window.__workspaceControlsQA.calls'), ['out', 'in', 'reset', 'fit'])
  await page.run('window.__workspaceControlsQA.root.unmount(); window.__workspaceControlsQA.mount.remove(); delete window.__workspaceControlsQA')
  console.log('PASS callback routing, disabled Fit, zoom display, and implicit field labels')

  for (const [label, workspace] of [['Lore', 'lorebook'], ['Canvas', 'mindmap'], ['Atlas', 'atlas']]) {
    await page.run(`document.querySelector('.workspace-navigation button[title^=${label}]').click()`)
    await page.wait(() => page.run(`document.querySelector('#app').dataset.workspace === '${workspace}'`))
    await page.shot(`workspace-after-${label.toLowerCase()}`)
  }
} finally {
  await page.run(`if (window.__workspaceControlsQA) {
    window.__workspaceControlsQA.root.unmount(); window.__workspaceControlsQA.mount.remove(); delete window.__workspaceControlsQA;
  }
  document.querySelector('.workspace-navigation button[title^=Write]')?.click();`)
  page.close()
}
