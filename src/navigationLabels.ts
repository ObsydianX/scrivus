import { t } from './localization'

const workspaceKeys = {
  editor: 'navigation.workspaces.editor', revision: 'navigation.workspaces.revision',
  outline: 'navigation.workspaces.outline', lorebook: 'navigation.workspaces.lorebook',
  mindmap: 'navigation.workspaces.mindmap', atlas: 'navigation.workspaces.atlas',
} as const

/** Display labels only: workspace IDs stay independent of the selected language. */
export function workspaceLabel(id: keyof typeof workspaceKeys) {
  return t(workspaceKeys[id])
}
