import type { Product } from '../types/product'
import fixture from './fixtures/product.json'

/** The real API response for `clear-theme/Sneakers12`, captured on 2026-11-30. */
export const apiProduct = fixture as unknown as Product

/**
 * A copy of the real product with stock tracking switched on. Quantities are given per
 * "color/size" key; unlisted variants default to 5.
 */
export function trackedProduct(
  stock: Record<string, number> = {},
  overrides: Partial<Product> = {},
): Product {
  const product = structuredClone(apiProduct)
  product.track_stock = true
  product.disable_orders_for_no_stock = true
  for (const variant of product.variants) {
    const color = variant.variation_props.find((p) => p.variation === 'color')?.variation_prop
    const size = variant.variation_props.find((p) => p.variation === 'size')?.variation_prop
    variant.quantity = stock[`${color}/${size}`] ?? 5
  }
  return { ...product, ...overrides }
}
