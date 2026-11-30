import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'

export interface CartOption {
  name: string
  value: string
}

export interface CartItem {
  lineId: string
  productId: string
  variantId: string | null
  name: string
  image: string
  options: CartOption[]
  unitPrice: number
  compareAtPrice: number | null
  /** The product's `custom_currency`; '' means the store currency. */
  currency: string
  maxQuantity: number
  quantity: number
}

export type CartItemInput = Omit<CartItem, 'lineId' | 'quantity'>

export interface AddToCartResult {
  lineId: string
  added: number
  quantity: number
}

export interface CartState {
  items: CartItem[]
  addItem: (input: CartItemInput, quantity: number) => AddToCartResult
  updateQuantity: (lineId: string, quantity: number) => void
  removeItem: (lineId: string) => void
  clear: () => void
}

export const CART_STORAGE_KEY = 'eo-cart'
const CART_STORAGE_VERSION = 1

export const getLineId = (productId: string, variantId: string | null) =>
  `${productId}:${variantId ?? 'default'}`

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

function isCartItem(value: unknown): value is CartItem {
  if (typeof value !== 'object' || value === null) return false
  const item = value as Record<string, unknown>
  return (
    typeof item.lineId === 'string' &&
    typeof item.name === 'string' &&
    typeof item.unitPrice === 'number' &&
    typeof item.quantity === 'number' &&
    typeof item.maxQuantity === 'number' &&
    Array.isArray(item.options)
  )
}

export const useCartStore = create<CartState>()(
  persist(
    immer((set, get) => ({
      items: [],

      addItem: (input, quantity) => {
        const lineId = getLineId(input.productId, input.variantId)
        const current = get().items.find((i) => i.lineId === lineId)?.quantity ?? 0
        const next = clamp(current + Math.floor(quantity), current, input.maxQuantity)
        const added = Math.max(0, next - current)
        if (added === 0) return { lineId, added, quantity: current }

        set((state) => {
          const line = state.items.find((i) => i.lineId === lineId)
          if (line) {
            Object.assign(line, input, { quantity: next })
          } else {
            state.items.push({ ...input, lineId, quantity: next })
          }
        })
        return { lineId, added, quantity: next }
      },

      updateQuantity: (lineId, quantity) =>
        set((state) => {
          const line = state.items.find((i) => i.lineId === lineId)
          if (line) line.quantity = clamp(Math.floor(quantity), 1, line.maxQuantity)
        }),

      removeItem: (lineId) =>
        set((state) => {
          const index = state.items.findIndex((i) => i.lineId === lineId)
          if (index !== -1) state.items.splice(index, 1)
        }),

      clear: () =>
        set((state) => {
          state.items = []
        }),
    })),
    {
      name: CART_STORAGE_KEY,
      version: CART_STORAGE_VERSION,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
      // localStorage is user-editable and survives deploys: keep only well-formed lines.
      merge: (persisted, current) => {
        const items = (persisted as { items?: unknown } | undefined)?.items
        return {
          ...current,
          items: Array.isArray(items)
            ? items.filter(isCartItem).map((i) => ({
                ...i,
                // Lines saved before currencies were stored have none: use the store currency.
                currency: typeof i.currency === 'string' ? i.currency : '',
                quantity: clamp(Math.floor(i.quantity), 1, Math.max(1, i.maxQuantity)),
              }))
            : [],
        }
      },
    },
  ),
)

export const selectItemCount = (state: CartState) =>
  state.items.reduce((count, item) => count + item.quantity, 0)

export const selectSubtotal = (state: CartState) =>
  state.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)

export const selectSavings = (state: CartState) =>
  state.items.reduce(
    (sum, item) =>
      sum + (item.compareAtPrice ? (item.compareAtPrice - item.unitPrice) * item.quantity : 0),
    0,
  )

/** This app sells one product, so every line shares its currency. */
export const selectCurrency = (state: CartState) => state.items[0]?.currency ?? ''

export const selectLineQuantity = (lineId: string) => (state: CartState) =>
  state.items.find((i) => i.lineId === lineId)?.quantity ?? 0
