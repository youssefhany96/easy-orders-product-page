import type { ComponentProps } from 'react'

export function RailButton({ className = '', ...props }: ComponentProps<'button'>) {
  return (
    <button
      type="button"
      className={`flex size-11 items-center justify-center rounded-md bg-surface text-ink transition-colors hover:bg-surface-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:opacity-40 lg:size-[52px] lg:rounded-lg ${className}`}
      {...props}
    />
  )
}
