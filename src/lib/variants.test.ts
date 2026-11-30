import { describe, expect, it } from 'vitest'
import { apiProduct, trackedProduct } from '../test/factories'
import {
  canOrder,
  findVariant,
  getInitialSelection,
  getMaxQuantity,
  getMissingVariations,
  getPricing,
  getStockStatus,
  isOptionAvailable,
  selectOption,
} from './variants'

describe('findVariant', () => {
  it('returns undefined until every variation is selected', () => {
    expect(findVariant(apiProduct, { color: 'brown' })).toBeUndefined()
  })

  it('returns the variant matching a complete selection', () => {
    const variant = findVariant(apiProduct, { color: 'black', size: '40' })
    expect(variant?.variation_props.map((p) => p.variation_prop).sort()).toEqual(['40', 'black'])
  })

  it('returns undefined for a combination that does not exist', () => {
    expect(findVariant(apiProduct, { color: 'black', size: '44' })).toBeUndefined()
  })
})

describe('getMissingVariations', () => {
  it('lists the variations still to choose, in API order', () => {
    expect(getMissingVariations(apiProduct, {}).map((v) => v.name)).toEqual(['color', 'size'])
    expect(getMissingVariations(apiProduct, { color: 'brown' }).map((v) => v.name)).toEqual([
      'size',
    ])
  })
})

describe('availability', () => {
  it('treats every option as available when stock is not tracked (the real API data)', () => {
    // The API sends quantity 0 everywhere with track_stock: false.
    expect(apiProduct.track_stock).toBe(false)
    expect(isOptionAvailable(apiProduct, { color: 'brown' }, 'size', '38')).toBe(true)
  })

  it('disables a size that is out of stock for the selected color only', () => {
    const product = trackedProduct({ 'brown/38': 0 })
    expect(isOptionAvailable(product, { color: 'brown' }, 'size', '38')).toBe(false)
    expect(isOptionAvailable(product, { color: 'black' }, 'size', '38')).toBe(true)
  })

  it('disables a color only when none of its sizes can be ordered', () => {
    const product = trackedProduct({ 'biege/38': 0, 'biege/40': 0, 'biege/42': 0, 'black/40': 0 })
    expect(isOptionAvailable(product, {}, 'color', 'biege')).toBe(false)
    expect(isOptionAvailable(product, {}, 'color', 'black')).toBe(true)
  })

  it('ignores later selections when checking an earlier variation', () => {
    // With size 40 chosen, black (whose 40 is sold out) must still be selectable.
    const product = trackedProduct({ 'black/40': 0 })
    expect(isOptionAvailable(product, { color: 'brown', size: '40' }, 'color', 'black')).toBe(true)
  })

  it('allows ordering past zero when disable_orders_for_no_stock is false', () => {
    const product = trackedProduct({}, { disable_orders_for_no_stock: false })
    expect(canOrder(product, 0)).toBe(true)
  })
})

describe('selectOption', () => {
  it('clears a later choice that the new choice makes unavailable', () => {
    const product = trackedProduct({ 'black/40': 0 })
    expect(selectOption(product, { color: 'brown', size: '40' }, 'color', 'black')).toEqual({
      color: 'black',
    })
  })

  it('keeps later choices that are still available', () => {
    const product = trackedProduct()
    expect(selectOption(product, { color: 'brown', size: '40' }, 'color', 'black')).toEqual({
      color: 'black',
      size: '40',
    })
  })
})

describe('getInitialSelection', () => {
  it('pre-selects the first available color and leaves size for the shopper', () => {
    expect(getInitialSelection(apiProduct)).toEqual({ color: 'brown' })
  })

  it('skips a sold-out first color', () => {
    const product = trackedProduct({ 'brown/38': 0, 'brown/40': 0, 'brown/42': 0 })
    expect(getInitialSelection(product)).toEqual({ color: 'black' })
  })
})

describe('getPricing', () => {
  it('shows the product sale price before a variant is chosen', () => {
    expect(getPricing(apiProduct)).toEqual({ price: 160, compareAt: 190 })
  })

  it('keeps the product discount when the variant sale_price is 0 (not set)', () => {
    const variant = findVariant(apiProduct, { color: 'brown', size: '40' })
    expect(variant?.sale_price).toBe(0)
    expect(getPricing(apiProduct, variant)).toEqual({ price: 160, compareAt: 190 })
  })

  it('uses variant prices when they are set', () => {
    const variant = { ...apiProduct.variants[0]!, price: 220, sale_price: 199 }
    expect(getPricing(apiProduct, variant)).toEqual({ price: 199, compareAt: 220 })
  })

  it('shows no discount when the sale price is not lower than the price', () => {
    expect(getPricing({ ...apiProduct, sale_price: 0 })).toEqual({ price: 190, compareAt: null })
    expect(getPricing({ ...apiProduct, sale_price: 190 })).toEqual({ price: 190, compareAt: null })
  })
})

describe('stock', () => {
  it('caps quantity at 10 when stock is not tracked', () => {
    expect(getMaxQuantity(apiProduct)).toBe(10)
  })

  it('caps quantity at the variant stock when tracked', () => {
    const product = trackedProduct({ 'brown/40': 3 })
    const variant = findVariant(product, { color: 'brown', size: '40' })
    expect(getMaxQuantity(product, variant)).toBe(3)
  })

  it('reports in stock, low stock and out of stock', () => {
    const product = trackedProduct({ 'brown/38': 0, 'brown/40': 2 })
    expect(getStockStatus(apiProduct)).toEqual({ state: 'in_stock', label: 'In stock' })
    expect(getStockStatus(product, findVariant(product, { color: 'brown', size: '40' }))).toEqual({
      state: 'low_stock',
      label: 'Only 2 left',
    })
    expect(
      getStockStatus(product, findVariant(product, { color: 'brown', size: '38' })).state,
    ).toBe('out_of_stock')
  })
})
