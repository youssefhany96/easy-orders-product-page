import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { sanitizeDescription } from '../../lib/sanitize'

export function ProductDescription({ html }: { html: string }) {
  const safeHtml = useMemo(() => sanitizeDescription(html), [html])
  const bodyRef = useRef<HTMLDivElement>(null)
  const [expanded, setExpanded] = useState(false)
  const [overflows, setOverflows] = useState(false)

  // Longer text is cut one line early so "See More" fills the last of the --lines lines.
  useLayoutEffect(() => {
    const el = bodyRef.current
    if (!el || expanded) return
    const measure = () => {
      const style = getComputedStyle(el)
      const designHeight = Number(style.getPropertyValue('--lines')) * parseFloat(style.lineHeight)
      setOverflows(el.scrollHeight > designHeight + 1)
    }
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [safeHtml, expanded])

  if (!safeHtml) return null

  return (
    <section
      id="product-description"
      className="flex flex-col gap-2.5"
      aria-labelledby="description-heading"
    >
      <h2
        id="description-heading"
        className="font-raleway text-lg leading-[21.6px] font-bold text-ink-title lg:text-xl lg:leading-6"
      >
        Description:
      </h2>
      <div>
        <div
          ref={bodyRef}
          id="description-body"
          className="prose-description overflow-hidden text-sm leading-[18.2px] [overflow-wrap:anywhere] text-gray-body [--lines:5] lg:text-base lg:leading-[20.8px] lg:[--lines:4]"
          style={
            expanded
              ? undefined
              : {
                  maxHeight: overflows
                    ? 'calc((var(--lines) - 1) * 1lh)'
                    : 'calc(var(--lines) * 1lh)',
                }
          }
          dangerouslySetInnerHTML={{ __html: safeHtml }}
        />
        {(overflows || expanded) && (
          <button
            type="button"
            // block: inline, the button would sit in a line box with the inherited 24px line height.
            className="block text-sm leading-[18.2px] font-medium text-black underline-offset-2 hover:underline lg:text-base lg:leading-[20.8px]"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            aria-controls="description-body"
          >
            {expanded ? 'See Less' : 'See More....'}
          </button>
        )}
      </div>
    </section>
  )
}
