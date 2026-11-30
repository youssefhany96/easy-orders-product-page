import { memo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from '../icons'
import { FramedPhoto } from '../ui/FramedPhoto'
import { RailButton } from './RailButton'

interface ProductGalleryProps {
  images: string[]
  alt: string
  activeIndex: number
  onActiveIndexChange: (index: number) => void
  actions?: ReactNode
}

/** The zoom origin goes through CSS variables, not state, so mouse moves don't re-render. */
const MainImage = memo(function MainImage({ src, alt }: { src: string; alt: string }) {
  const frameRef = useRef<HTMLDivElement>(null)
  const [locked, setLocked] = useState(false)
  const [hovering, setHovering] = useState(false)
  const zoomed = locked || hovering

  const moveOrigin = (event: { clientX: number; clientY: number }) => {
    const frame = frameRef.current
    if (!frame) return
    const rect = frame.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * 100
    const y = ((event.clientY - rect.top) / rect.height) * 100
    frame.style.setProperty('--zoom-x', `${x}%`)
    frame.style.setProperty('--zoom-y', `${y}%`)
  }

  return (
    <div
      ref={frameRef}
      className={`relative aspect-[458/610] overflow-hidden rounded-lg bg-surface ${zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'}`}
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') setHovering(true)
      }}
      onPointerLeave={() => setHovering(false)}
      onPointerMove={moveOrigin}
      onClick={(e) => {
        moveOrigin(e)
        setLocked((v) => !v)
      }}
      data-testid="gallery-main"
      data-zoomed={zoomed}
    >
      <FramedPhoto src={src} className="animate-fade-in">
        <img
          src={src}
          alt={alt}
          width={1800}
          height={1800}
          fetchPriority="high"
          decoding="async"
          draggable={false}
          className="relative size-full object-contain transition-transform duration-300 ease-out select-none"
          style={{
            transformOrigin: 'var(--zoom-x, 50%) var(--zoom-y, 50%)',
            transform: zoomed ? 'scale(2)' : 'scale(1)',
          }}
        />
      </FramedPhoto>
    </div>
  )
})

export function ProductGallery({
  images,
  alt,
  activeIndex,
  onActiveIndexChange,
  actions,
}: ProductGalleryProps) {
  const count = images.length
  const current = images[activeIndex] ?? images[0]
  const go = (delta: number) => onActiveIndexChange((activeIndex + delta + count) % count)

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (count < 2) return
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      go(-1)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      go(1)
    }
  }

  if (!current) {
    return (
      <div className="aspect-[458/610] rounded-lg bg-surface" aria-label="No image available" />
    )
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Product images"
      className="grid grid-cols-[minmax(0,1fr)_44px] gap-x-3 gap-y-5 lg:grid-cols-[minmax(0,1fr)_52px] lg:gap-x-[35px] xl:gap-y-6"
      onKeyDown={onKeyDown}
    >
      <div className="col-start-1 row-start-1" aria-live="polite">
        {/* Keyed so a new image fades in and resets any locked zoom. */}
        <MainImage
          key={current}
          src={current}
          alt={`${alt} — image ${activeIndex + 1} of ${count}`}
        />
      </div>

      <div className="col-start-2 row-start-1 flex flex-col justify-between">
        <div className="flex flex-col gap-5">{actions}</div>
        {count > 1 && (
          <div className="flex flex-col gap-4 lg:gap-5">
            <RailButton onClick={() => go(-1)} aria-label="Previous image">
              <ChevronLeftIcon />
            </RailButton>
            <RailButton onClick={() => go(1)} aria-label="Next image">
              <ChevronRightIcon />
            </RailButton>
          </div>
        )}
      </div>

      {count > 1 && (
        <ul
          className="col-span-2 flex [scrollbar-width:none] gap-[14.7px] overflow-x-auto lg:gap-5 xl:col-span-1"
          aria-label="Choose image"
        >
          {images.map((src, index) => (
            <li key={src} className="w-[calc((100%-58.8px)/5)] shrink-0 lg:w-[calc((100%-80px)/5)]">
              <button
                type="button"
                onClick={() => onActiveIndexChange(index)}
                aria-label={`Show image ${index + 1} of ${count}`}
                aria-current={index === activeIndex}
                className={`relative block aspect-[76/100] w-full overflow-hidden rounded-md bg-surface transition ring-inset focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink lg:rounded-lg ${
                  index === activeIndex ? 'ring-1 ring-ink' : 'hover:opacity-80'
                }`}
              >
                <FramedPhoto src={src}>
                  <img
                    src={src}
                    alt=""
                    width={1800}
                    height={1800}
                    loading="lazy"
                    decoding="async"
                    className="relative size-full object-contain"
                  />
                </FramedPhoto>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
