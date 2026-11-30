import { formatCount, type ReviewSummary } from '../../lib/reviews'
import { RatingStarIcon } from '../icons'
import { StarRating } from './StarRating'

const RING_RADIUS = 38
const RING_LENGTH = 2 * Math.PI * RING_RADIUS

export function ReviewSummaryCard({ summary }: { summary: ReviewSummary }) {
  const max = Math.max(1, ...summary.distribution)

  return (
    <div className="flex flex-col gap-6 rounded border-[0.8px] border-dashed border-border-strong py-[15.2px] pr-[22.2px] pl-[16.2px] md:flex-row md:items-start md:justify-between md:gap-[120px] md:rounded-lg md:p-[23.2px]">
      <div className="flex shrink-0 items-center gap-4">
        <div className="relative size-16 md:size-[84px]">
          <svg viewBox="0 0 84 84" className="size-full -rotate-90" aria-hidden>
            <circle cx="42" cy="42" r={RING_RADIUS} fill="none" stroke="#e4e9ee" strokeWidth="6" />
            <circle
              cx="42"
              cy="42"
              r={RING_RADIUS}
              fill="none"
              stroke="var(--color-star)"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={`${(summary.average / 5) * RING_LENGTH} ${RING_LENGTH}`}
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-lg leading-[25.2px] font-semibold tracking-[-0.2px] text-[#0b0f0e] md:text-xl md:leading-7 md:tracking-normal">
            {summary.average.toFixed(1)}
          </span>
        </div>
        <div className="flex flex-col gap-1 md:gap-2">
          <StarRating value={summary.average} />
          <p className="text-xs leading-[19.2px] font-medium text-[#0b0f0e] md:text-base md:leading-[25.6px] md:font-normal md:text-gray-strong">
            from {formatCount(summary.total)} {summary.total === 1 ? 'review' : 'reviews'}
          </p>
        </div>
      </div>

      <ul className="flex flex-1 flex-col gap-3 lg:max-w-[804px]" aria-label="Rating distribution">
        {summary.distribution.map((count, i) => {
          const stars = 5 - i
          return (
            <li key={stars} className="flex h-[17px] items-center md:h-[26px] md:gap-[23.5px]">
              <span className="flex w-10 shrink-0 items-center text-xs leading-[19.2px] font-medium text-[#0b0f0e] md:w-[49px] md:gap-1 md:text-base md:leading-[25.6px]">
                {stars}.0
                <RatingStarIcon className="size-4 text-star md:size-5" />
              </span>
              <span
                className="ml-3 h-2 flex-1 overflow-hidden rounded-full bg-[#e4e9ee] md:ml-0"
                aria-hidden
              >
                <span
                  className="block h-full rounded-full bg-[#0b0f0e]"
                  style={{ width: `${(count / max) * 100}%` }}
                />
              </span>
              <span className="ml-[3px] w-[39px] shrink-0 text-right text-xs leading-[19.2px] font-medium text-[#0b0f0e] md:ml-0 md:text-left md:text-base md:leading-[25.6px]">
                <span className="sr-only">{stars} stars: </span>
                {count}
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
