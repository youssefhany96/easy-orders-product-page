export const config = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? 'https://api.easy-orders.net/api/v1',
  storeSlug: import.meta.env.VITE_STORE_SLUG ?? 'clear-theme',
  productSlug: import.meta.env.VITE_PRODUCT_SLUG ?? 'Sneakers12',
  /** The API returns `custom_currency: ''` for this store; it ships within Egypt. */
  currency: import.meta.env.VITE_CURRENCY ?? 'EGP',
  maxQuantityUntracked: 10,
} as const
