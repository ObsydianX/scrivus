import { applyTheme, themes } from '../customThemes'
import { t } from '../localization'
import { workspaceLabel } from '../navigationLabels'
import { OverlayHost, ModalOverlay } from './Overlay'
import { createElement, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ComponentType, ReactElement } from 'react'
import { isTauri } from '@tauri-apps/api/core'
import { listen } from '@tauri-apps/api/event'
import { getCurrentWindow } from '@tauri-apps/api/window'
import { WebviewWindow } from '@tauri-apps/api/webviewWindow'
import { AtlasView } from './AtlasView'
import { LoreBookView } from './LoreBookView'
import { MindMapView } from './MindMapView'
import { ConfirmDeleteLoreCategoryModal, ConfirmDeleteLoreEntryModal } from './ConfirmModals'
import { LoreEntryEditorModal, LoreTemplateEditorModal } from './LoreEditorModals'
import { LorePresenceModal } from './LorePresenceModal'
import { GradientOverlay } from './GradientOverlay'

const titles = { lorebook: true, mindmap: true, atlas: true }
export type FloatingWorkspace = keyof typeof titles

export function isFloatingWorkspace(value: string): value is FloatingWorkspace {
  return Object.prototype.hasOwnProperty.call(titles, value)
}

const components = {
  lorebook: LoreBookView,
  mindmap: MindMapView,
  atlas: AtlasView,
  template: LoreTemplateEditorModal,
  entry: LoreEntryEditorModal,
  deleteCategory: ConfirmDeleteLoreCategoryModal,
  deleteEntry: ConfirmDeleteLoreEntryModal,
  presence: LorePresenceModal,
}

type Props = Record<string, unknown>
type Surface = keyof typeof components
type Surfaces = Partial<Record<Surface, ReactElement<Props>>>
type Appearance = { theme: string; customTheme?: import('../customThemes').CustomTheme; tintIntensity: number; tintAnimated: boolean }
type Snapshot = Appearance & { ack: number; surfaces: { name: Surface; props: Props; actions: string[] }[] }
type Request = { type: 'ready' } | { type: 'action'; id: number; surface: Surface; name: string; args: unknown[] }
type Reply = { type: 'snapshot'; snapshot: Snapshot } | { type: 'result'; id: number; value?: unknown; error?: string }
type Session = { label: string; projectPath: string; window: WebviewWindow; ready: Promise<void> }

export function useFloatingWorkspaces(projectPath: string | null, reportError: (error: unknown) => void) {
  const [sessions, setSessions] = useState<Partial<Record<FloatingWorkspace, Session>>>({})
  const sessionsRef = useRef(sessions)
  const closing = useRef(new Set<string>())
  const current = (id: FloatingWorkspace) => {
    const session = sessionsRef.current[id]
    return session?.projectPath === projectPath ? session : undefined
  }
  const remove = (label: string) => {
    const remaining = { ...sessionsRef.current }
    for (const id of Object.keys(titles) as FloatingWorkspace[]) {
      if (remaining[id]?.label === label) delete remaining[id]
    }
    sessionsRef.current = remaining
    setSessions(remaining)
  }

  useEffect(() => {
    if (!isTauri()) return
    const subscription = listen<string>('workspace-closed', ({ payload }) => remove(payload))
    return () => { void subscription.then(unlisten => unlisten()) }
  }, [])

  const close = async (session: Session) => {
    if (closing.current.has(session.label)) return
    closing.current.add(session.label)
    try {
      await session.ready
      await session.window.destroy()
      remove(session.label)
    } catch (error) {
      if (Object.values(sessionsRef.current).includes(session)) reportError(error)
    } finally {
      closing.current.delete(session.label)
    }
  }

  useEffect(() => {
    for (const session of Object.values(sessionsRef.current)) {
      if (session.projectPath !== projectPath) void close(session)
    }
  }, [projectPath])

  const toggle = async (id: FloatingWorkspace) => {
    if (!isTauri() || !projectPath) return
    const existing = current(id)
    if (existing) {
      await close(existing)
      return
    }
    const label = `workspace-${id}-${crypto.randomUUID()}`
    const window = new WebviewWindow(label, {
      url: `index.html?workspace=${id}&session=${label}`,
      title: t('floating.title', { workspace: workspaceLabel(id) }),
      width: 1050,
      height: 720,
      minWidth: 640,
      minHeight: 400,
      dragDropEnabled: false,
    })
    const ready = new Promise<void>((resolve, reject) => {
      void window.once('tauri://created', () => resolve())
      void window.once('tauri://error', ({ payload }) => reject(payload))
    })
    const session = { label, projectPath, window, ready }
    sessionsRef.current = { ...sessionsRef.current, [id]: session }
    setSessions(sessionsRef.current)
    try {
      await ready
    } catch (error) {
      remove(label)
      reportError(error)
    }
  }

  const focus = (id: FloatingWorkspace) => {
    const session = current(id)
    if (session) void session.ready.then(() => session.window.setFocus()).catch(() => {})
    return Boolean(session)
  }

  return { current, toggle, focus }
}

