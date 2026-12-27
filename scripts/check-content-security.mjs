import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import ts from 'typescript'
const require = createRequire(import.meta.url)
let JSDOM
try { ({JSDOM}=require('jsdom')) } catch { ({JSDOM}=require('../node_modules/.security-deps/node_modules/jsdom')) }
const dom = new JSDOM('<!doctype html><body></body>', {url:'http://tauri.localhost/'})
for (const name of ['window','document','Element','HTMLElement','Node','DOMParser']) globalThis[name]=dom.window[name]
const JSZip=require('jszip')
let importBytes
const cache=new Map()
function load(file) {
  file=resolve(file)
  if(cache.has(file)) return cache.get(file).exports
  const module={exports:{}};cache.set(file,module)
  const code=ts.transpileModule(readFileSync(file,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS,esModuleInterop:true,jsx:ts.JsxEmit.ReactJSX}}).outputText
  const localRequire=id=>{
    if(id.includes('localization')) return {t:key=>key,richText:key=>key}
    if(id==='./storage') return {readSceneFile:async()=>''}
    if(id==='./constants') return {SCRIVUS_VERSION:'test',ATLAS_MAX_SIDE:8192,ATLAS_WARNING_MEGAPIXELS:50,DEFAULT_SCENE_METADATA:{},normalizeMindMap:x=>x,normalizeAtlas:x=>x}
    if(id==='@tauri-apps/plugin-fs') return {readFile:async()=>importBytes,writeFile:async()=>{},exists:async()=>false,mkdir:async()=>{}}
    if(id==='@tauri-apps/api/path') return {join:async(...parts)=>parts.join('/'),resolve:async(...parts)=>resolve(...parts),dirname:async value=>dirname(value)}
    if(id.startsWith('.')) { const target=resolve(dirname(file),id);return load(existsSync(target+'.ts')?target+'.ts':target+'.tsx') }
    return require(id)
  }
  new Function('require','module','exports',code)(localRequire,module,module.exports)
  return module.exports
}
const {sanitizeHtml}=load('src/sanitizeHtml.ts')
const {parseSceneTabs}=load('src/sceneTabs.ts')
const {loadSafeArchive}=load('src/archiveSafety.ts')
const {loadReviewPackage}=load('src/reviewPackages.ts')
const {loadWorldBundle}=load('src/worldBundles.ts')
const {parseWordDocxProject}=load('src/wordImport.ts')
// Fixtures change only when explicitly regenerated; tests use fresh in-memory data.
function writeFixture(path, bytes) { if (!existsSync(path) || process.argv.includes('--update-fixtures')) writeFileSync(path, bytes) }
const payload=readFileSync('scripts/fixtures/security/untrusted.html','utf8')
function verify(html) {
  const root=document.createElement('div');root.innerHTML=html
  assert.equal(root.querySelectorAll('script,iframe,object,form,style,[onerror],[onclick]').length,0)
  assert.deepEqual([...root.querySelectorAll('a')].map(a=>a.getAttribute('href')).sort(),['https://example.org','mailto:writer@example.org'])
  assert.equal(root.querySelectorAll('img').length,1)
  assert.ok(root.textContent.includes('Image not imported'))
  assert.ok(root.textContent.includes('javascript link'))
}
verify(sanitizeHtml(payload)) // paste transform and final rendering boundary
verify(parseSceneTabs(payload)[0].content) // existing/imported scene boundary
const review=new JSZip();review.file('scrivus-review.json',JSON.stringify({kind:'scrivusreview',version:1,reviewId:'test'}));review.file('snapshot.json',JSON.stringify({reviewId:'test',scenes:[{sceneId:1,fileId:'scene-1',content:payload}]}))
const reviewBytes=await review.generateAsync({type:'uint8array'})
writeFixture('scripts/fixtures/security/untrusted.scrivusreview',reviewBytes)
verify((await loadReviewPackage(reviewBytes)).snapshot.scenes[0].content)
const evil=new JSZip();evil.file('../../evil.txt','must not extract')
const evilBytes=await evil.generateAsync({type:'uint8array'})
writeFixture('scripts/fixtures/security/traversal.zip',evilBytes)
await assert.rejects(()=>loadSafeArchive(evilBytes),/Unsafe/)
await assert.rejects(()=>loadWorldBundle(evilBytes),/Unsafe/)
const oversized=new JSZip();oversized.file('large.txt','small');const oversizedBytes=await oversized.generateAsync({type:'uint8array'})
for(let i=0;i<oversizedBytes.length-46;i++)if(new DataView(oversizedBytes.buffer).getUint32(i,true)===0x02014b50)new DataView(oversizedBytes.buffer).setUint32(i+24,33*1024*1024,true)
await assert.rejects(()=>loadSafeArchive(oversizedBytes),/size limit/)
const docx=new JSZip()
docx.file('word/document.xml',`<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:a="drawing"><w:body><w:p><w:r><w:t>&lt;script&gt;evil&lt;/script&gt; javascript: file: data: search-ms:</w:t><w:drawing><a:blip r:link="external"/></w:drawing><w:drawing><a:blip r:embed="embedded"/></w:drawing></w:r></w:p></w:body></w:document>`)
docx.file('word/_rels/document.xml.rels','<Relationships><Relationship Id="external" Target="https://example.org/tracker.png" TargetMode="External"/><Relationship Id="embedded" Target="media/safe.png"/></Relationships>')
docx.file('word/media/safe.png',Buffer.from('iVBORw0KGgo=','base64'))
const wordTargets = ['javascript:alert(1)', 'file:///etc/passwd', 'data:text/html,evil', 'search-ms:query=evil']
const wordXml = await docx.file('word/document.xml').async('string')
docx.file('word/document.xml', wordXml.replace('</w:body>', wordTargets.map((_, i) => `<w:p><w:hyperlink r:id="unsafe${i}"><w:r><w:t>Unsafe target ${i}</w:t></w:r></w:hyperlink></w:p>`).join('') + '</w:body>'))
const relationships = await docx.file('word/_rels/document.xml.rels').async('string')
docx.file('word/_rels/document.xml.rels', relationships.replace('</Relationships>', wordTargets.map((target, i) => `<Relationship Id="unsafe${i}" Target="${target}" TargetMode="External"/>`).join('') + '</Relationships>'))
importBytes=await docx.generateAsync({type:'uint8array'})
writeFixture('scripts/fixtures/security/untrusted.docx',importBytes)
let id=10
const imported=await parseWordDocxProject('fixture.docx',()=>id++,()=>`scene-${id++}`)
const content=imported.sceneFiles.map(file=>file.content).join('')
assert.ok(content.includes('Image not imported'));assert.ok(content.includes('data:image/png;base64,'));assert.ok(!content.includes('<script>'))
assert.ok(content.includes('Unsafe target 0')); assert.ok(!content.includes('href='))
const native=readFileSync('src-tauri/src/lib.rs','utf8')
assert.ok(native.includes('.on_new_window(|_, _| tauri::webview::NewWindowResponse::Deny)'))
const csp=JSON.parse(readFileSync('src-tauri/tauri.conf.json')).app.security.csp
assert.ok(csp.includes("script-src 'self';"));assert.ok(csp.includes("form-action 'none'"))
console.log('PASS: paste sanitizer, existing scene import, review import, display, DOCX remote/embedded images, ZIP traversal and size limits, native guard/config assertions')
// Exercise the real ProseMirror HTML-paste pipeline with the app's sanitizer.
const {Editor,Node:TiptapNode}=require('@tiptap/core')
const StarterKit=require('@tiptap/starter-kit').default
for(const name of ['navigator','getComputedStyle','MutationObserver']) Object.defineProperty(globalThis,name,{value:dom.window[name],configurable:true})
const ImageNode=TiptapNode.create({name:'image',group:'inline',inline:true,atom:true,addAttributes(){return {src:{default:''},alt:{default:''}}},parseHTML(){return [{tag:'img[src]'}]},renderHTML({HTMLAttributes}){return ['img',HTMLAttributes]}})
const editor=new Editor({element:document.createElement('div'),extensions:[StarterKit.configure({link:{openOnClick:false}}),ImageNode],editorProps:{transformPastedHTML:sanitizeHtml}})
editor.view.pasteHTML(payload,new dom.window.Event('paste'))
const pasted=editor.getHTML()
assert.ok(!pasted.includes('javascript:'));assert.ok(!pasted.includes('onerror'));assert.ok(!pasted.includes('https://example.org/tracker'))
assert.ok(pasted.includes('Image not imported'));assert.ok(pasted.includes('data:image/png;base64,'))
editor.destroy()
const world=new JSZip()
world.file('scrivus-world.json',JSON.stringify({kind:'scrivusworld',version:1,components:{loreBook:'data/lorebook.json',atlas:'data/atlas.json'},assets:[]}))
world.file('data/lorebook.json',JSON.stringify({categories:[{id:'c',name:'<script>label</script>',template:[{id:'portrait',type:'image'}],entries:[{id:'e',name:'<img onerror=evil>',fields:{portrait:{path:'https://example.org/tracker.png'}}}]}]}))
world.file('data/atlas.json',JSON.stringify({maps:[{imagePath:'https://example.org/tracker.png',name:'<script>label</script>'}]}))
const worldBytes=await world.generateAsync({type:'uint8array'})
writeFixture('scripts/fixtures/security/untrusted.scrivusworld',worldBytes)
const worldData=(await loadWorldBundle(worldBytes)).data
assert.equal(worldData.loreBook.categories[0].entries[0].fields.portrait,'[Image not imported]')
assert.equal(worldData.atlas.maps[0].imagePath,'')
const markup=require('react-dom/server').renderToStaticMarkup(require('react').createElement('span',null,worldData.loreBook.categories[0].entries[0].name))
assert.ok(markup.includes('&lt;img'));assert.ok(!markup.includes('<img'))
console.log('PASS: real editor paste, World package remote image cleanup, JSX text rendering')

