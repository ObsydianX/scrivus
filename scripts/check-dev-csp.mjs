import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createServer } from 'vite'
const server=await createServer({optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true,hmr:false}})
try {
  const html=await server.transformIndexHtml('/index.html',readFileSync('index.html','utf8'))
  for(const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) assert.equal(match[2].trim(),'','Development must not inject inline scripts')
  const transformed=await server.transformRequest('/src/components/LoreKeywordField.tsx')
  assert.ok(!transformed.code.includes('/@react-refresh'))
  console.log('PASS: development HTML has no inline script preamble; TSX transforms without Fast Refresh')
} finally {await server.close()}
