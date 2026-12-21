import { useEffect, useState, type CSSProperties } from 'react'

export const WORKSPACE_LAYOUT = {
  compactBelow: 960,
  panelWidth: 260,
  railWidth: 36,
  headerHeight: 60,
} as const

const isCompact = (width: number) => width < WORKSPACE_LAYOUT.compactBelow

type Workspace = 'editor' | 'revision' | 'outline' | 'lorebook' | 'mindmap' | 'atlas'

/** The shell owns responsive policy; individual panels only render their content. */
export function resolveWorkspaceLayout(width: number, workspace: Workspace, focusMode: boolean, rightTool: 'search' | 'replace' | null) {
  const compact = isCompact(width)
  const writing = workspace === 'editor' || workspace === 'revision'
  return {
    compact,
    showBinder: writing && !focusMode,
    showInspector: workspace === 'editor' && !focusMode && rightTool === null,
    showComments: workspace === 'revision' && !focusMode && rightTool === null,
    style: {
      '--shell-height': `${WORKSPACE_LAYOUT.headerHeight}px`,
      '--panel-width': `${WORKSPACE_LAYOUT.panelWidth}px`,
      '--panel-rail-width': `${WORKSPACE_LAYOUT.railWidth}px`,
      // Reserve these independently of panel visibility to keep text stationary.
      '--writing-left-space': `${compact ? WORKSPACE_LAYOUT.railWidth : WORKSPACE_LAYOUT.panelWidth}px`,
      '--writing-right-space': `${WORKSPACE_LAYOUT.panelWidth}px`,
    } as CSSProperties,
  }
}

export function useWorkspaceViewport() {
  const [width, setWidth] = useState(() => window.innerWidth)
  useEffect(() => {
    const resize = () => setWidth(window.innerWidth)
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])
  return { width, compact: isCompact(width) }
}
