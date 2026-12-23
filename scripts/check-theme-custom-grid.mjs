import { connectScrivus } from './lib/scrivus-webview.mjs'

const app = await connectScrivus()
try {
  await app.send('Emulation.setDeviceMetricsOverride', { width:1920, height:1080, deviceScaleFactor:1, mobile:false })
  await app.run(`window.__gridSettings=localStorage.getItem('scrivus-settings')`)
  for (const count of [0, 2, 5]) {
    await app.run(`(async()=>{
      window.__gridRoot?.unmount();window.__gridContainer?.remove();
      const customThemes=Array.from({length:${count}},(_,i)=>({id:'custom:grid-'+i,name:['Harbor Night','Soft Paper Custom','Forest Evening','Violet Hour','Ocean Blue'][i],base:'dark',listUnder:'dark',colors:{'--accent':['#77cbbd','#d4b786','#87b98e','#b59cdd','#82b7de'][i]}}));
      localStorage.setItem('scrivus-settings',JSON.stringify({...JSON.parse(window.__gridSettings||'{}'),theme:'dark',customThemes}));
      const m=await import('/src/customThemes.ts');m.applyTheme('dark');
      const React=await import('/node_modules/.vite/deps/react.js'),client=await import('/node_modules/.vite/deps/react-dom_client.js'),{PreferencesModal}=await import('/src/components/ProjectModals.tsx');
      window.__gridContainer=document.createElement('div');document.body.append(window.__gridContainer);
      window.__gridRoot=(client.createRoot||client.default.createRoot)(window.__gridContainer);
      window.__gridRoot.render((React.createElement||React.default.createElement)(PreferencesModal,{theme:'dark',binderWordCountDisplay:'all',incrementNewNodeNumbers:false,readingWpm:240,defaultSceneTargetWordCount:0,gradientOverlayEnabled:false,gradientOverlayAnimated:false,gradientOverlayIntensity:75,reviseGlowEnabled:true,reviseGlowIntensity:35,onPreviewReviseGlowIntensity:()=>{},onPreviewIntensity:()=>{},onCancel:()=>{},onSave:()=>{}}));
    })()`)
    await app.wait(()=>app.run(`!!document.querySelector('.modal-tab')`))
    await app.run(`Array.from(document.querySelectorAll('.modal-tab')).find(b=>b.textContent==='Themes').click()`)
    await app.wait(()=>app.run(`!!document.querySelector('.custom-theme-heading')`))
    console.log(await app.run(`(()=>{
      const section=document.querySelector('.preferences-theme-section'),heading=section.querySelector('.custom-theme-heading'),actions=heading.querySelector('.custom-theme-actions');
      if(actions.querySelectorAll('.custom-theme-action').length!==2)throw Error('Missing header actions');
      if(section.querySelectorAll('.custom-theme-card').length!==${count})throw Error('Wrong custom tile count');
      if(!!section.querySelector('.empty-custom-themes')!==(${count}===0))throw Error('Wrong empty state');
      const builtins=document.querySelectorAll('.preferences-theme-section')[1].querySelectorAll('.theme-choice');
      section.querySelectorAll('.custom-theme-card').forEach((tile,i)=>{const r=tile.getBoundingClientRect(),b=builtins[i%4].getBoundingClientRect();if(Math.abs(r.x-b.x)>1||Math.abs(r.width-b.width)>1||Math.abs(r.height-b.height)>1)throw Error('Custom grid differs from built-in grid: '+JSON.stringify({custom:[r.x,r.width,r.height],builtin:[b.x,b.width,b.height]}));});
      return 'PASS ${count} custom themes: header actions, empty state, matching tile sizes and columns';
    })()`))
    await app.shot('theme-custom-grid-'+count)
    if (count === 5) {
      await app.run(`document.querySelector('.custom-theme-card>button').click()`)
      await app.wait(()=>app.run(`document.querySelector('.custom-theme-card>button').getAttribute('aria-pressed')==='true'`))
      await app.run(`document.querySelector('.custom-theme-card .theme-menu-trigger').click()`)
      await app.wait(()=>app.run(`!!document.querySelector('.theme-menu-popup')`))
      console.log(await app.run(`(()=>{const menu=document.querySelector('.theme-menu-popup'),b=menu.querySelector('button'),r=b.getBoundingClientRect();if(!menu.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))throw Error('Menu covered');document.querySelector('.custom-theme-card .theme-menu-trigger').click();return 'PASS custom tile applies and menu opens above tiles'})()`))
      await app.run(`document.querySelector('.custom-theme-card button[aria-label^="Edit "]').click()`)
      await app.wait(()=>app.run(`!!document.querySelector('.theme-builder')`))
      console.log('PASS custom pencil opens builder')
    }
  }
} finally {
  await app.run(`(async()=>{window.__gridRoot?.unmount();window.__gridContainer?.remove();if(window.__gridSettings===null)localStorage.removeItem('scrivus-settings');else if(window.__gridSettings!==undefined)localStorage.setItem('scrivus-settings',window.__gridSettings);const m=await import('/src/customThemes.ts');m.applyTheme(JSON.parse(window.__gridSettings||'{}').theme||'dark')})()`)
  await app.send('Emulation.clearDeviceMetricsOverride')
  app.close()
}
