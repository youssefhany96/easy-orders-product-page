import { memo, useState } from 'react'
import { formatReviewDate, type ReviewItem } from '../../lib/reviews'
import { ThumbUpIcon } from '../icons'
import { StarRating } from './StarRating'

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

const voteButton =
  'flex h-8 items-center justify-center gap-1 rounded-md border border-[#e4e9ee] text-xs leading-[19.2px] text-[#0b0f0e] transition-colors hover:border-gray-label aria-pressed:border-ink md:h-[50px] md:gap-2 md:rounded-lg md:text-base md:leading-[25.6px]'

export const ReviewCard = memo(function ReviewCard({ review }: { review: ReviewItem }) {
  // Votes are local UI state: there is no endpoint to persist them.
  const [vote, setVote] = useState<'up' | 'down' | null>(null)
  const likes = review.likes + (vote === 'up' ? 1 : 0)

  return (
    <article className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-4 py-6 first:pt-0 last:pb-0 md:items-end md:gap-y-6 md:py-8">
      <div className="col-span-2 flex flex-col gap-3 md:col-span-1 md:gap-4">
        <StarRating value={review.rating} className="size-5 md:size-5" />
        <div className="flex flex-col gap-0.5 md:gap-1">
          <h3 className="text-sm leading-[19.6px] font-semibold tracking-[-0.2px] text-ink md:text-lg md:leading-[25.2px] md:tracking-[-0.01em]">
            {review.title}
          </h3>
          <time
            dateTime={review.createdAt}
            className="text-xs leading-[19.2px] text-gray-arrow md:text-base md:leading-[25.6px]"
          >
            {formatReviewDate(review.createdAt)}
          </time>
          {review.body && (
            <p className="mt-1 max-w-xl text-xs leading-[19.2px] text-gray-body md:text-base md:leading-[22px]">
              {review.body}
            </p>
          )}
        </div>
      </div>
      <p className="flex items-center gap-2 text-xs leading-[19.2px] font-medium text-[#0b0f0e] md:gap-3 md:text-base md:leading-[25.6px]">
        <span
          aria-hidden
          className="flex size-6 items-center justify-center rounded-full bg-surface-strong text-[10px] font-semibold text-gray-strong md:size-8 md:text-xs"
        >
          {initials(review.author)}
        </span>
        {review.author}
      </p>

      <div className="flex gap-2 md:col-start-2 md:row-span-2 md:row-start-1 md:gap-4 md:self-end">
        <button
          type="button"
          className={`${voteButton} px-[9px] md:w-20 md:px-0`}
          aria-pressed={vote === 'up'}
          aria-label={`Helpful (${likes})`}
          onClick={() => setVote((v) => (v === 'up' ? null : 'up'))}
        >
          <ThumbUpIcon filled={vote === 'up'} className="size-5 md:size-6" />
          {likes}
        </button>
        <button
          type="button"
          className={`${voteButton} w-8 md:w-12`}
          aria-pressed={vote === 'down'}
          aria-label="Not helpful"
          onClick={() => setVote((v) => (v === 'down' ? null : 'down'))}
        >
          <ThumbUpIcon filled={vote === 'down'} className="size-5 rotate-180 md:size-6" />
        </button>
      </div>
    </article>
  )
})
