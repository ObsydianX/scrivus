import {connectScrivus} from './lib/scrivus-webview.mjs'
const app=await connectScrivus();let original
try{
 await app.send('Page.reload');await app.wait(()=>app.run(`!!document.querySelector('#app')`))
 original=await app.run(`localStorage.getItem('scrivus-settings')`)
 for(const enabled of [false,true])for(const exit of ['Cancel','‹ Themes','Save theme','Escape']){
  await app.run(`(async()=>{const React=await import('/node_modules/.vite/deps/react.js'),client=await import('/node_modules/.vite/deps/react-dom_client.js'),{PreferencesModal}=await import('/src/components/ProjectModals.tsx');window.__tintContainer=document.createElement('div');document.body.append(window.__tintContainer);window.__tintRoot=(client.createRoot||client.default.createRoot)(window.__tintContainer);window.__tintPreview=null;window.__tintRoot.render((React.createElement||React.default.createElement)(PreferencesModal,{theme:'dark',binderWordCountDisplay:'all',incrementNewNodeNumbers:false,readingWpm:240,defaultSceneTargetWordCount:0,gradientOverlayEnabled:${enabled},gradientOverlayAnimated:false,gradientOverlayIntensity:75,reviseGlowEnabled:true,reviseGlowIntensity:35,onPreviewReviseGlowIntensity:()=>{},onPreviewIntensity:value=>window.__tintPreview=value,onCancel:()=>{},onSave:()=>{}}))})()`)
  await app.wait(()=>app.run(`!!document.querySelector('.preferences-modal .modal-tab')`))
  await app.run(`Array.from(document.querySelectorAll('.preferences-modal .modal-tab')).find(b=>b.textContent==='Themes').click()`)
  await app.wait(()=>app.run(`!!document.querySelector('.new-theme-tile')`))
  await app.run(`document.querySelector('.new-theme-tile').click()`)
  await app.wait(()=>app.run(`!!document.querySelector('.theme-builder')&&window.__tintPreview===${enabled?75:0}`))
  const okay=await app.run(`(()=>{const d=document.querySelector('.theme-builder');return d.querySelector('main nav input[type=checkbox]').checked===${enabled}&&d.querySelectorAll('[data-gradient-exclude]').length===0&&getComputedStyle(d.querySelector('.theme-preview-window'),'::after').content==='none'})()`)
  if(!okay)throw Error('Entry state, masks or duplicate tint layer')
  await app.run(`document.querySelector('.theme-builder main nav input[type=checkbox]').click()`)
  await app.wait(()=>app.run(`window.__tintPreview===${enabled?0:75}`))
  if(exit==='Escape')await app.run(`document.querySelector('.theme-builder').dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))`)
  else await app.run(`Array.from(document.querySelectorAll('.theme-builder header button')).find(b=>b.textContent===${JSON.stringify(exit)}).click()`)
  await app.wait(()=>app.run(`!document.querySelector('.theme-builder')&&window.__tintPreview===${enabled?75:0}`))
  await app.run(`window.__tintRoot.unmount();window.__tintContainer.remove()`)
  if(await app.run(`window.__tintPreview!==null`))throw Error('Preferences did not release temporary override')
  console.log(`PASS initial ${enabled?'on':'off'} → toggle → ${exit}: global tint restored; no masks or duplicate layer`)
 }
}finally{await app.run(`window.__tintRoot?.unmount();window.__tintContainer?.remove()`);if(original!==undefined)await app.run(`localStorage.${original===null?'removeItem(\'scrivus-settings\')':`setItem('scrivus-settings',${JSON.stringify(original)})`}`);app.close()}
