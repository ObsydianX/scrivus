import { useEffect, useRef, useState } from 'react'
import { openUrl } from '@tauri-apps/plugin-opener'
import { ModalOverlay } from './Overlay'
import { describeExternalLink, requestExternalLink } from '../externalLinks'

export function ExternalLinkDialog() {
  const [link, setLink] = useState<ReturnType<typeof describeExternalLink> | null>(null)

  const [error, setError] = useState('')
  const previousFocus = useRef<HTMLElement | null>(null)
  const close = () => { setLink(null); previousFocus.current?.focus() }
  useEffect(() => {
    const request = (event: Event) => {
      const next = describeExternalLink(String((event as CustomEvent).detail))
      previousFocus.current = document.activeElement as HTMLElement | null
      setLink(next); setError('')
    }
    const intercept = (event: MouseEvent) => {
      if (event.type === 'auxclick' && event.button !== 1) return
      const anchor = (event.target as Element | null)?.closest('a[href]')
      if (!anchor) return
      const href = anchor.getAttribute('href') ?? ''
      if (href.startsWith('#')) return
      const inEditor = Boolean(anchor.closest('.ProseMirror'))
      if (inEditor && !event.ctrlKey && !event.metaKey) { event.preventDefault(); return }
      event.preventDefault(); event.stopImmediatePropagation()
      requestExternalLink(href)
    }
    window.addEventListener('scrivus-open-external', request)
    document.addEventListener('click', intercept, true)
    document.addEventListener('auxclick', intercept, true)
    return () => {
      window.removeEventListener('scrivus-open-external', request)
      document.removeEventListener('click', intercept, true)
      document.removeEventListener('auxclick', intercept, true)
    }
  }, [])
  useEffect(() => {
    if (!link) return
    const handler = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); event.stopImmediatePropagation(); close() }
      if (event.key === 'Tab') {
        const buttons = document.querySelectorAll<HTMLElement>('.external-link-dialog button, .external-link-dialog input')
        const first = buttons[0], last = buttons[buttons.length - 1]
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
      }
    }
    window.addEventListener('keydown', handler, true)
    return () => window.removeEventListener('keydown', handler, true)
  }, [link])
  if (!link) return null
  // Search only after credentials in the authority, never in a username/path.
  const authority = link.url.match(/^[a-z][a-z\d+.-]*:\/\/([^/?#]*)/i)
  const authorityStart = authority ? authority[0].length - authority[1].length : 0
  const credentialsEnd = authority ? authority[1].lastIndexOf('@') + 1 : 0
  const hostIndex = link.host ? link.url.indexOf(link.host, authorityStart + credentialsEnd) : -1
  return <ModalOverlay layer="top-dialog" className="modal-overlay"><div className="modal-box external-link-dialog" role="dialog" aria-modal="true" aria-labelledby="external-link-title">
    <p className="modal-title" id="external-link-title">{link.allowed ? `Open ${link.domain}?` : "This link can't be opened"}</p>
    {link.allowed && <p>{link.url.toLowerCase().startsWith('mailto:') ? 'This link will open your mail application.' : 'This link will open in your web browser.'}</p>}
    <div className="external-link-url">{hostIndex < 0 ? link.url : <>{link.url.slice(0, hostIndex)}<strong>{link.host}</strong>{link.url.slice(hostIndex + link.host.length)}</>}</div>
    {error && <p role="alert">{error}</p>}
    <div className="modal-footer">{link.allowed ? <><button className="modal-btn" onClick={close}>Cancel</button><button autoFocus className="modal-btn modal-btn-primary" onClick={async () => {
      try { await openUrl(link.url); close() }
      catch { setError('The link could not be opened.') }
    }}>Open link</button></> : <button autoFocus className="modal-btn" onClick={close}>Close</button>}</div>
  </div></ModalOverlay>
}
