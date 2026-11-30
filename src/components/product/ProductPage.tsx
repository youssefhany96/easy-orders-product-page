import { useEffect, useMemo } from 'react'
import { ApiError } from '../../api/products'
import { useProduct } from '../../hooks/useProduct'
import { relatedProducts, popularProducts } from '../../data/demo'
import { getUniqueCategories } from '../../lib/product'
import { getDisplayReviews, summarizeReviews } from '../../lib/reviews'
import { Breadcrumbs, type Crumb } from '../layout/Breadcrumbs'
import { Container } from '../layout/Container'
import { ReviewsSection } from '../reviews/ReviewsSection'
import { ProductRail } from '../sections/ProductRail'
import { ProductDetails } from './ProductDetails'
import { ProductSkeleton } from './ProductSkeleton'

interface ProductPageProps {
  storeSlug: string
  productSlug: string
}

export function ProductPage({ storeSlug, productSlug }: ProductPageProps) {
  const {
    data: product,
    error,
    isPending,
    isError,
    refetch,
    isRefetching,
  } = useProduct(storeSlug, productSlug)

  useEffect(() => {
    if (product) document.title = `${product.name} | John Lewis & Partners`
  }, [product])

  const reviews = useMemo(() => (product ? getDisplayReviews(product) : null), [product])
  const rating = reviews?.reviews.length ? summarizeReviews(reviews.reviews).average : null

  const category = product ? getUniqueCategories(product)[0] : undefined
  const crumbs: Crumb[] = [
    { label: 'Homepage', href: '/' },
    ...(category ? [{ label: category.name, href: `#category-${category.slug}` }] : []),
    { label: product?.name ?? 'Product' },
  ]

  return (
    <Container className="pt-6 md:pt-[31px]">
      <div className="mb-6 min-h-[21px] md:mb-[31px] md:min-h-7">
        {product && <Breadcrumbs items={crumbs} />}
      </div>

      {isPending ? (
        <ProductSkeleton />
      ) : isError ? (
        <div
          role="alert"
          className="flex flex-col items-start gap-4 rounded-lg border border-border p-6 md:p-10"
        >
          <h1 className="text-2xl leading-8 font-semibold text-ink-title">
            {error instanceof ApiError && error.status === 404
              ? 'This product is no longer available.'
              : 'We could not load this product.'}
          </h1>
          <p className="text-base leading-6 text-gray-body">
            {error instanceof ApiError && error.status === 404
              ? 'It may have been removed or renamed.'
              : 'Check your connection and try again.'}
          </p>
          {!(error instanceof ApiError && error.status === 404) && (
            <button
              type="button"
              onClick={() => void refetch()}
              disabled={isRefetching}
              className="h-12 rounded-lg bg-ink px-8 text-base font-semibold text-white disabled:opacity-60"
            >
              {isRefetching ? 'Retrying…' : 'Try again'}
            </button>
          )}
        </div>
      ) : (
        <>
          <ProductDetails product={product} rating={rating} />
          <div className="mt-14 flex flex-col gap-14 lg:mt-20 lg:gap-20">
            <div className="dashed-divider" />
            <ProductRail title="Related Product" products={relatedProducts} />
            <div className="dashed-divider" />
            {reviews && <ReviewsSection reviews={reviews.reviews} isDemo={reviews.isDemo} />}
            <div className="dashed-divider" />
            <ProductRail title="Popular this week" products={popularProducts} />
          </div>
        </>
      )}
    </Container>
  )
}