// The main window owns the project. Each child receives a view of it and invokes
// the same handlers as the docked workspace, including saves and scene navigation.
export function FloatingWorkspaceHost({ session, surfaces, appearance }: {
  session: Session
  surfaces: Surfaces
  appearance: Appearance
}) {
  const channel = useRef<BroadcastChannel | null>(null)
  const latest = useRef({ surfaces, appearance })
  const ack = useRef(0)
  const lastPublished = useRef<Snapshot | null>(null)

  const publish = (full = false) => {
    const snapshot: Snapshot = { ...latest.current.appearance, customTheme: themes().find(t => t.id === latest.current.appearance.theme), ack: ack.current, surfaces: [] }
    for (const [name, element] of Object.entries(latest.current.surfaces)) {
      const props: Props = {}
      const actions = []
      for (const [key, value] of Object.entries(element.props)) {
        if (typeof value === 'function') actions.push(key)
        else props[key] = value
      }
      snapshot.surfaces.push({ name: name as Surface, props, actions })
    }
    const previous = lastPublished.current
    lastPublished.current = snapshot
    if (full || !previous) {
      channel.current?.postMessage({ type: 'snapshot', snapshot } satisfies Reply)
      return
    }
    // Preserve unchanged prop identities in the child. In particular, the
    // Lore editors reset their local drafts when their source entry changes.
    let changed = snapshot.ack !== previous.ack || snapshot.theme !== previous.theme || JSON.stringify(snapshot.customTheme) !== JSON.stringify(previous.customTheme) ||
      snapshot.tintIntensity !== previous.tintIntensity || snapshot.tintAnimated !== previous.tintAnimated ||
      snapshot.surfaces.length !== previous.surfaces.length
    const updates = snapshot.surfaces.map(surface => {
      const before = previous.surfaces.find(item => item.name === surface.name)
      if (!before) {
        changed = true
        return surface
      }
      const props = Object.fromEntries(Object.entries(surface.props).filter(([key, value]) =>
        !Object.is(value, before.props[key]),
      ))
      changed ||= Object.keys(props).length > 0
      return { ...surface, props }
    })
    if (changed) channel.current?.postMessage({
      type: 'snapshot',
      snapshot: { ...snapshot, surfaces: updates },
    } satisfies Reply)
  }

  useLayoutEffect(() => {
    const connection = new BroadcastChannel(session.label)
    const refreshTheme = () => publish(true)
    window.addEventListener("custom-themes-changed", refreshTheme)
    channel.current = connection
    connection.onmessage = async ({ data }: MessageEvent<Request>) => {
      if (data.type === 'ready') {
        publish(true)
        return
      }
      const props = latest.current.surfaces[data.surface]?.props
      const action = props && Object.prototype.hasOwnProperty.call(props, data.name) ? props[data.name] : undefined
      if (typeof action !== 'function') return
      try {
        ack.current = data.id
        const value = await action(...data.args)
        if (channel.current === connection) {
          connection.postMessage({ type: 'result', id: data.id, value } satisfies Reply)
        }
      } catch (error) {
        if (channel.current === connection) {
          connection.postMessage({ type: 'result', id: data.id, error: String(error) } satisfies Reply)
        }
      }
    }
    return () => {
      channel.current = null
      lastPublished.current = null
      window.removeEventListener("custom-themes-changed", refreshTheme)
      connection.close()
    }
  }, [session])

  useLayoutEffect(() => {
    latest.current = { surfaces, appearance }
    publish()
  })
  return null
}

