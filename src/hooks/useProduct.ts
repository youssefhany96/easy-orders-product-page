import { queryOptions, useQuery } from '@tanstack/react-query'
import { ApiError, fetchProduct } from '../api/products'

export const productQuery = (storeSlug: string, productSlug: string) =>
  queryOptions({
    queryKey: ['product', storeSlug, productSlug],
    queryFn: ({ signal }) => fetchProduct(storeSlug, productSlug, signal),
    staleTime: 5 * 60_000,
    // A 404 will not fix itself; network blips and 5xx might.
    retry: (failureCount, error) =>
      !(error instanceof ApiError && error.status >= 400 && error.status < 500) && failureCount < 2,
  })

export function useProduct(storeSlug: string, productSlug: string) {
  return useQuery(productQuery(storeSlug, productSlug))
}
