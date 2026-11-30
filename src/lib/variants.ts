import { config } from '../config'
import type { Product, Selection, Variant, Variation } from '../types/product'

const LOW_STOCK_THRESHOLD = 5

export function variantMatches(variant: Variant, selection: Selection): boolean {
  return Object.entries(selection).every(([variation, value]) =>
    variant.variation_props.some((p) => p.variation === variation && p.variation_prop === value),
  )
}

export function isSelectionComplete(product: Product, selection: Selection): boolean {
  return product.variations.every((v) => selection[v.name] !== undefined)
}

export function getMissingVariations(product: Product, selection: Selection): Variation[] {
  return product.variations.filter((v) => selection[v.name] === undefined)
}

export function findVariant(product: Product, selection: Selection): Variant | undefined {
  if (product.variants.length === 0 || !isSelectionComplete(product, selection)) return undefined
  return product.variants.find((v) => variantMatches(v, selection))
}

/**
 * `track_stock: false` means quantities are meaningless (the API sends 0 everywhere),
 * and `disable_orders_for_no_stock: false` allows ordering past zero.
 */
export function canOrder(product: Product, quantity: number): boolean {
  return !product.track_stock || quantity > 0 || !product.disable_orders_for_no_stock
}

/**
 * Checked against earlier variations only (color before size): checking every selection would
 * trap users, e.g. with size 38 picked, a color without a 38 could never be chosen.
 */
export function isOptionAvailable(
  product: Product,
  selection: Selection,
  variationName: string,
  propName: string,
): boolean {
  if (product.variants.length === 0) return true

  const constraint: Selection = {}
  for (const variation of product.variations) {
    if (variation.name === variationName) break
    const selected = selection[variation.name]
    if (selected !== undefined) constraint[variation.name] = selected
  }
  constraint[variationName] = propName

  return product.variants.some(
    (v) => variantMatches(v, constraint) && canOrder(product, v.quantity),
  )
}

export function selectOption(
  product: Product,
  selection: Selection,
  variationName: string,
  propName: string,
): Selection {
  const next: Selection = { ...selection, [variationName]: propName }
  const index = product.variations.findIndex((v) => v.name === variationName)

  for (const variation of product.variations.slice(index + 1)) {
    const selected = next[variation.name]
    if (selected !== undefined && !isOptionAvailable(product, next, variation.name, selected)) {
      delete next[variation.name]
    }
  }
  return next
}

/** Sizes stay unselected on purpose: the shopper must choose one. */
export function getInitialSelection(product: Product): Selection {
  const visual = product.variations.find((v) => v.type === 'image' || v.type === 'color')
  if (!visual) return {}
  const first = visual.props.find((p) => isOptionAvailable(product, {}, visual.name, p.name))
  return first ? { [visual.name]: first.name } : {}
}

export interface Pricing {
  price: number
  compareAt: number | null
}

/**
 * Variant values of 0 mean "not set": the API sends every variant with `sale_price: 0` while the
 * product is on sale (190 -> 160), so reading 0 literally would drop the discount.
 */
export function getPricing(product: Product, variant?: Variant): Pricing {
  const base = variant?.price || product.price
  const sale = variant?.sale_price || product.sale_price
  return sale > 0 && sale < base
    ? { price: sale, compareAt: base }
    : { price: base, compareAt: null }
}

export function getMaxQuantity(product: Product, variant?: Variant): number {
  const cap = config.maxQuantityUntracked
  if (!product.track_stock || !product.disable_orders_for_no_stock) return cap
  const stock = variant ? variant.quantity : product.quantity
  return Math.max(0, Math.min(stock, cap))
}

export type StockState = 'in_stock' | 'low_stock' | 'out_of_stock'

export interface StockStatus {
  state: StockState
  label: string
}

export function getStockStatus(product: Product, variant?: Variant): StockStatus {
  if (!product.track_stock) return { state: 'in_stock', label: 'In stock' }

  const quantity = variant
    ? variant.quantity
    : product.variants.length > 0
      ? product.variants.reduce((sum, v) => sum + Math.max(0, v.quantity), 0)
      : product.quantity

  if (quantity <= 0) return { state: 'out_of_stock', label: 'Out of stock' }
  if (quantity <= LOW_STOCK_THRESHOLD) return { state: 'low_stock', label: `Only ${quantity} left` }
  return { state: 'in_stock', label: 'In stock' }
}
