export function describeExternalLink(raw: string) {
  try {
    const url = new URL(raw)
    const host = url.host
    return { allowed: ['https:', 'http:', 'mailto:'].includes(url.protocol), domain: host.replace(/^www\./i, ''), host, url: raw }
  } catch { return { allowed: false, domain: '', host: '', url: raw } }
}
export function requestExternalLink(url: string) {
  window.dispatchEvent(new CustomEvent('scrivus-open-external', { detail: url }))
}
