import { config } from '../config'
import type { Product } from '../types/product'

export class ApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

function isProduct(value: unknown): value is Product {
  if (typeof value !== 'object' || value === null) return false
  const p = value as Record<string, unknown>
  return (
    typeof p.id === 'string' &&
    typeof p.name === 'string' &&
    typeof p.price === 'number' &&
    Array.isArray(p.variations) &&
    Array.isArray(p.variants)
  )
}

export async function fetchProduct(
  storeSlug: string,
  productSlug: string,
  signal?: AbortSignal,
): Promise<Product> {
  const url = `${config.apiBaseUrl}/products/slug/${encodeURIComponent(storeSlug)}/${encodeURIComponent(productSlug)}?join=reviews`
  const res = await fetch(url, { signal, headers: { Accept: 'application/json' } })

  if (!res.ok) {
    throw new ApiError(
      res.status === 404 ? 'Product not found.' : `Request failed (${res.status}).`,
      res.status,
    )
  }

  const data: unknown = await res.json()
  if (!isProduct(data)) throw new ApiError('Unexpected product response.', res.status)
  return data
}
