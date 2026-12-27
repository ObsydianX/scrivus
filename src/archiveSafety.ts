import { PackageImportError } from './packageErrors'
import JSZip from 'jszip'

export function assertSafeRelativePath(path: string): void {
  if (!path || /[\\:\x00-\x1f]/.test(path) || path.startsWith('/') || path.split('/').some(part =>
    part === '..' || part === '.' || /[. ]$/.test(part) || /^(?:con|prn|aux|nul|com\d|lpt\d)(?:\.|$)/i.test(part)
  )) throw new PackageImportError('unsafe-path', 'Unsafe archive or project path')
}
const MAX_ARCHIVE = 1024 * 1024 * 1024
const MAX_FILE = 32 * 1024 * 1024
const MAX_TOTAL = 1024 * 1024 * 1024
/** Check declared sizes before JSZip can inflate content; reject ZIP64 and traversal. */
export async function loadSafeArchive(bytes: Uint8Array): Promise<JSZip> {
  if (bytes.length > MAX_ARCHIVE) throw new PackageImportError('too-large', 'Archive exceeds 1 GiB compressed limit')
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  let end = -1
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
    if (view.getUint32(i, true) === 0x06054b50 && i + 22 + view.getUint16(i + 20, true) === bytes.length) { end = i; break }
  }
  if (end < 0) throw new Error('Invalid archive directory')
  const count = view.getUint16(end + 10, true)
  if (count > 10000 || count === 0xffff || view.getUint16(end + 4, true) || view.getUint16(end + 6, true)) throw new Error('Unsupported archive size or layout')
  let offset = view.getUint32(end + 16, true), total = 0
  for (let i = 0; i < count; i++) {
    if (offset + 46 > end || view.getUint32(offset, true) !== 0x02014b50) throw new Error('Invalid archive entry')
    const size = view.getUint32(offset + 24, true)
    total += size

    const nameLength = view.getUint16(offset + 28, true)
    const next = offset + 46 + nameLength + view.getUint16(offset + 30, true) + view.getUint16(offset + 32, true)
    if (next > end) throw new Error('Invalid archive entry length')
    const name = new TextDecoder().decode(bytes.subarray(offset + 46, offset + 46 + nameLength))
    assertSafeRelativePath(name)
    const image = /\.(png|jpe?g|gif|webp)$/i.test(name)
    const entryLimit = image ? 200 * 1024 * 1024 : MAX_FILE
    if (size > entryLimit) throw new PackageImportError('too-large', 'Archive entry exceeds expanded size limit', image ? '200 MiB per image' : '32 MiB per text or data entry')
    if (total > MAX_TOTAL) throw new PackageImportError('too-large', 'Archive exceeds total expanded size limit')
    offset = next
  }
  if (offset !== end) throw new Error('Unsupported archive directory')
  const zip = await JSZip.loadAsync(bytes)
  for (const file of Object.values(zip.files)) assertSafeRelativePath((file as typeof file & { unsafeOriginalName?: string }).unsafeOriginalName ?? file.name)
  // Do not trust declared sizes: pause inflation as soon as actual output exceeds
  // the budget, before downstream JSON/string/base64 consumers allocate it all.
  let expanded = 0
  for (const file of Object.values(zip.files)) {
    if (file.dir) continue
    await new Promise<void>((resolve, reject) => {
      let size = 0
      const stream = (file as typeof file & {
        internalStream(type: 'uint8array'): JSZip.JSZipStreamHelper<Uint8Array>
      }).internalStream('uint8array')
      stream.on('data', chunk => {
        size += chunk.length
        expanded += chunk.length
        if (size > (/\.(png|jpe?g|gif|webp)$/i.test(file.name) ? 200 * 1024 * 1024 : MAX_FILE) || expanded > MAX_TOTAL) {
          stream.pause()
          reject(new PackageImportError('too-large', 'Archive exceeds actual expanded size limit', expanded > MAX_TOTAL ? '1 GiB' : /\.(png|jpe?g|gif|webp)$/i.test(file.name) ? '200 MiB per image' : '32 MiB per text or data entry'))
        }
      }).on('error', reject).on('end', resolve).resume()
    })
  }
  return zip
}
