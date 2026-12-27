import { DEFAULT_SCENE_METADATA } from './constants'
import { validateReviewSnapshot } from './reviewSafety'
import type { ReviewSnapshot } from './storage'
import type { FolderNode, TreeNode } from './types'

export function buildReviewTree(snapshot: ReviewSnapshot): TreeNode[] {
  validateReviewSnapshot(snapshot)
  let nextId = snapshot.scenes.reduce((max, scene) => Math.max(max, scene.sceneId), 0) + 1
  const manuscriptId = nextId++, notesId = nextId++
  const folders = new Map<string, FolderNode>()
  for (const scene of snapshot.scenes) {
    const title = scene.chapterTitle || 'Review'
    if (!folders.has(title)) folders.set(title, { id: nextId++, type: 'folder', label: title, open: true, role: 'chapter', children: [] })
    folders.get(title)!.children.push({ id: scene.sceneId, type: 'doc', label: scene.title, title: scene.title, file: scene.fileId, metadata: DEFAULT_SCENE_METADATA })
  }
  return [
    { id: manuscriptId, type: 'folder', label: snapshot.manuscriptTitle || snapshot.projectName, open: true, role: 'chapter', children: [...folders.values()] },
    { id: notesId, type: 'folder', label: 'Notes', open: false, children: [] },
  ]
}
