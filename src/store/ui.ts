import { create } from 'zustand'

interface CartDrawerState {
  isOpen: boolean
  open: () => void
  close: () => void
}

/** Kept apart from the cart store so drawer state is never persisted. */
export const useCartDrawer = create<CartDrawerState>()((set) => ({
  isOpen: false,
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
}))

export interface Toast {
  id: number
  message: string
  tone: 'success' | 'info' | 'error'
  action?: { label: string; onClick: () => void }
}

interface ToastState {
  toast: Toast | null
  show: (toast: Omit<Toast, 'id'>) => void
  dismiss: () => void
}

let toastId = 0

export const useToastStore = create<ToastState>()((set) => ({
  toast: null,
  show: (toast) => set({ toast: { ...toast, id: ++toastId } }),
  dismiss: () => set({ toast: null }),
}))
