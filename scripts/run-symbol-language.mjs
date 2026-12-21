import { spawn } from 'node:child_process'

const commands = {
  dev: ['run', 'dev'],
  'tauri-dev': ['run', 'tauri', '--', 'dev'],
  build: ['run', 'build'],
}
const command = commands[process.argv[2]]
if (!command || !process.env.npm_execpath) {
  throw new Error('Use npm run dev:symbols, npm run tauri:dev:symbols, or npm run build:symbols.')
}
const child = spawn(process.execPath, [process.env.npm_execpath, ...command], {
  stdio: 'inherit', windowsHide: true,
  env: { ...process.env, VITE_SCRIVUS_TEST_LANGUAGE: 'symbols' },
})
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal))
child.on('error', error => { console.error(error.message); process.exitCode = 1 })
child.on('exit', code => { process.exitCode = code ?? 1 })
