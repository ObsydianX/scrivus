// Run against a development app launched with WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS=--remote-debugging-port=9237.
// Requires a project open in Write; never edits manuscript content. Screenshots go to node_modules/panel-review.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const targets=await fetch((process.env.SCRIVUS_DEBUG_URL ?? 'http://127.0.0.1:9237') + '/json/list').then(r=>r.json());
const target=targets.find(t=>!t.url.includes('workspace='));
const socket=new WebSocket(target.webSocketDebuggerUrl);
await new Promise(r=>socket.addEventListener('open',r,{once:true}));
let id=0;const pending=new Map();
socket.addEventListener('message',({data})=>{const m=JSON.parse(data);if(m.id){pending.get(m.id)?.(m);pending.delete(m.id);}});
const send=(method,params={})=>new Promise((resolve,reject)=>{pending.set(++id,m=>m.error?reject(m.error):resolve(m.result));socket.send(JSON.stringify({id,method,params}));});
const run=async expression=>{const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true,userGesture:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
const wait=async(fn)=>{for(let i=0;i<100;i++){if(await fn())return;await new Promise(r=>setTimeout(r,100));}throw Error('Timed out');};
const shot=async name=>{await run('document.fonts.ready.then(()=>true)');await new Promise(r=>setTimeout(r,300));mkdirSync('node_modules/panel-review',{recursive:true});const {data}=await send('Page.captureScreenshot',{format:'png'});writeFileSync('node_modules/panel-review/'+name+'.png',Buffer.from(data,'base64'));console.log('Screenshot: '+name);};
try {
const assert=(condition,message)=>{if(!condition)throw Error(message);};
const click=async selector=>run(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(!e)throw Error('Missing '+${JSON.stringify(selector)});e.click();})()`);
const pause=()=>new Promise(r=>setTimeout(r,160));
assert(await run(`!!document.querySelector('.ProseMirror')`), 'Open a project in Write before running this check.');
await wait(()=>run(`!!document.querySelector('.ProseMirror')`));
await pause();
const geometry=()=>run(`(()=>{const r=document.querySelector('#editor-wrap').getBoundingClientRect();const p=document.querySelector('.ProseMirror').getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,textX:p.x,textWidth:p.width};})()`);
const visible=selector=>run(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});return !!e&&getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().width>0;})()`);
const unchanged=async(old,label)=>assert(JSON.stringify(await geometry())===JSON.stringify(old),label+' moved the manuscript');
await shot('02-fixed-writing-layout');
for(const width of [1920,1280,960,900,750]){
 await send('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});await pause();
 const initial=await geometry();
 // Collapse and expand Binder whenever the central policy allows expansion.
 if(width>=960){
  if(await visible('#sidebar [title="Collapse binder"]'))await click('#sidebar [title="Collapse binder"]');
  await pause();await unchanged(initial,'Binder collapse at '+width);
  await click('#sidebar [title="Expand binder"]');await pause();await unchanged(initial,'Binder expand at '+width);
  if(await visible('#inspector [title="Collapse inspector"]'))await click('#inspector [title="Collapse inspector"]');
  await pause();await unchanged(initial,'Inspector collapse at '+width);
  await click('#inspector [title="Expand inspector"]');await pause();await unchanged(initial,'Inspector expand at '+width);
 }
 await click('#sidebar [title="Search project"]');await pause();
 assert(await visible('#search-panel'),'Search absent at '+width);
 assert(!await visible('#inspector'),'Search did not replace Inspector');
 await unchanged(initial,'Search open at '+width);
 assert(await run(`(()=>{const a=document.querySelector('#search-panel').getBoundingClientRect(),b=document.querySelector('#editor-wrap').getBoundingClientRect();return b.right<=a.left;})()`),'Search overlaps manuscript at '+width);
 if(width===1920)await shot('03-search-right-slot');
 await click('#search-panel-header button');await pause();await unchanged(initial,'Search close at '+width);
 assert(await visible('#inspector'),'Inspector not restored');
 await click('#sidebar [title="Find and replace"]');await pause();
 assert(await visible('#fnr-panel'),'Find and Replace absent');
 assert(!await visible('#inspector'),'Find and Replace did not replace Inspector');
 await unchanged(initial,'Find and Replace open at '+width);
 assert(await run(`(()=>{const a=document.querySelector('#fnr-panel').getBoundingClientRect(),b=document.querySelector('#editor-wrap').getBoundingClientRect();return b.right<=a.left;})()`),'Find and Replace overlaps manuscript');
 if(width===1280)await shot('04-find-replace-1280');
 if(width===750)await shot('05-compact-750');
 await click('#fnr-panel-header button');await pause();await unchanged(initial,'Find and Replace close at '+width);
 assert(await run(`document.documentElement.scrollWidth<=innerWidth`),'Horizontal overflow at '+width);
 console.log('PASS stable manuscript and non-overlapping panels at '+width+'px');
}
await send('Emulation.setDeviceMetricsOverride',{width:1920,height:1009,deviceScaleFactor:1,mobile:false});await pause();
await run(`window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyL',ctrlKey:true,altKey:true,shiftKey:true,bubbles:true}))`);await pause();
assert(await visible('.layout-debug'),'Layer inspector absent');
const before=await geometry();
await click('.layout-debug label:nth-of-type(2) input');await pause();
assert(await run(`getComputedStyle(document.querySelector('#sidebar')).visibility==='hidden'`),'Panel visibility toggle failed');
await unchanged(before,'Layer visibility toggle');
await shot('06-layer-inspector-panels-hidden');
await click('.layout-debug [aria-label="Close layer inspector"]');await pause();
assert(await run(`getComputedStyle(document.querySelector('#sidebar')).visibility==='visible'`),'Closing layer inspector did not restore layers');
console.log('PASS development layer visibility and restoration');

} finally { await send('Emulation.clearDeviceMetricsOverride').catch(()=>{}); socket.close(); }