assert.ok(sanitizeHtml('<x-comment-start data-id="comment-1"></x-comment-start><p>Text</p><x-comment-end data-id="comment-1"></x-comment-end>').includes('data-id="comment-1"'))
const manifestTraversal=new JSZip()
manifestTraversal.file('scrivus-world.json',JSON.stringify({kind:'scrivusworld',version:1,components:{},assets:['lorebook/images/../../evil.txt']}))
await assert.rejects(()=>manifestTraversal.generateAsync({type:'uint8array'}).then(loadWorldBundle),/Unsafe/)
const {assertSafeRelativePath}=load('src/archiveSafety.ts')
for(const path of ['/absolute.txt','C:/evil.txt','folder/.. /evil.txt','folder/CON.txt','folder\\..\\evil.txt']) assert.throws(()=>assertSafeRelativePath(path),/Unsafe/)
const application=readFileSync('src/App.tsx','utf8')
assert.ok(application.includes('transformPastedHTML: sanitizeHtml'))
assert.ok(application.includes('openOnClick: false'))
assert.ok(!application.includes('revealItemInDir'))
const nativeSource=readFileSync('src-tauri/src/lib.rs','utf8')
assert.ok(nativeSource.includes('open_js_links_on_click(false)'))
assert.equal((nativeSource.match(/\.on_new_window/g)||[]).length,2)
const defaultPermissions=JSON.parse(readFileSync('src-tauri/capabilities/default.json')).permissions
assert.ok(!defaultPermissions.some(p=>typeof p==='string'&&(/opener:default|reveal-item|open-path|allow-home-|allow-document-|allow-desktop-|allow-download-|create-webview-window/.test(p))))
console.log('PASS: comment markers retained, manifest traversal and Windows path aliases rejected, opening paths and capability assertions')

