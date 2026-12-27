import DOMPurify from 'dompurify'

export function isAllowedLink(value: string): boolean {
  try { return ['http:', 'https:', 'mailto:'].includes(new URL(value).protocol) } catch { return false }
}
export function isEmbeddedImage(value: string): boolean {
  return /^data:image\/(?:png|jpe?g|gif|webp|avif|bmp);base64,[a-z\d+/=\s]+$/i.test(value)
    || /^blob:/i.test(value)
    || /^asset:\/\//i.test(value)
    || /^https?:\/\/asset\.localhost\//i.test(value)
}
DOMPurify.addHook('uponSanitizeElement', (node, data) => {
  if (data.tagName === 'img') {
    const element = node as Element
    if (!isEmbeddedImage(element.getAttribute('src') ?? '')) {
      element.replaceWith(element.ownerDocument.createTextNode('[Image not imported]'))
    }
  }
})
DOMPurify.addHook('afterSanitizeAttributes', node => {
  if (!(node instanceof Element)) return
  if (node.tagName === 'A') {
    const href = node.getAttribute('href')
    if (!href || !isAllowedLink(href)) node.replaceWith(...Array.from(node.childNodes))
    else { node.removeAttribute('target'); node.setAttribute('rel', 'noopener noreferrer'); node.setAttribute('title', 'Ctrl+click (Cmd+click on Mac) to open link') }
  }
  const style = node.getAttribute('style')
  if (style) {
    if (/url\s*\(|@|expression\s*\(|\\|behavior|binding|image-set|cross-fade/i.test(style)) node.removeAttribute('style')
    else {
      const allowed = new Set(['text-align', 'text-indent', 'text-decoration', 'font-weight', 'font-style', 'font-size', 'font-family', 'color', 'background-color', 'margin-left', 'padding-left', 'white-space'])
      const declarations = style.split(';').filter(rule => allowed.has(rule.split(':')[0].trim().toLowerCase()))
      if (declarations.length) node.setAttribute('style', declarations.join(';'))
      else node.removeAttribute('style')
    }
  }
})
/** The single HTML boundary for both incoming and displayed rich text. */
export function sanitizeHtml(html: string): string {
  return DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true },
    ADD_TAGS: ['x-comment-start', 'x-comment-end'],
    ADD_ATTR: ['data-comment-id', 'data-expression', 'data-type'],
    FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed', 'form', 'input', 'button', 'textarea', 'select', 'link', 'meta', 'base', 'audio', 'video', 'source'],
    FORBID_ATTR: ['srcset', 'formaction', 'action', 'background', 'ping', 'autofocus'],
    SANITIZE_NAMED_PROPS: true,
  })
}
