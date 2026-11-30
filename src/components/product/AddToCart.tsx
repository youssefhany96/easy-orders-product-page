import { useState } from 'react'
import { selectLineQuantity, getLineId, useCartStore, type CartItemInput } from '../../store/cart'
import { useCartDrawer, useToastStore } from '../../store/ui'
import { QuantityStepper } from '../ui/QuantityStepper'

interface AddToCartProps {
  item: CartItemInput | null
  validate: () => boolean
  maxQuantity: number
  canPurchase: boolean
}

export function AddToCart({ item, validate, maxQuantity, canPurchase }: AddToCartProps) {
  const [quantity, setQuantity] = useState(1)
  const addItem = useCartStore((s) => s.addItem)
  const inCart = useCartStore(
    selectLineQuantity(item ? getLineId(item.productId, item.variantId) : ''),
  )
  const openDrawer = useCartDrawer((s) => s.open)
  const showToast = useToastStore((s) => s.show)

  const remaining = Math.max(0, maxQuantity - inCart)
  const effectiveQuantity = Math.min(quantity, Math.max(1, remaining))
  const atLimit = item !== null && remaining === 0

  const add = (): boolean => {
    if (!validate() || !item) return false

    const result = addItem(item, effectiveQuantity)
    if (result.added === 0) {
      showToast({
        message: `You already have the maximum (${maxQuantity}) in your cart.`,
        tone: 'error',
      })
      return false
    }
    showToast({
      message:
        result.added < effectiveQuantity
          ? `Added ${result.added} — limit of ${maxQuantity} per item.`
          : `Added ${result.added} × ${item.name} to your cart.`,
      tone: 'success',
      action: { label: 'View cart', onClick: openDrawer },
    })
    setQuantity(1)
    return true
  }

  const checkoutNow = () => {
    if (atLimit || add()) openDrawer()
  }

  return (
    <div className="flex flex-col gap-12 lg:gap-14">
      <div className="flex flex-col gap-[18px]">
        <p
          id="quantity-label"
          className="text-lg leading-[21.6px] font-medium text-gray-label lg:text-xl lg:leading-6"
        >
          Quantity:
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <QuantityStepper
            value={effectiveQuantity}
            max={Math.max(1, remaining)}
            onChange={setQuantity}
            label="Quantity"
            disabled={!canPurchase || atLimit}
          />
          <p className="text-sm leading-5 text-gray-muted" aria-live="polite">
            {atLimit
              ? `Maximum of ${maxQuantity} already in your cart`
              : inCart > 0
                ? `${inCart} in your cart · max ${maxQuantity} per item`
                : `Max ${maxQuantity} per item`}
          </p>
        </div>
      </div>

      <div className="flex flex-col items-start gap-[18px] lg:grid lg:grid-cols-[296fr_200fr] lg:gap-6">
        <button
          type="button"
          onClick={add}
          disabled={!canPurchase || atLimit}
          className="h-14 w-[296px] max-w-full rounded-md bg-ink text-lg leading-[21.6px] font-semibold text-white transition-colors hover:bg-ink-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:bg-gray-label lg:h-[58px] lg:w-full lg:rounded-lg lg:text-xl lg:leading-6"
        >
          {canPurchase ? 'Add To Cart' : 'Out of Stock'}
        </button>
        <button
          type="button"
          onClick={checkoutNow}
          disabled={!canPurchase}
          className="h-14 w-[187px] max-w-full rounded-md border border-border-strong bg-white text-lg leading-[21.6px] font-medium text-ink-soft transition-colors hover:border-ink hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:opacity-50 lg:h-[58px] lg:w-full lg:rounded-lg lg:text-xl lg:leading-6"
        >
          Checkout Now
        </button>
      </div>
    </div>
  )
}
