import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import ts from 'typescript'
const source=readFileSync('src/externalLinks.ts','utf8').replace(/^export /gm,'')
const js=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2020}}).outputText
let stored=JSON.stringify({theme:'dark',customThemes:[{id:'example'}]})
const storage={getItem:()=>stored,setItem:(_,value)=>{stored=value}}
const api=new Function('localStorage','window',js+'; return {describeExternalLink};')(storage,{dispatchEvent:()=>{}})
for(const url of ['https://www.scrivus.dev/','http://example.org/a?b=1']) assert.equal(api.describeExternalLink(url).allowed,true)
for(const url of ['javascript:alert(1)','file:///C:/test','data:text/html,test','not a url']) assert.equal(api.describeExternalLink(url).allowed,false)
assert.equal(api.describeExternalLink('https://www.scrivus.dev/path').domain,'scrivus.dev')
assert.equal(api.describeExternalLink('https://scrivus.dev.evil.example/').domain,'scrivus.dev.evil.example')
assert.equal(api.describeExternalLink('mailto:a@example.org').allowed,true)
console.log('External URL policy checks passed')
