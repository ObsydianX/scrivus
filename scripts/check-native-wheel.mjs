import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import ts from 'typescript'
const require=createRequire(import.meta.url)
let JSDOM
try {({JSDOM}=require('jsdom'))} catch {({JSDOM}=require('../node_modules/.security-deps/node_modules/jsdom'))}
const dom=new JSDOM('<div id="root"></div>')
for(const key of ['window','document','Element','HTMLElement','Node'])globalThis[key]=dom.window[key]
globalThis.IS_REACT_ACT_ENVIRONMENT=true
const React=require('react')
const {createRoot}=require('react-dom/client')
const module={exports:{}}
const code=ts.transpileModule(readFileSync('src/useNativeWheel.ts','utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS}}).outputText
new Function('require','module','exports',code)(require,module,module.exports)
const {useNativeWheel}=module.exports
let calls=0
function Surface({visible,step}){
  const ref=React.useRef(null)
  useNativeWheel(ref,event=>{if(!event.ctrlKey)return;event.preventDefault();calls+=step})
  return visible?React.createElement('div',{ref,id:'surface'}):null
}
const root=createRoot(document.getElementById('root'))
const render=async(visible,step)=>React.act(async()=>root.render(React.createElement(React.StrictMode,null,React.createElement(Surface,{visible,step}))))
const wheel=(element,ctrlKey)=>{const event=new dom.window.WheelEvent('wheel',{bubbles:true,cancelable:true,deltaY:10,ctrlKey});element.dispatchEvent(event);return event.defaultPrevented}
await render(false,1)
await render(true,1)
let surface=document.getElementById('surface')
assert.equal(wheel(surface,false),false)
assert.equal(wheel(surface,true),true)
assert.equal(calls,1,'StrictMode must not double-register')
await render(true,5)
assert.equal(wheel(surface,true),true)
assert.equal(calls,6,'callback must use the latest state')
await render(false,5)
assert.equal(wheel(surface,true),false,'removed surface must have no listener')
assert.equal(calls,6)
await render(true,2)
surface=document.getElementById('surface')
assert.equal(wheel(surface,true),true)
assert.equal(calls,8)
await React.act(async()=>root.unmount())
assert.equal(wheel(surface,true),false)
for(const path of ['src/components/MindMapView.tsx','src/components/LoreBookView.tsx'])assert.ok(!readFileSync(path,'utf8').includes('onWheel='),path)
console.log('PASS: non-passive cancellation, ordinary scrolling, fresh callbacks, conditional mounts, StrictMode and unmount cleanup')