// Follow-up: untrusted review IDs must fail before session creation.
const {reviewSessionPath}=load('src/reviewSafety.ts')
const {loadReviewCommentsPackage}=load('src/reviewPackages.ts')
const {buildReviewTree}=load('src/reviewTree.ts')
const {packageFailure,PackageImportError}=load('src/packageErrors.ts')
async function reviewBytesFor(reviewId,scenes=[{sceneId:1,fileId:'scene-1',content:'<p>First</p>'},{sceneId:2,fileId:'scene-2',content:'<p>Second</p>'}]) {
  const zip=new JSZip()
  zip.file('scrivus-review.json',JSON.stringify({kind:'scrivusreview',version:1,reviewId}))
  zip.file('snapshot.json',JSON.stringify({reviewId,scenes,projectName:'Test',manuscriptTitle:'Test'}))
  return zip.generateAsync({type:'uint8array'})
}
for(const reviewId of ['../x','..\\x','a/b','C:x','x.','']) {
  await assert.rejects(()=>reviewBytesFor(reviewId).then(loadReviewPackage),/Invalid review ID/)
  await assert.rejects(()=>reviewSessionPath('C:/test-app-data',reviewId),/Invalid review ID/)
  const comments=new JSZip();comments.file('scrivus-comments.json',JSON.stringify({kind:'scrivuscomments',version:1,reviewId}));comments.file('comments.json','[]')
  await assert.rejects(()=>comments.generateAsync({type:'uint8array'}).then(loadReviewCommentsPackage),/Invalid review ID/)
}
writeFixture('scripts/fixtures/security/unsafe-review-id.scrivusreview',await reviewBytesFor('../SCRIVUS-SECURITY-TEST-review-folder'))
const validReview=await loadReviewPackage(await reviewBytesFor('valid_review-1'))
const reviewTree=buildReviewTree(validReview.snapshot)
const flatten=nodes=>nodes.flatMap(node=>[node,...(node.type==='folder'?flatten(node.children):[])])
const nodes=flatten(reviewTree)
assert.equal(new Set(nodes.map(node=>node.id)).size,nodes.length)
for(const id of [1,2])assert.equal(nodes.find(node=>node.id===id).type,'doc')
assert.ok(reviewTree.every(folder=>folder.id>2))
await assert.rejects(()=>reviewBytesFor('duplicate',[{sceneId:1,fileId:'a',content:''},{sceneId:1,fileId:'b',content:''}]).then(loadReviewPackage),/Scene IDs/)
for(const id of [0,-1,1.5])await assert.rejects(()=>reviewBytesFor('invalid',[{sceneId:id,fileId:'a',content:''}]).then(loadReviewPackage),/Scene IDs/)
for(const type of ['World package','review package','comments package']) {
  const failure=packageFailure(type,new PackageImportError('unsafe-path','technical detail'))
  assert.equal(failure.body,`This ${type} wasn't imported because it contains unsafe file paths. It may be damaged or have been tampered with.`)
  assert.equal(failure.details,'technical detail');assert.equal(failure.kind,'error')
}
const largeImage=new JSZip();largeImage.file('atlas/images/map.png',new Uint8Array(40*1024*1024))
await loadSafeArchive(await largeImage.generateAsync({type:'uint8array',compression:'DEFLATE'}))
const {LoreLinkExtension}=load('src/tiptapExtensions.ts')
for(const [text,expected] of [
  ['Adam Carrington, the Bold','Adam Carrington, the Bold'],
  ['adam carrington the bold','adam carrington the bold'],
  ['Adam Carrington. The Bold rose.','Adam Carrington'],
  ['Adamant',null],['Adam,','Adam'],
]) {
  const matches=['Adam','Adam Carrington','Adam Carrington The Bold'].map(keyword=>({keyword,entryId:'adam',categoryId:'characters',entryName:'Adam',categoryName:'Characters'}))
  const instance=new Editor({element:document.createElement('div'),extensions:[StarterKit,LoreLinkExtension.configure({getMatches:()=>matches,enabled:()=>true})],content:`<p>${text}</p>`})
  const links=[...instance.view.dom.querySelectorAll('.lore-link-highlight')]
  assert.deepEqual(links.map(link=>link.textContent),expected?[expected]:[])
  instance.destroy()
}
console.log('PASS: review ID rejection, direct-child session path guard, scenes 1/2 binder uniqueness, failure copy, 40 MiB map and real lore-link ranges')

