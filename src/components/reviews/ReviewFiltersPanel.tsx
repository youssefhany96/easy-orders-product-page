import { Disclosure, DisclosureButton, DisclosurePanel } from '@headlessui/react'
import type { ReactNode } from 'react'
import { REVIEW_TOPICS, type ReviewFilters } from '../../lib/reviews'
import { ChevronDownIcon, RatingStarIcon } from '../icons'

interface ReviewFiltersPanelProps {
  filters: ReviewFilters
  onToggleRating: (rating: number) => void
  onToggleTopic: (topic: string) => void
}

function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Disclosure defaultOpen as="div" className="flex flex-col gap-3">
      <DisclosureButton className="group flex items-center justify-between text-base leading-[22.4px] font-semibold tracking-[-0.01em] text-ink">
        {title}
        <ChevronDownIcon className="size-3 transition-transform group-data-open:rotate-180 [&_path]:stroke-2" />
      </DisclosureButton>
      <DisclosurePanel as="ul" className="flex flex-col gap-3">
        {children}
      </DisclosurePanel>
    </Disclosure>
  )
}

function Checkbox({
  checked,
  onChange,
  label,
  children,
}: {
  checked: boolean
  onChange: () => void
  /** Overrides the visible text as the accessible name (the star row reads as just "5"). */
  label?: string
  children: ReactNode
}) {
  return (
    <li>
      <label className="flex cursor-pointer items-center gap-2 text-base leading-[25.6px] font-semibold text-gray-arrow">
        <input
          type="checkbox"
          checked={checked}
          onChange={onChange}
          aria-label={label}
          className="m-[3px] size-[18px] shrink-0 cursor-pointer appearance-none border-[1.5px] border-[#c4c8cc] bg-white bg-center bg-no-repeat transition-colors checked:border-ink checked:bg-ink checked:bg-[url('data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2016%2016%22%20fill%3D%22none%22%20stroke%3D%22white%22%20stroke-width%3D%222%22%3E%3Cpath%20d%3D%22M3.5%208.5l3%203%206-7%22/%3E%3C/svg%3E')] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        />
        {children}
      </label>
    </li>
  )
}

export function ReviewFiltersPanel({
  filters,
  onToggleRating,
  onToggleTopic,
}: ReviewFiltersPanelProps) {
  return (
    <div className="flex flex-col gap-4 rounded-lg border-[0.8px] border-dashed border-[#bbbbbb] p-[23.2px]">
      <h3 className="text-xl leading-7 font-semibold tracking-[-0.01em] text-ink-title">
        Reviews Filter
      </h3>
      <div className="dashed-divider" />
      <div className="mt-2 flex flex-col gap-6">
        <FilterGroup title="Rating">
          {[5, 4, 3, 2, 1].map((rating) => (
            <Checkbox
              key={rating}
              checked={filters.ratings.includes(rating)}
              onChange={() => onToggleRating(rating)}
              label={`${rating} stars`}
            >
              <span className="flex items-center gap-1">
                <RatingStarIcon className="size-[18px] text-star" />
                {rating}
              </span>
            </Checkbox>
          ))}
        </FilterGroup>
        <div className="dashed-divider" />
        <FilterGroup title="Review Topics">
          {REVIEW_TOPICS.map((topic) => (
            <Checkbox
              key={topic}
              checked={filters.topics.includes(topic)}
              onChange={() => onToggleTopic(topic)}
            >
              {topic}
            </Checkbox>
          ))}
        </FilterGroup>
      </div>
    </div>
  )
}
