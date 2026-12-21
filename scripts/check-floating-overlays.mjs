// Native Tauri check: open an existing Lore category editor, inspect its popup, then Cancel.
import { connectScrivus } from './lib/scrivus-webview.mjs';
const main=await connectScrivus();let child;
try {
 await main.wait(()=>main.run(`!!document.querySelector('.workspace-navigation')`), 'Open a project before running the floating overlay check');
 await main.run(`document.querySelector('.workspace-navigation button[title^="Lore"]').dispatchEvent(new MouseEvent('click',{bubbles:true,shiftKey:true}))`);
 for(let i=0;i<70;i++){try{child=await connectScrivus({workspace:'lorebook'});break;}catch{}await new Promise(r=>setTimeout(r,100));}
 if(!child)throw Error('Floating Lore did not open');
 await child.wait(()=>child.run(`!!document.querySelector('[title="Edit category"]')`));
 await child.run(`document.querySelector('[title="Edit category"]').click()`);
 await child.wait(()=>child.run(`!!document.querySelector('[data-overlay-layer="editor"]')`));
 await child.run(`(()=>{const button=Array.from(document.querySelectorAll('[data-overlay-layer="editor"] button')).find(b=>b.textContent.includes('Add element'));button.scrollIntoView({block:'nearest'});button.click();})()`);
 await child.wait(()=>child.run(`!!document.querySelector('.lore-template-add-menu')`));
 const state=await child.run(`(()=>{const popup=document.querySelector('.lore-template-add-menu'),owner=document.querySelector('[data-overlay-kind="dialog"]');return {host:popup.parentElement.id,ownerLayer:owner.dataset.overlayLayer,popupLayer:popup.dataset.overlayLayer,above:Number(getComputedStyle(popup).zIndex)>Number(getComputedStyle(owner).zIndex),visible:getComputedStyle(popup).visibility,inside:popup.getBoundingClientRect().top>=0&&popup.getBoundingClientRect().bottom<=innerHeight};})()`);
 if(state.host!=='app-overlay-host'||state.popupLayer!=='editor'||!state.above||state.visible!=='visible'||!state.inside)throw Error(JSON.stringify(state));
 await child.shot('overlay-after-floating-lore-menu');
 await child.run(`Array.from(document.querySelectorAll('[data-overlay-kind="dialog"] button')).find(b=>b.textContent.trim()==='Cancel').click()`);
 await child.wait(()=>child.run(`!document.querySelector('[data-overlay-kind="dialog"]')`));
 console.log('PASS floating Lore dialog and owner-relative template menu');
} finally {
 child?.close();
 if(await main.run(`document.querySelector('.workspace-navigation button[title^="Lore"]')?.classList.contains('workspace-detached')`))
   await main.run(`document.querySelector('.workspace-navigation button[title^="Lore"]').dispatchEvent(new MouseEvent('click',{bubbles:true,shiftKey:true}))`);
 main.close();
}
