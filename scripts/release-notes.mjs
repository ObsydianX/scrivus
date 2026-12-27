import { readFileSync, appendFileSync } from 'node:fs'
import { randomUUID } from 'node:crypto'

const version = JSON.parse(readFileSync('package.json', 'utf8')).version
const nativeVersion = JSON.parse(readFileSync('src-tauri/tauri.conf.json', 'utf8')).version
const rustVersion = readFileSync('src-tauri/Cargo.toml', 'utf8').match(/^version\s*=\s*"([^"]+)"/m)?.[1]
if (version !== nativeVersion || version !== rustVersion) throw new Error('App version files disagree')
if (process.env.GITHUB_REF_TYPE === 'tag' && process.env.GITHUB_REF_NAME !== `v${version}`) throw new Error('Release tag does not match app version')

const changelog = readFileSync('CHANGELOG.md', 'utf8').replace(/\r\n/g, '\n')
const heading = `## ${version}\n`
const start = changelog.indexOf(heading)
if (start < 0) throw new Error(`Missing changelog section for ${version}`)
const remaining = changelog.slice(start + heading.length)
const end = remaining.search(/^## /m)
const body = (end < 0 ? remaining : remaining.slice(0, end)).trim()
if (!body) throw new Error('Release notes are empty')
if (process.env.GITHUB_OUTPUT) {
  const delimiter = `RELEASE_NOTES_${randomUUID()}`
  appendFileSync(process.env.GITHUB_OUTPUT, `body<<${delimiter}\n${body}\n${delimiter}\n`)
} else {
  process.stdout.write(`${body}\n`)
}