// Atlas map dimensions are inspected only after archive validation, from asset bytes.
async function atlasBundleBytes(width=1,height=1) {
  const zip=new JSZip()
  zip.file('scrivus-world.json',JSON.stringify({kind:'scrivusworld',version:1,components:{atlas:'data/atlas.json'},assets:['atlas/images/map.png']}))
  zip.file('data/atlas.json',JSON.stringify({maps:[{id:'map',name:'Test map',imagePath:'atlas/images/map.png',imageWidth:width,imageHeight:height}]}))
  zip.file('assets/atlas/images/map.png',new Uint8Array([1,2,3,4]))
  return zip.generateAsync({type:'uint8array'})
}
let decodes=0
const decodeAs=(width,height)=>async bytes=>{decodes++;assert.deepEqual([...bytes],[1,2,3,4]);return {width,height}}
const edgeMap=await loadWorldBundle(await atlasBundleBytes(99999,99999),decodeAs(8192,100))
assert.equal(edgeMap.data.atlas.maps[0].imageWidth,8192,'use asset dimensions, not JSON')
assert.deepEqual(edgeMap.atlasWarnings,[])
await assert.rejects(()=>atlasBundleBytes().then(bytes=>loadWorldBundle(bytes,decodeAs(8193,1))),/limited to 8,192/)
await assert.rejects(()=>atlasBundleBytes().then(bytes=>loadWorldBundle(bytes,decodeAs(1,8193))),/limited to 8,192/)
assert.equal((await loadWorldBundle(await atlasBundleBytes(),decodeAs(6250,8000))).atlasWarnings.length,0,'exactly 50 MP does not warn')
assert.equal((await loadWorldBundle(await atlasBundleBytes(),decodeAs(6251,8000))).atlasWarnings.length,1,'above 50 MP warns')
assert.equal((await loadWorldBundle(await atlasBundleBytes(),decodeAs(8192,8192))).atlasWarnings.length,1)
const beforeRejectedArchive=decodes
await assert.rejects(()=>loadWorldBundle(evilBytes,decodeAs(1,1)),/Unsafe/)
await assert.rejects(()=>loadWorldBundle(oversizedBytes,decodeAs(1,1)),/size limit/)
assert.equal(decodes,beforeRejectedArchive,'archive validation must reject before image inspection')
console.log('PASS: shared Atlas dimensions, actual asset-byte inspection, 8192/8193 boundaries, 50 MP warning boundary and archive-first ordering')
const {isCoverImagePath}=load('src/imagePaths.ts')
assert.equal(isCoverImagePath('cover/cover-123.jpg'),true)
assert.equal(isCoverImagePath('cover/../outside.png'),false)
assert.equal(isCoverImagePath('https://example.org/cover.png'),false)
console.log('PASS: cover preview accepts generated filenames and rejects external/traversal paths')

