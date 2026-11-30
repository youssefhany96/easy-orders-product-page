import type { ComponentProps } from 'react'

export function Container({ className = '', ...props }: ComponentProps<'div'>) {
  return <div className={`mx-auto w-full max-w-[1240px] px-5 ${className}`} {...props} />
}
