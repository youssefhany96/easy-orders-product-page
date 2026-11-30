import type { ReactNode } from 'react'

/**
 * The API's photos are square and these frames are portrait: the photo's top and bottom edge rows
 * are stretched into the empty bands, and the group is multiplied onto the gray card colour.
 */
export function FramedPhoto({
  src,
  className = '',
  children,
}: {
  src: string
  className?: string
  children: ReactNode
}) {
  const url = `url(${JSON.stringify(src)})`
  return (
    <span className={`absolute inset-0 mix-blend-multiply ${className}`}>
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 h-1/2 bg-top bg-no-repeat"
        style={{ backgroundImage: url, backgroundSize: '100% 5000%' }}
      />
      <span
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-1/2 bg-bottom bg-no-repeat"
        style={{ backgroundImage: url, backgroundSize: '100% 5000%' }}
      />
      {children}
    </span>
  )
}
