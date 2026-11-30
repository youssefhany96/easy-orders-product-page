import { Fragment } from 'react'
import { BreadcrumbArrowIcon } from '../icons'

export interface Crumb {
  label: string
  href?: string
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="md:pl-[1.5px]">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px] leading-[20.8px] font-medium text-gray-label md:text-base md:leading-[25.6px]">
        {items.map((item, index) => {
          const isLast = index === items.length - 1
          return (
            <Fragment key={`${item.label}-${index}`}>
              <li
                className={
                  isLast
                    ? 'text-sm leading-[22.4px] text-ink-title md:text-base md:leading-[25.6px]'
                    : ''
                }
              >
                {isLast || !item.href ? (
                  <span aria-current={isLast ? 'page' : undefined}>{item.label}</span>
                ) : (
                  <a href={item.href} className="hover:text-ink-title">
                    {item.label}
                  </a>
                )}
              </li>
              {!isLast && (
                <li aria-hidden className="flex text-gray-arrow">
                  <BreadcrumbArrowIcon />
                </li>
              )}
            </Fragment>
          )
        })}
      </ol>
    </nav>
  )
}
