import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'

interface WishlistState {
  productIds: string[]
  toggle: (productId: string) => void
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    immer((set) => ({
      productIds: [],
      toggle: (productId) =>
        set((state) => {
          const index = state.productIds.indexOf(productId)
          if (index === -1) state.productIds.push(productId)
          else state.productIds.splice(index, 1)
        }),
    })),
    {
      name: 'eo-wishlist',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ productIds: state.productIds }),
    },
  ),
)
