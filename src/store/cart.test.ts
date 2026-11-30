import { beforeEach, describe, expect, it } from 'vitest'
import {
  CART_STORAGE_KEY,
  getLineId,
  selectItemCount,
  selectSavings,
  selectSubtotal,
  useCartStore,
  type CartItemInput,
} from './cart'

const boot = (overrides: Partial<CartItemInput> = {}): CartItemInput => ({
  productId: 'p1',
  variantId: 'brown-40',
  name: 'Achilles Pro',
  image: 'https://example.com/brown.webp',
  options: [
    { name: 'Color', value: 'Brown' },
    { name: 'Size', value: '40' },
  ],
  unitPrice: 160,
  compareAtPrice: 190,
  currency: '',
  maxQuantity: 10,
  ...overrides,
})

const state = () => useCartStore.getState()

beforeEach(() => {
  useCartStore.setState({ items: [] })
  localStorage.clear()
})

describe('addItem', () => {
  it('adds a new line', () => {
    const result = state().addItem(boot(), 2)
    expect(result).toEqual({ lineId: getLineId('p1', 'brown-40'), added: 2, quantity: 2 })
    expect(state().items).toHaveLength(1)
  })

  it('merges the same variant into one line', () => {
    state().addItem(boot(), 2)
    state().addItem(boot(), 3)
    expect(state().items).toHaveLength(1)
    expect(state().items[0]?.quantity).toBe(5)
  })

  it('keeps different variants of one product as separate lines', () => {
    state().addItem(boot(), 1)
    state().addItem(boot({ variantId: 'black-40' }), 1)
    expect(state().items.map((i) => i.variantId)).toEqual(['brown-40', 'black-40'])
  })

  it('caps the line at maxQuantity and reports how many were added', () => {
    state().addItem(boot(), 8)
    const result = state().addItem(boot(), 5)
    expect(result).toMatchObject({ added: 2, quantity: 10 })
  })

  it('adds nothing when the line is already at its max', () => {
    state().addItem(boot(), 10)
    const before = state().items
    expect(state().addItem(boot(), 1)).toMatchObject({ added: 0, quantity: 10 })
    expect(state().items).toBe(before)
  })

  it('refreshes the line price from the latest product data', () => {
    state().addItem(boot(), 1)
    state().addItem(boot({ unitPrice: 150 }), 1)
    expect(state().items[0]?.unitPrice).toBe(150)
  })
})

describe('updateQuantity', () => {
  it('clamps between 1 and maxQuantity', () => {
    const { lineId } = state().addItem(boot(), 2)
    state().updateQuantity(lineId, 0)
    expect(state().items[0]?.quantity).toBe(1)
    state().updateQuantity(lineId, 99)
    expect(state().items[0]?.quantity).toBe(10)
  })

  it('only replaces the edited line (structural sharing via Immer)', () => {
    const a = state().addItem(boot(), 1)
    state().addItem(boot({ variantId: 'black-40' }), 1)
    const untouched = state().items[1]
    state().updateQuantity(a.lineId, 3)
    expect(state().items[1]).toBe(untouched)
  })
})

describe('removeItem and clear', () => {
  it('removes one line', () => {
    const { lineId } = state().addItem(boot(), 1)
    state().addItem(boot({ variantId: 'black-40' }), 1)
    state().removeItem(lineId)
    expect(state().items.map((i) => i.variantId)).toEqual(['black-40'])
  })

  it('clears the cart', () => {
    state().addItem(boot(), 1)
    state().clear()
    expect(state().items).toEqual([])
  })
})

describe('selectors', () => {
  it('computes count, subtotal and savings', () => {
    state().addItem(boot(), 2)
    state().addItem(boot({ variantId: 'black-40', unitPrice: 190, compareAtPrice: null }), 1)
    expect(selectItemCount(state())).toBe(3)
    expect(selectSubtotal(state())).toBe(160 * 2 + 190)
    expect(selectSavings(state())).toBe(30 * 2)
  })

  it('returns zeros for an empty cart', () => {
    expect(selectItemCount(state())).toBe(0)
    expect(selectSubtotal(state())).toBe(0)
  })
})

describe('persistence', () => {
  it('writes only the items to localStorage, under a versioned key', () => {
    state().addItem(boot(), 2)
    const stored = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? '{}')
    expect(stored.version).toBe(1)
    expect(Object.keys(stored.state)).toEqual(['items'])
    expect(stored.state.items[0].quantity).toBe(2)
  })

  it('rehydrates saved items and drops malformed ones', async () => {
    const valid = { ...boot(), lineId: getLineId('p1', 'brown-40'), quantity: 4 }
    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify({ version: 1, state: { items: [valid, { lineId: 'broken' }] } }),
    )
    await useCartStore.persist.rehydrate()
    expect(state().items).toHaveLength(1)
    expect(state().items[0]?.quantity).toBe(4)
  })

  it('clamps a stored quantity that exceeds the line max', async () => {
    const tooMany = { ...boot(), lineId: getLineId('p1', 'brown-40'), quantity: 50 }
    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify({ version: 1, state: { items: [tooMany] } }),
    )
    await useCartStore.persist.rehydrate()
    expect(state().items[0]?.quantity).toBe(10)
  })
})
