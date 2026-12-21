// Requires a project open in Write in a development app with remote debugging enabled.
// Checks real dialogs plus temporary clipping/stacking fixtures without editing text.
import { connectScrivus } from './lib/scrivus-webview.mjs'
const { run, send, wait, shot, close } = await connectScrivus()
try {
{
const assert=(c,m)=>{if(!c)throw Error(m)};
const clickText=(selector,label)=>run(`(()=>{const e=Array.from(document.querySelectorAll(${JSON.stringify(selector)})).find(e=>e.textContent.trim()===${JSON.stringify(label)});if(!e)throw Error('Missing '+${JSON.stringify(label)});e.click();})()`);
const pause=()=>new Promise(r=>setTimeout(r,300));
await wait(()=>run(`!!document.querySelector('.ProseMirror')`));
await clickText('.app-menus > .menu-item > button','File');await pause();await shot('overlay-after-menu');
await clickText('.app-menus > .menu-item > button','Edit');await clickText('.menu-dropdown button','Preferences...Ctrl+P');await pause();
assert(await run(`document.querySelector('.preferences-modal').parentElement.parentElement.id==='app-overlay-host'`),'Preferences is not in host');
await shot('overlay-after-preferences');await clickText('.preferences-modal .modal-footer button','Cancel');
await clickText('.app-menus > .menu-item > button','Help');await clickText('.menu-dropdown button','About Scrivus');await pause();await shot('overlay-after-about');await clickText('.about-modal .modal-footer button','Close');
await clickText('.app-menus > .menu-item > button','Project');await clickText('.menu-dropdown button','Compile');await wait(()=>run(`!!document.querySelector('.compile-dialog')`));await pause();await shot('overlay-after-compile');
await clickText('.compile-dialog button','Styles');await pause();
assert(await run(`(()=>{const a=document.querySelector('[data-overlay-layer="compile-settings"]'),b=document.querySelector('[data-overlay-layer="compile"]');const r=a.querySelector('.modal-box').getBoundingClientRect();return Number(getComputedStyle(a).zIndex)>Number(getComputedStyle(b).zIndex)&&a.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));})()`),'Styles is not above Compile');
await shot('overlay-after-compile-styles');
await clickText('[data-overlay-layer="compile-settings"] .modal-footer-actions button','Cancel');await pause();
assert(await run(`!document.querySelector('.compile-overlay').inert`),'Compile remained inert after Styles closed');
await clickText('.compile-dialog button','Cancel');await pause();
assert(await run(`!document.querySelector('[data-overlay-kind="dialog"]')`),'Dialog left behind');
// Context menus escape a deliberately hostile stacking/overflow ancestor in the fixture check below.
await run(`document.querySelector('.scene-tab').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,clientX:400,clientY:90}))`);await pause();
assert(await run(`document.querySelector('.tab-context-menu').parentElement.id==='app-overlay-host'`),'Tab menu not in host');
await shot('overlay-after-tab-menu');await run(`window.dispatchEvent(new MouseEvent('click',{bubbles:true}))`);
console.log('PASS actual menu/dialog portal placement, Styles-over-Compile ordering, Compile interaction restoration, and tab context menu');

}
{
const assert=(c,m)=>{if(!c)throw Error(m)};
try {
await run(`(async()=>{
 const resource=fragment=>performance.getEntriesByType('resource').find(e=>e.name.includes(fragment))?.name;
 const R=await import(resource('/react.js?v=')??'/node_modules/.vite/deps/react.js');
 const Client=await import(resource('/react-dom_client.js?v=')??'/node_modules/.vite/deps/react-dom_client.js');
 const {ModalOverlay,PopupOverlay}=await import('/src/components/Overlay.tsx');
 const createRoot=Client.createRoot??Client.default.createRoot;
 const h=R.createElement??R.default.createElement,mount=document.createElement('div');mount.id='overlay-qa-fixture';document.querySelector('#app').append(mount);
 const root=createRoot(mount);
 const render=confirmed=>root.render(h('div',{style:{position:'absolute',width:20,height:20,transform:'translateZ(0)',overflow:'hidden',zIndex:-1}},
  h(ModalOverlay,{layer:'editor',className:'modal-overlay','data-fixture-dialog':'editor'},
   h('div',{className:'modal-box'},h('p',null,'Overlay QA fixture'),
    h(PopupOverlay,{'data-fixture-popup':'menu',style:{position:'fixed',left:16,top:120,width:200,height:50,background:'var(--panel-bg)'}},'Owner menu'),
    h(PopupOverlay,{kind:'autocomplete','data-fixture-popup':'completion',style:{position:'fixed',left:16,top:190,width:200,height:50,background:'var(--panel-bg)'}},'Owner completion'),
    confirmed&&h(ModalOverlay,{layer:'confirmation',className:'modal-overlay','data-fixture-dialog':'confirmation'},h('div',{className:'modal-box'},'Confirmation above owner popups'))))));
 window.__overlayQA={root,mount,render};render(false);
})()`);
await wait(()=>run(`!!document.querySelector('[data-fixture-popup="completion"]')`));
assert(await run(`(()=>{const e=document.querySelector('[data-fixture-dialog="editor"]'),r=e.getBoundingClientRect();return e.parentElement.id==='app-overlay-host'&&r.x===0&&r.y===0&&r.width===innerWidth&&r.height===innerHeight;})()`),'Dialog trapped by transformed/clipped owner');
assert(await run(`(()=>{const e=document.querySelector('[data-fixture-popup="menu"]'),a=document.querySelector('[data-fixture-popup="completion"]'),owner=document.querySelector('[data-fixture-dialog="editor"]');return Number(getComputedStyle(e).zIndex)>Number(getComputedStyle(owner).zIndex)&&Number(getComputedStyle(a).zIndex)>Number(getComputedStyle(e).zIndex)&&e.contains(document.elementFromPoint(50,140));})()`),'Owner popup ordering failed');
await run(`window.__overlayQA.render(true)`);await wait(()=>run(`!!document.querySelector('[data-fixture-dialog="confirmation"]')`));
assert(await run(`document.querySelector('[data-fixture-dialog="confirmation"]').contains(document.elementFromPoint(50,140))`),'Popup escaped above confirmation');
console.log('PASS host escapes transformed/overflow ancestors, popup follows owner layer, autocomplete stays above owner popup, confirmation covers both');
} finally {await run(`if(window.__overlayQA){window.__overlayQA.root.unmount();window.__overlayQA.mount.remove();delete window.__overlayQA;}`);}
await run(`window.dispatchEvent(new KeyboardEvent('keydown',{key:'k',ctrlKey:true,bubbles:true}))`);
await wait(()=>run(`!!document.querySelector('dialog[open]')`));
assert(await run(`document.querySelector('dialog[open]').matches(':modal')`),'Command palette lost browser top layer');
await shot('overlay-after-native-palette');
await run(`document.querySelector('[aria-label="Close quick jump"]').click()`);
console.log('PASS command palette retains native modal top layer');

}
} finally { close() }
