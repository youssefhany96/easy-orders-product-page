import { useMemo, useState } from 'react'
import {
  emptyFilters,
  filterReviews,
  getPageItems,
  summarizeReviews,
  type ReviewFilters,
  type ReviewItem,
  type ReviewTab,
} from '../../lib/reviews'
import { ChevronRightIcon, FilterIcon } from '../icons'
import { ReviewCard } from './ReviewCard'
import { ReviewFiltersPanel } from './ReviewFiltersPanel'
import { ReviewSummaryCard } from './ReviewSummaryCard'

const PAGE_SIZE = 4

const tabs: { id: ReviewTab; label: string }[] = [
  { id: 'all', label: 'All Reviews' },
  { id: 'media', label: 'With Photo & Video' },
  { id: 'description', label: 'With Description' },
]

const toggle = <T,>(list: T[], value: T) =>
  list.includes(value) ? list.filter((v) => v !== value) : [...list, value]

interface ReviewsSectionProps {
  reviews: ReviewItem[]
  isDemo: boolean
}

export function ReviewsSection({ reviews, isDemo }: ReviewsSectionProps) {
  const [filters, setFilters] = useState<ReviewFilters>(emptyFilters)
  const [page, setPage] = useState(1)
  const [showMobileFilters, setShowMobileFilters] = useState(false)

  const summary = useMemo(() => summarizeReviews(reviews), [reviews])
  const filtered = useMemo(() => filterReviews(reviews, filters), [reviews, filters])
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  const updateFilters = (next: Partial<ReviewFilters>) => {
    setFilters((f) => ({ ...f, ...next }))
    setPage(1)
  }

  const filtersPanel = (
    <ReviewFiltersPanel
      filters={filters}
      onToggleRating={(r) => updateFilters({ ratings: toggle(filters.ratings, r) })}
      onToggleTopic={(t) => updateFilters({ topics: toggle(filters.topics, t) })}
    />
  )

  return (
    <section
      aria-labelledby="reviews-heading"
      className="flex flex-col gap-6 lg:-mt-1.5"
      id="reviews"
    >
      <div className="-mb-2 flex items-baseline justify-between gap-4 lg:mb-0">
        <h2
          id="reviews-heading"
          className="text-2xl leading-[33.6px] font-semibold tracking-[-0.2px] text-ink lg:text-[28px] lg:tracking-normal"
        >
          Product Reviews
        </h2>
        {isDemo && (
          <p className="text-xs leading-5 text-gray-muted md:text-sm">
            Sample reviews
            <span className="hidden md:inline">
              {' '}
              — this product has no reviews from the API yet.
            </span>
          </p>
        )}
      </div>

      <ReviewSummaryCard summary={summary} />

      <div className="flex flex-col gap-6 md:flex-row md:items-start md:gap-10">
        <aside className="hidden w-[278px] shrink-0 md:block" aria-label="Review filters">
          {filtersPanel}
        </aside>

        <div className="flex min-w-0 flex-1 flex-col gap-8 md:gap-[34px]">
          <div className="flex flex-col gap-4">
            <h3 className="text-base leading-[22.4px] font-semibold tracking-[-0.2px] text-ink md:text-xl md:leading-7 md:text-ink-title">
              Review Lists
            </h3>
            <div className="flex items-start justify-between gap-3">
              <div
                role="tablist"
                aria-label="Review type"
                className="flex flex-wrap gap-2 md:gap-3"
              >
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={filters.tab === tab.id}
                    onClick={() => updateFilters({ tab: tab.id })}
                    className="h-8 rounded-md border border-[#e4e9ee] px-[9px] text-xs leading-[19.2px] font-medium text-ink transition-colors hover:border-gray-label aria-selected:border-ink-soft aria-selected:bg-surface-strong md:h-[42px] md:rounded-lg md:border-border md:px-[15px] md:text-sm md:leading-[22.4px] md:aria-selected:px-[19px]"
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setShowMobileFilters((v) => !v)}
                aria-expanded={showMobileFilters}
                aria-label="Filter reviews"
                className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-[#e4e9ee] md:hidden"
              >
                <FilterIcon className="size-5" />
              </button>
            </div>
            {showMobileFilters && <div className="md:hidden">{filtersPanel}</div>}
          </div>

          {visible.length === 0 ? (
            <p className="rounded-lg bg-surface px-6 py-10 text-center text-base text-gray-body">
              {reviews.length === 0
                ? 'No reviews yet. Be the first to review this product.'
                : 'No reviews match these filters.'}
            </p>
          ) : (
            <div className="mr-2 flex flex-col divide-y divide-[#e4e9ee] md:mr-0 md:divide-y-[0.5px] md:divide-dashed md:divide-gray-line">
              {visible.map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))}
            </div>
          )}
        </div>
      </div>

      {totalPages > 1 && (
        <nav
          aria-label="Review pages"
          className="mt-3 flex justify-center gap-[6.5px] pl-6 md:mt-2 md:gap-2 md:pl-[300px]"
        >
          {getPageItems(currentPage, totalPages).map((item, i) =>
            item === '…' ? (
              <span
                key={`gap-${i}`}
                className="flex size-9 items-center justify-center rounded-[6.5px] border-[0.8px] border-[#e4e9ee] text-[11.5px] font-medium text-gray-muted md:size-11 md:rounded-lg md:border md:text-sm"
              >
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                onClick={() => setPage(item)}
                aria-current={item === currentPage ? 'page' : undefined}
                className="flex size-9 items-center justify-center rounded-[6.5px] border-[0.8px] border-[#e4e9ee] text-[11.5px] leading-[18.4px] font-medium text-gray-muted hover:border-gray-label aria-[current=page]:border-ink-soft aria-[current=page]:text-ink md:size-11 md:rounded-lg md:border md:text-sm md:leading-[22.4px]"
              >
                {item}
              </button>
            ),
          )}
          <button
            type="button"
            onClick={() => setPage(currentPage + 1)}
            disabled={currentPage === totalPages}
            aria-label="Next page"
            className="flex size-9 items-center justify-center rounded-lg text-ink disabled:opacity-30 md:size-11"
          >
            <ChevronRightIcon className="size-5 md:size-6" />
          </button>
        </nav>
      )}
    </section>
  )
}
