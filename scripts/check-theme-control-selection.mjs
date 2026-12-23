import {connectScrivus} from './lib/scrivus-webview.mjs'
const app=await connectScrivus()
try {
 await app.send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false})
 await app.run(`(async()=>{window.__finalSettings=localStorage.getItem('scrivus-settings');localStorage.setItem('scrivus-settings',JSON.stringify({theme:'dark',customThemes:[]}));const React=await import('/node_modules/.vite/deps/react.js'),client=await import('/node_modules/.vite/deps/react-dom_client.js');window.__finalReact=React.createElement||React.default.createElement;window.__finalContainer=document.createElement('div');document.body.append(window.__finalContainer);window.__finalRoot=(client.createRoot||client.default.createRoot)(window.__finalContainer);const {ThemeBuilder}=await import('/src/components/ThemeBuilder.tsx');window.__finalRoot.render(window.__finalReact(ThemeBuilder,{base:'dark',onClose:()=>{}}))})()`)
 await app.wait(()=>app.run(`document.querySelector('.builder-hex-card label input')?.value==='#77cbbd'`))

 console.log(await app.run(`(()=>{const d=document.querySelector('.theme-builder');const selectors=['header button','header label','main nav button','summary','details button span','details button code','.panel-header','.builder-slider span','.builder-slider output','.builder-readability','.builder-palette button','.builder-follow-count','.theme-preview-window'];for(const selector of selectors)for(const node of d.querySelectorAll(selector))if(getComputedStyle(node).userSelect!=='none')throw Error('Selectable control: '+selector);for(const node of d.querySelectorAll('header input,input[aria-label="Find a color"],.builder-hex-card label input')){if(getComputedStyle(node).userSelect!=='text')throw Error('Input selection blocked');node.focus();node.select();if(node.selectionEnd-node.selectionStart!==node.value.length)throw Error('Input select/copy failed')}return 'PASS all control surfaces reject selection; name, search and hex retain text selection'})()`))
 await app.run(`document.activeElement.blur();window.getSelection().removeAllRanges()`)
 const points=await app.run(`(()=>{const r=document.querySelector('.builder-color-list summary').getBoundingClientRect();return {x:Math.round(r.left+20),y:Math.round(r.top+r.height/2),right:Math.round(r.right-12)}})()`)
 await app.send('Input.dispatchMouseEvent',{type:'mousePressed',x:points.x,y:points.y,button:'left',clickCount:1})
 await app.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:points.right,y:points.y,button:'left',buttons:1})
 await app.send('Input.dispatchMouseEvent',{type:'mouseReleased',x:points.right,y:points.y,button:'left',clickCount:1})
 if(await app.run(`window.getSelection().toString().length>0`))throw Error('Dragging still selects UI text')
 console.log('PASS real pointer drag does not select group-heading text')
} finally {
 await app.run(`window.__finalRoot?.unmount();window.__finalContainer?.remove();if(window.__finalSettings===null)localStorage.removeItem('scrivus-settings');else if(window.__finalSettings!==undefined)localStorage.setItem('scrivus-settings',window.__finalSettings)`)
 await app.send('Emulation.clearDeviceMetricsOverride');app.close()
}