const React=require('react')
const {MarkdownContent}=load('src/components/MarkdownContent.tsx')
const renderStatic=require('react-dom/server').renderToStaticMarkup
const markdown=renderStatic(React.createElement(MarkdownContent,{text:'# Document\n\n## Section\n\nA **strong** word and `code`.\n\n- First\n- Second\n\n[Unsafe](javascript:alert(1))\n\n'+payload}))
const markdownRoot=document.createElement('div');markdownRoot.innerHTML=markdown
assert.ok(markdownRoot.querySelector('h1'));assert.ok(markdownRoot.querySelector('h2'));assert.ok(markdownRoot.querySelector('ul li'));assert.ok(markdownRoot.querySelector('strong'));assert.ok(markdownRoot.querySelector('code'))
assert.equal(markdownRoot.querySelectorAll('script,[onerror],iframe').length,0)
assert.ok(![...markdownRoot.querySelectorAll('a')].some(a=>a.getAttribute('href').startsWith('javascript:')))
assert.ok(markdownRoot.textContent.includes('Image not imported'))
const {AboutModal}=load('src/components/ConfirmModals.tsx')
const aboutHtml=renderStatic(React.createElement(AboutModal,{open:true,version:'test',changelog:'# Release notes',projectFormatCompatibility:'## Compatibility',privacyNote:'**Privacy**',thirdPartyLicenses:'# Literal licenses\n<script>literal text</script>',onClose:()=>{},onOpenGithub:()=>{}}))
const aboutRoot=document.createElement('div');aboutRoot.innerHTML=aboutHtml
assert.equal(aboutRoot.querySelectorAll('.about-markdown').length,3)
assert.equal(aboutRoot.querySelectorAll('.about-licenses > pre').length,1)
assert.ok(aboutRoot.querySelector('.about-licenses > pre').textContent.includes('<script>literal text</script>'))
console.log('PASS: sanitized Markdown headings/lists/emphasis/code, unsafe HTML/link/image removal, three rendered documents and literal licenses')
