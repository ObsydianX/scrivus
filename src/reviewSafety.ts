import { resolve, dirname } from '@tauri-apps/api/path'
import { PackageImportError } from './packageErrors'
import type { ReviewSnapshot } from './storage'

export function validateReviewId(id: unknown): asserts id is string {
  if (typeof id !== 'string' || !/^[A-Za-z0-9_-]{1,100}$/.test(id)) throw new PackageImportError(typeof id === 'string' && /[.\\/:]/.test(id) ? 'unsafe-path' : 'invalid', 'Invalid review ID: expected 1–100 letters, digits, hyphens or underscores')
}
export function validateReviewSnapshot(snapshot: ReviewSnapshot) {
  validateReviewId(snapshot?.reviewId)
  if (!Array.isArray(snapshot.scenes)) throw new PackageImportError('invalid', 'Review scenes must be an array')
  const ids = new Set<number>()
  const files = new Set<string>()
  for (const scene of snapshot.scenes) {
    if (!Number.isSafeInteger(scene.sceneId) || scene.sceneId <= 0 || scene.sceneId > Number.MAX_SAFE_INTEGER - snapshot.scenes.length - 4 || ids.has(scene.sceneId)) throw new PackageImportError('invalid', 'Scene IDs must be unique positive safe integers')
    if (typeof scene.fileId !== 'string' || !/^[A-Za-z0-9_-]{1,100}$/.test(scene.fileId) || files.has(scene.fileId.toLowerCase())) throw new PackageImportError('invalid', 'Scene file IDs must be unique safe identifiers')
    if (typeof scene.content !== 'string') throw new PackageImportError('invalid', 'Scene content must be text')
    ids.add(scene.sceneId); files.add(scene.fileId.toLowerCase())
  }
}
export async function reviewSessionPath(appData: string, reviewId: string) {
  validateReviewId(reviewId)
  const root = await resolve(appData, 'review-sessions')
  const path = await resolve(root, reviewId)
  const canonical = (value: string) => value.replace(/\\/g, '/').replace(/\/$/, '')
  if (canonical(await dirname(path)) !== canonical(root)) throw new PackageImportError('unsafe-path', 'Review session is not a direct child of review-sessions')
  return path
}
