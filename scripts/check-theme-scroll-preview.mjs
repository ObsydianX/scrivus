import {connectScrivus} from './lib/scrivus-webview.mjs'
const app=await connectScrivus()
try {
 await app.send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false})
 await app.run(`(async()=>{window.__finalSettings=localStorage.getItem('scrivus-settings');localStorage.setItem('scrivus-settings',JSON.stringify({theme:'dark',customThemes:[]}));const React=await import('/node_modules/.vite/deps/react.js'),client=await import('/node_modules/.vite/deps/react-dom_client.js');window.__finalReact=React.createElement||React.default.createElement;window.__finalContainer=document.createElement('div');document.body.append(window.__finalContainer);window.__finalRoot=(client.createRoot||client.default.createRoot)(window.__finalContainer);const {ThemeBuilder}=await import('/src/components/ThemeBuilder.tsx');window.__finalRoot.render(window.__finalReact(ThemeBuilder,{base:'dark',onClose:()=>{}}))})()`)
 await app.wait(()=>app.run(`document.querySelector('.builder-hex-card label input')?.value==='#77cbbd'`))
 for(const [width,height] of [[1440,900],[1920,1080]]){
  await app.send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false})
  const point=await app.run(`(()=>{const p=document.querySelector('.builder-color-list');p.querySelectorAll('details').forEach(d=>d.open=true);p.scrollTop=0;const r=p.getBoundingClientRect();return {x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)}})()`)
  await app.send('Input.dispatchMouseEvent',{type:'mouseWheel',...point,deltaX:0,deltaY:900})
  await app.wait(()=>app.run(`document.querySelector('.builder-color-list').scrollTop>0`))
  await app.send('Input.dispatchMouseEvent',{type:'mouseWheel',...point,deltaX:0,deltaY:10000})
  await app.wait(()=>app.run(`(()=>{const p=document.querySelector('.builder-color-list');return p.scrollTop+p.clientHeight>=p.scrollHeight-2})()`))
  console.log(await app.run(`(()=>{const p=document.querySelector('.builder-color-list'),last=p.querySelector('details:last-child button:last-child').getBoundingClientRect(),box=p.getBoundingClientRect();if(last.bottom>box.bottom||last.top<box.top)throw Error('Last color cut off');const thumb=getComputedStyle(p,'::-webkit-scrollbar-thumb');if(thumb.backgroundColor!=='rgb(58, 61, 69)')throw Error('Unthemed scrollbar: '+thumb.backgroundColor);return 'PASS ${width}x${height}: wheel reaches final color and scrollbar uses theme colors'})()`))
 }
 const point=await app.run(`(()=>{const b=document.querySelector('.preview-scene-actions button:last-child'),r=b.getBoundingClientRect();return {x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)}})()`)
 await app.send('Input.dispatchMouseEvent',{type:'mouseMoved',...point})
 console.log(await app.run(`(()=>{const b=document.querySelector('.preview-scene-actions button:last-child');if(!b.closest('[inert]')||b.matches(':hover')||getComputedStyle(b).cursor!=='default')throw Error('Interactive preview sample');return 'PASS preview samples are inert, without hover or pointer cursor'})()`))
 await app.run(`Array.from(document.querySelectorAll('.theme-builder main nav button')).find(b=>b.textContent==='Revise').click()`)
 await app.wait(()=>app.run(`!!document.querySelector('.revision-theme-preview')`))
 await app.run(`document.querySelector('.theme-builder main nav input[type=checkbox]').click()`)
 console.log(await app.run(`(()=>{if(!document.querySelector('.theme-builder main nav input[type=checkbox]').checked)throw Error('Tint control blocked');return 'PASS preview tabs and tint toggle remain interactive'})()`))
} finally {
 await app.run(`window.__finalRoot?.unmount();window.__finalContainer?.remove();if(window.__finalSettings===null)localStorage.removeItem('scrivus-settings');else if(window.__finalSettings!==undefined)localStorage.setItem('scrivus-settings',window.__finalSettings)`)
 await app.send('Emulation.clearDeviceMetricsOverride');app.close()
}
