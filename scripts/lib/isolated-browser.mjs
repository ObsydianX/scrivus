import { spawn } from 'node:child_process'
import { resolve } from 'node:path'
import { createServer } from 'vite'
import { connectScrivus } from './scrivus-webview.mjs'

/** Disposable browser and server, separate from the native app and its saved settings. */
export async function openIsolatedBrowser(name) {
  const server = await createServer({ server: { host: '127.0.0.1', port: 1422, strictPort: true } })
  const previousEndpoint = process.env.SCRIVUS_DEBUG_URL
  let browser, page
  const close = async () => {
    if (page) { await page.send('Browser.close').catch(() => {}); page.close() }
    browser?.kill()
    await server.close()
    if (previousEndpoint === undefined) delete process.env.SCRIVUS_DEBUG_URL
    else process.env.SCRIVUS_DEBUG_URL = previousEndpoint
  }
  try {
    await server.listen()
    const executable = process.env.SCRIVUS_TEST_BROWSER ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
    browser = spawn(executable, ['--headless=new', '--disable-gpu', '--no-first-run', '--disable-background-networking', '--no-proxy-server', '--remote-debugging-port=9242', `--user-data-dir=${resolve('node_modules/.' + name + '-browser')}`, 'about:blank'], { stdio: 'ignore', windowsHide: true })
    browser.on('error', error => console.error(error.message))
    process.env.SCRIVUS_DEBUG_URL = 'http://127.0.0.1:9242'
    for (let attempt = 0; attempt < 100; attempt++) {
      try { page = await connectScrivus(); break } catch { await new Promise(done => setTimeout(done, 100)) }
    }
    if (!page) throw new Error('Headless browser did not start')
    await page.send('Network.enable')
    await page.send('Network.setBlockedURLs', { urls: ['https://api.github.com/*'] })
    await page.send('Page.enable')
    await page.send('Page.navigate', { url: 'http://127.0.0.1:1422/' })
    await page.wait(() => page.run(`!!document.querySelector('style[data-vite-dev-id$="/src/App.css"]')`))
    return { page, close }
  } catch (error) { await close(); throw error }
}
