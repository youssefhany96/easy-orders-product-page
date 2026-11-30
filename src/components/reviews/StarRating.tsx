import { RatingStarIcon } from '../icons'

export function StarRating({ value, className = 'size-5' }: { value: number; className?: string }) {
  const filled = Math.round(value)
  return (
    <span className="flex gap-1" role="img" aria-label={`${value.toFixed(1)} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <RatingStarIcon
          key={i}
          className={`${className} ${i < filled ? 'text-star' : 'text-dot'}`}
        />
      ))}
    </span>
  )
}
