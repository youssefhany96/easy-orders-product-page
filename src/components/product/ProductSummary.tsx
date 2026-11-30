import type { StockStatus, Pricing } from '../../lib/variants'
import type { Category } from '../../types/product'
import { StarIcon } from '../icons'
import { PriceDisplay } from './PriceDisplay'

interface ProductSummaryProps {
  name: string
  categories: Category[]
  pricing: Pricing
  currency: string
  stock: StockStatus
  rating: number | null
}

const stockDot: Record<StockStatus['state'], string> = {
  in_stock: 'bg-success',
  low_stock: 'bg-star',
  out_of_stock: 'bg-danger',
}

export function ProductSummary({
  name,
  categories,
  pricing,
  currency,
  stock,
  rating,
}: ProductSummaryProps) {
  return (
    <div className="flex flex-col gap-[14px] lg:gap-5">
      <div className="flex flex-col gap-2 lg:gap-3">
        {categories.length > 0 && (
          <ul
            className="flex flex-wrap gap-x-1.5 text-[13px] leading-[15.6px] font-medium tracking-[0.01em] text-gray-label lg:text-base lg:leading-[19.2px]"
            aria-label="Categories"
          >
            {categories.map((category, index) => (
              <li key={category.id}>
                <a href={`#category-${category.slug}`} className="hover:text-gray-strong">
                  {category.name}
                </a>
                {index < categories.length - 1 && <span aria-hidden>,</span>}
              </li>
            ))}
          </ul>
        )}
        <h1 className="text-[23px] leading-[27.6px] font-semibold tracking-[-0.005em] text-ink-title lg:text-4xl lg:leading-[43.2px]">
          {name}
        </h1>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <PriceDisplay pricing={pricing} currency={currency} />
        <div className="flex items-center gap-1 lg:gap-2">
          <p
            className="flex items-center gap-1.5 text-base leading-4 text-gray-body lg:gap-2 lg:text-xl lg:leading-5"
            data-testid="stock-status"
          >
            <span
              aria-hidden
              className={`size-1.5 rounded-full lg:size-2 ${stockDot[stock.state]}`}
            />
            {stock.label}
          </p>
          {rating !== null && (
            <>
              <span aria-hidden className="size-1.5 rounded-full bg-dot" />
              <p className="flex items-center gap-1 text-xl leading-5 font-semibold text-ink lg:text-2xl lg:leading-6">
                <StarIcon className="size-5 text-star lg:size-6" />
                <span className="sr-only">Rated </span>
                {rating.toFixed(1)}
                <span className="sr-only"> out of 5</span>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
