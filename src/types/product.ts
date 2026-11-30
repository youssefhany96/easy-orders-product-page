export type VariationType = 'image' | 'color' | 'button' | (string & {})

export interface VariationProp {
  id: string
  name: string
  variation_id: string
  /** Image URL for `image` variations, hex for `color`, absent for `button`. */
  value?: string
}

export interface Variation {
  id: string
  name: string
  product_id: string
  type: VariationType
  props: VariationProp[]
}

export interface VariantProp {
  id: string
  variation: string
  variation_prop: string
  product_variant_id: string
}

export interface Variant {
  id: string
  product_id: string
  price: number
  sale_price: number
  quantity: number
  variation_props: VariantProp[]
}

export interface Category {
  id: string
  name: string
  slug: string
  thumb?: string
}

export interface Review {
  id: string
  name?: string
  rating: number
  comment?: string
  created_at: string
}

export interface Product {
  id: string
  name: string
  slug: string
  description: string
  price: number
  sale_price: number
  thumb: string
  images: string[]
  quantity: number
  track_stock: boolean
  disable_orders_for_no_stock: boolean
  variations: Variation[]
  variants: Variant[]
  categories: Category[]
  /** Shown as given when filled (a code or a label); empty means the store currency. */
  custom_currency?: string
  /** Requested with `?join=reviews`, but the current response omits it. */
  reviews?: Review[]
}

export type Selection = Record<string, string>
