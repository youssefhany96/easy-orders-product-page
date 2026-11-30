import { formatPrice } from '../../lib/format'
import type { Pricing } from '../../lib/variants'

export function PriceDisplay({ pricing, currency }: { pricing: Pricing; currency: string }) {
  return (
    <p className="flex items-center gap-4" data-testid="price">
      {pricing.compareAt !== null && (
        <s className="text-sm leading-[16.8px] font-medium text-gray-body lg:text-lg lg:leading-[21.6px]">
          <span className="sr-only">Original price </span>
          {formatPrice(pricing.compareAt, currency)}
        </s>
      )}
      <span className="text-xl leading-6 font-semibold text-ink lg:text-[28px] lg:leading-[33.6px]">
        {pricing.compareAt !== null && <span className="sr-only">Sale price </span>}
        {formatPrice(pricing.price, currency)}
      </span>
    </p>
  )
}
