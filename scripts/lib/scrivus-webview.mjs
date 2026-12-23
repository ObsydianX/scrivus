import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

/** Connect to an existing development WebView; never launch or close the app. */
export async function connectScrivus({ workspace } = {}) {
  const endpoint = process.env.SCRIVUS_DEBUG_URL ?? 'http://127.0.0.1:9237'
  const targets = await fetch(`${endpoint}/json/list`).then(response => response.json())
  const target = targets.find(item => item.type === 'page' && /^(https?:|tauri:)/.test(item.url) && (workspace
    ? item.url.includes(`workspace=${workspace}`)
    : !item.url.includes('workspace=')))
  if (!target) throw new Error('Open the Scrivus development app with remote debugging enabled.')
  const socket = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true })
    socket.addEventListener('error', reject, { once: true })
  })

  let nextId = 0
  const pending = new Map()
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data)
    pending.get(message.id)?.(message)
  })
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++nextId
    const timer = setTimeout(() => {
      pending.delete(id)
      reject(new Error(`WebView request timed out: ${method}`))
    }, 15000)
    pending.set(id, message => {
      clearTimeout(timer)
      pending.delete(id)
      if (message.error) reject(new Error(message.error.message))
      else resolve(message.result)
    })
    socket.send(JSON.stringify({ id, method, params }))
  })
  const run = async expression => {
    const result = await send('Runtime.evaluate', {
      expression, awaitPromise: true, returnByValue: true, userGesture: true,
    })
    if (result.exceptionDetails) {
      throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text)
    }
    return result.result.value
  }
  const wait = async (predicate, label = 'WebView condition') => {
    for (let attempt = 0; attempt < 100; attempt++) {
      if (await predicate()) return
      await new Promise(resolve => setTimeout(resolve, 100))
    }
    throw new Error(`Timed out: ${label}`)
  }
  const shot = async name => {
    if (!/^[a-z0-9_-]+$/i.test(name)) throw new Error('Invalid screenshot name')
    await run('document.fonts.ready.then(() => true)')
    await new Promise(resolve => setTimeout(resolve, 300))
    const directory = 'node_modules/panel-review'
    await mkdir(directory, { recursive: true })
    const { data } = await send('Page.captureScreenshot', { format: 'png' })
    await writeFile(join(directory, `${name}.png`), Buffer.from(data, 'base64'))
    console.log(`Screenshot: ${name}`)
  }
  return { run, send, wait, shot, close: () => socket.close() }
}
