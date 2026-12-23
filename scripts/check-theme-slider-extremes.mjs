import {connectScrivus} from './lib/scrivus-webview.mjs'
const app=await connectScrivus()
try {
 await app.send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false})
 await app.run(`(async()=>{window.__finalSettings=localStorage.getItem('scrivus-settings');localStorage.setItem('scrivus-settings',JSON.stringify({theme:'dark',customThemes:[]}));const React=await import('/node_modules/.vite/deps/react.js'),client=await import('/node_modules/.vite/deps/react-dom_client.js');window.__finalReact=React.createElement||React.default.createElement;window.__finalContainer=document.createElement('div');document.body.append(window.__finalContainer);window.__finalRoot=(client.createRoot||client.default.createRoot)(window.__finalContainer);const {ThemeBuilder}=await import('/src/components/ThemeBuilder.tsx');window.__finalRoot.render(window.__finalReact(ThemeBuilder,{base:'dark',onClose:()=>{}}))})()`)
 await app.wait(()=>app.run(`document.querySelector('.builder-hex-card label input')?.value==='#77cbbd'`))
 const setSlider=async(index,value)=>{await app.run(`(()=>{const el=document.querySelectorAll('.builder-slider input')[${index}];Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,${JSON.stringify(String(value))});el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))})()`);await app.wait(()=>app.run(`Number(document.querySelectorAll('.builder-slider input')[${index}].value)===${value}`)).catch(async e=>{throw Error(index+':'+value+' '+JSON.stringify(await snapshot()))});await app.run(`new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))`)}
 const snapshot=()=>app.run(`({values:[...document.querySelectorAll('.builder-slider input')].map(el=>Number(el.value)),hex:document.querySelector('.builder-hex-card label input').value})`)
 const assert=(condition,message)=>{if(!condition)throw Error(message)}
 await setSlider(0,336);await setSlider(1,100);await setSlider(2,50)
 const original=(await snapshot()).hex
 for(const extreme of [100,0]){
  await setSlider(2,extreme);let state=await snapshot();assert(state.values[1]===100&&state.values[0]===336,'Extreme erased saturation/hue');assert(state.hex===(extreme===100?'#ffffff':'#000000'),'Extreme color incorrect')
  await setSlider(1,73);state=await snapshot();assert(state.values[1]===73,'Saturation stuck at lightness extreme')
  await setSlider(2,50);state=await snapshot();assert(state.values[1]===73&&state.hex!=='#808080','Cannot recover colored result')
  await setSlider(1,100);assert((await snapshot()).hex===original,'Round trip changed original color')
  console.log('PASS lightness '+extreme+'% preserves H/S, saturation remains adjustable, and original color is recoverable')
 }
 await setSlider(1,0);await setSlider(1,100);assert((await snapshot()).hex===original,'Gray lost hue')
 await setSlider(3,0);await setSlider(3,100);assert((await snapshot()).hex===original,'Transparency lost editing state')
 console.log('PASS gray and transparent round trips preserve original color')
 await setSlider(2,100)
 await app.run(`Array.from(document.querySelectorAll('.builder-color-list details button')).find(b=>b.querySelector('small')?.textContent==='--danger').click()`)
 await app.wait(()=>app.run(`document.querySelector('.builder-color-properties>.panel-header').textContent==='Destructive actions'`))
 await app.run(`Array.from(document.querySelectorAll('.builder-color-list details button')).find(b=>b.querySelector('small')?.textContent==='--accent').click()`)
 await app.wait(()=>app.run(`document.querySelector('.builder-color-properties>.panel-header').textContent==='Accent'`))
 assert((await snapshot()).values[1]===100,'Switching variables lost white saturation')
 await setSlider(2,50);assert((await snapshot()).hex===original,'Switching variables changed recovered color')
 console.log('PASS switching variables preserves independent slider editing state')
 await app.run(`(()=>{const el=document.querySelector('.builder-hex-card label input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,'#336699');el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))})()`)
 await app.wait(()=>app.run(`document.querySelector('.builder-hex-card label input').value==='#336699'&&Number(document.querySelectorAll('.builder-slider input')[1].value)===50`))
 await app.run(`document.querySelector('.builder-color-properties>button').click()`)
 await app.wait(()=>app.run(`document.querySelector('.builder-hex-card label input').value==='#77cbbd'`))
 assert(Math.round((await snapshot()).values[1])===45,'Reset retained stale slider state')
 console.log('PASS direct hex input and reset replace remembered slider state')
} finally {
 await app.run(`window.__finalRoot?.unmount();window.__finalContainer?.remove();if(window.__finalSettings===null)localStorage.removeItem('scrivus-settings');else if(window.__finalSettings!==undefined)localStorage.setItem('scrivus-settings',window.__finalSettings)`)
 await app.send('Emulation.clearDeviceMetricsOverride');app.close()
}