export function getFloatingWorkspaceSession() {
  if (!isTauri()) return null
  const params = new URLSearchParams(location.search)
  const workspace = params.get('workspace')
  const session = params.get('session')
  return workspace && isFloatingWorkspace(workspace) && session === getCurrentWindow().label &&
    session.startsWith(`workspace-${workspace}-`) ? session : null
}

export function FloatingWorkspaceWindow({ session }: { session: string }) {
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null)
  useEffect(() => { if (!snapshot) return; const refresh = () => applyTheme(snapshot.theme); window.addEventListener('storage', refresh); return () => window.removeEventListener('storage', refresh) }, [snapshot?.theme])
  const [error, setError] = useState('')
  const [pendingEdit, setPendingEdit] = useState<{ id: number; prop: 'atlas' | 'map'; value: unknown } | null>(null)
  const channel = useRef<BroadcastChannel | null>(null)
  const nextId = useRef(0)
  const pending = useRef(new Map<number, (value: unknown) => void>())

  useLayoutEffect(() => {
    const connection = new BroadcastChannel(session)
    channel.current = connection
    const requests = pending.current
    connection.onmessage = ({ data }: MessageEvent<Reply>) => {
      if (data.type === 'snapshot') {
        applyTheme(data.snapshot.theme, data.snapshot.customTheme)
        setPendingEdit(edit => edit && edit.id > data.snapshot.ack ? edit : null)
        setSnapshot(previous => ({
          ...data.snapshot,
          surfaces: data.snapshot.surfaces.map(surface => ({
            ...surface,
            props: { ...previous?.surfaces.find(item => item.name === surface.name)?.props, ...surface.props },
          })),
        }))
        return
      }
      if (data.error) {
        setError(data.error)
        setPendingEdit(edit => edit?.id === data.id ? null : edit)
      }
      requests.get(data.id)?.(data.value ?? null)
      requests.delete(data.id)
    }
    connection.postMessage({ type: 'ready' } satisfies Request)
    return () => {
      connection.close()
      channel.current = null
      requests.clear()
    }
  }, [session])

  const run = (surface: Surface, name: string, args: unknown[]) => {
    const id = ++nextId.current
    // A handler passed directly to onClick receives a React event even if its
    // callback takes no arguments. UI events belong to this window and cannot
    // be sent through BroadcastChannel.
    const payload = args.filter(arg => !(arg instanceof Event) &&
      !(arg && typeof arg === 'object' && 'nativeEvent' in arg && arg.nativeEvent instanceof Event),
    )
    // Keep pointer gestures and controlled inputs responsive while the parent
    // normalizes and saves the latest map.
    if (name === 'onChange' && (surface === 'atlas' || surface === 'mindmap')) {
      setPendingEdit({ id, prop: surface === 'atlas' ? 'atlas' : 'map', value: args[0] })
    }
    return new Promise(resolve => {
      try {
        channel.current?.postMessage({ type: 'action', id, surface, name, args: payload } satisfies Request)
        pending.current.set(id, resolve)
      } catch (error) {
        setError(String(error))
        setPendingEdit(edit => edit?.id === id ? null : edit)
        resolve(null)
      }
    })
  }

  return (
    <div id="app" className="app-workspace floating-workspace">
      <div id="editor-area">
        {snapshot ? snapshot.surfaces.map(({ name, props, actions }) => {
          const viewProps = { ...props, key: name }
          const callbacks = Object.fromEntries(actions.map(action => [action, (...args: unknown[]) => run(name, action, args)]))
          if (pendingEdit && pendingEdit.id > snapshot.ack && pendingEdit.prop in props) {
            Object.assign(viewProps, { [pendingEdit.prop]: pendingEdit.value })
          }
          return createElement(components[name] as ComponentType<Props>, { ...viewProps, ...callbacks })
        }) : <p role="status">{t("ui.floating.loading.workspace")}</p>}
      </div>
      {snapshot && snapshot.tintIntensity > 0 && (
        <GradientOverlay animated={snapshot.tintAnimated} intensity={snapshot.tintIntensity} />
      )}
      {error && (
        <ModalOverlay className="modal-overlay">
          <div className="modal-box" role="alertdialog" aria-label={t("ui.floating.workspace.action.failed")}>
            <p>{error}</p>
            <button type="button" onClick={() => setError('')}>{t("ui.floating.close")}</button>
          </div>
        </ModalOverlay>
      )}
      <OverlayHost />
    </div>
  )
}
