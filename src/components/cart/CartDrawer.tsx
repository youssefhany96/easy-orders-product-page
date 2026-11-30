import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react'
import { formatPrice } from '../../lib/format'
import {
  selectCurrency,
  selectItemCount,
  selectSavings,
  selectSubtotal,
  useCartStore,
} from '../../store/cart'
import { useCartDrawer, useToastStore } from '../../store/ui'
import { CartIcon, CloseIcon } from '../icons'
import { CartLine } from './CartLine'

export default function CartDrawer() {
  const isOpen = useCartDrawer((s) => s.isOpen)
  const close = useCartDrawer((s) => s.close)
  const items = useCartStore((s) => s.items)
  const count = useCartStore(selectItemCount)
  const subtotal = useCartStore(selectSubtotal)
  const savings = useCartStore(selectSavings)
  const currency = useCartStore(selectCurrency)
  const showToast = useToastStore((s) => s.show)

  return (
    <Dialog open={isOpen} onClose={close} className="relative z-50">
      <DialogBackdrop
        transition
        className="fixed inset-0 bg-black/40 transition-opacity duration-300 ease-out data-closed:opacity-0"
      />
      <div className="fixed inset-0 flex justify-end">
        <DialogPanel
          transition
          className="flex h-full w-full max-w-[440px] flex-col bg-white shadow-xl transition duration-300 ease-out data-closed:translate-x-full"
          data-testid="cart-drawer"
        >
          <div className="flex items-center justify-between px-5 pt-6 pb-5 md:px-6">
            <DialogTitle className="text-2xl leading-[28.8px] font-semibold text-ink-title">
              Your Cart{' '}
              <span className="text-base font-medium text-gray-label" data-testid="cart-count">
                ({count} {count === 1 ? 'item' : 'items'})
              </span>
            </DialogTitle>
            <button
              type="button"
              onClick={close}
              className="flex size-10 items-center justify-center rounded-lg bg-surface text-ink hover:bg-surface-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              aria-label="Close cart"
            >
              <CloseIcon />
            </button>
          </div>
          <div className="mx-5 dashed-divider md:mx-6" />

          {items.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
              <span className="flex size-16 items-center justify-center rounded-full bg-surface text-gray-strong">
                <CartIcon className="size-7" />
              </span>
              <p className="text-xl leading-6 font-semibold text-ink-title">Your cart is empty</p>
              <p className="max-w-64 text-sm leading-[22px] text-gray-body">
                Pick a color and size, then add the product to see it here.
              </p>
              <button
                type="button"
                onClick={close}
                className="mt-2 h-12 rounded-lg bg-ink px-8 text-base font-semibold text-white hover:bg-ink-soft"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <>
              <ul className="flex-1 divide-y divide-dashed divide-gray-line/60 overflow-y-auto overscroll-contain px-5 md:px-6">
                {items.map((item) => (
                  <CartLine key={item.lineId} item={item} />
                ))}
              </ul>

              <div className="flex flex-col gap-3 border-t border-border px-5 pt-5 pb-6 md:px-6">
                {savings > 0 && (
                  <p className="flex justify-between text-sm leading-5 text-success">
                    <span>You save</span>
                    <span data-testid="cart-savings">{formatPrice(savings, currency)}</span>
                  </p>
                )}
                <p className="flex justify-between text-lg leading-6 font-semibold text-ink">
                  <span>Subtotal</span>
                  <span data-testid="cart-subtotal">{formatPrice(subtotal, currency)}</span>
                </p>
                <p className="text-sm leading-5 text-gray-muted">
                  Shipping is calculated at checkout.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    showToast({
                      message: 'Checkout is outside the scope of this demo.',
                      tone: 'info',
                    })
                  }
                  className="mt-2 h-14 rounded-lg bg-ink text-lg font-semibold text-white hover:bg-ink-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  Checkout · {formatPrice(subtotal, currency)}
                </button>
                <button
                  type="button"
                  onClick={close}
                  className="h-12 rounded-lg border border-border-strong text-base font-medium text-ink-soft hover:border-ink"
                >
                  Continue Shopping
                </button>
              </div>
            </>
          )}
        </DialogPanel>
      </div>
    </Dialog>
  )
}
