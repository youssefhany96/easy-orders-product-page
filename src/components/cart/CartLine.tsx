import { memo } from 'react'
import { formatPrice } from '../../lib/format'
import { useCartStore, type CartItem } from '../../store/cart'
import { QuantityStepper } from '../ui/QuantityStepper'

export const CartLine = memo(function CartLine({ item }: { item: CartItem }) {
  const updateQuantity = useCartStore((s) => s.updateQuantity)
  const removeItem = useCartStore((s) => s.removeItem)

  return (
    <li className="flex gap-4 py-5" data-testid="cart-line">
      <div className="h-24 w-[72px] shrink-0 overflow-hidden rounded-lg bg-surface">
        <img
          src={item.image}
          alt=""
          loading="lazy"
          decoding="async"
          className="size-full object-contain mix-blend-multiply"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-start justify-between gap-3">
          <p className="line-clamp-2 text-base leading-[20.8px] font-semibold text-ink-title">
            {item.name}
          </p>
          <p
            className="shrink-0 text-base leading-[20.8px] font-semibold text-ink"
            data-testid="line-total"
          >
            {formatPrice(item.unitPrice * item.quantity, item.currency)}
          </p>
        </div>
        {item.options.length > 0 && (
          <p className="text-sm leading-5 text-gray-muted">
            {item.options.map((o) => `${o.name}: ${o.value}`).join(' · ')}
          </p>
        )}
        <p className="flex items-center gap-2 text-sm leading-5">
          {item.compareAtPrice !== null && (
            <s className="text-gray-label">{formatPrice(item.compareAtPrice, item.currency)}</s>
          )}
          <span className="text-gray-body">{formatPrice(item.unitPrice, item.currency)} each</span>
        </p>

        <div className="mt-2 flex items-center justify-between gap-3">
          <QuantityStepper
            size="sm"
            value={item.quantity}
            max={item.maxQuantity}
            onChange={(quantity) => updateQuantity(item.lineId, quantity)}
            label={`Quantity for ${item.name}`}
          />
          <button
            type="button"
            onClick={() => removeItem(item.lineId)}
            className="text-sm leading-5 font-medium text-gray-strong underline underline-offset-2 hover:text-danger"
            aria-label={`Remove ${item.name} (${item.options.map((o) => o.value).join(', ')}) from cart`}
          >
            Remove
          </button>
        </div>
      </div>
    </li>
  )
})
