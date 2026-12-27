import { useMemo } from 'react'
import { marked } from 'marked'
import { sanitizeHtml } from '../sanitizeHtml'

/** Markdown is presentation only; its HTML always crosses the shared sanitizer. */
export function MarkdownContent({ text }: { text: string }) {
  const html = useMemo(() => sanitizeHtml(marked.parse(text, { async: false, gfm: true })), [text])
  return <div className="about-markdown" dangerouslySetInnerHTML={{ __html: html }} />
}
