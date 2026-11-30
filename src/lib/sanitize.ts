import DOMPurify from 'dompurify'

/**
 * Merchant HTML from a rich-text editor: inline styles are dropped (they reference the store
 * theme's CSS variables) and the editor's empty `<p><br></p>` spacers are removed.
 */
export function sanitizeDescription(html: string): string {
  const clean = DOMPurify.sanitize(html, {
    FORBID_ATTR: ['style'],
    FORBID_TAGS: ['img', 'iframe', 'form', 'input'],
  })

  const template = document.createElement('template')
  template.innerHTML = clean

  template.content.querySelectorAll('p').forEach((p) => {
    if (p.textContent?.trim() === '' && !p.querySelector('img')) p.remove()
  })
  template.content.querySelectorAll('a').forEach((a) => {
    a.setAttribute('target', '_blank')
    a.setAttribute('rel', 'noopener noreferrer')
  })

  return template.innerHTML
}
