import type { ProductCardData } from '../../data/demo'
import { formatPrice } from '../../lib/format'
import { RatingStarIcon } from '../icons'
import { FramedPhoto } from '../ui/FramedPhoto'

function ProductCard({ product }: { product: ProductCardData }) {
  return (
    <li className="xl:[&:nth-child(6)]:hidden">
      <a href={`#product-${product.id}`} className="group flex flex-col gap-[11.7px] lg:gap-4">
        <div className="relative aspect-[212/284] overflow-hidden rounded-md bg-surface lg:rounded-lg">
          <FramedPhoto
            src={product.image}
            className="transition-transform duration-300 group-hover:scale-105"
          >
            <img
              src={product.image}
              alt={product.name}
              width={1800}
              height={1800}
              loading="lazy"
              decoding="async"
              className="relative size-full object-contain"
            />
          </FramedPhoto>
        </div>
        <div className="flex flex-col gap-[5.8px] lg:gap-2">
          <div className="flex flex-col gap-1 lg:gap-1.5">
            <p className="text-sm leading-[19.6px] font-semibold tracking-[-0.01em] text-ink-title lg:text-lg lg:leading-[25.2px]">
              {product.brand}
            </p>
            <p className="text-base leading-[22.4px] font-semibold tracking-[-0.01em] text-ink lg:text-xl lg:leading-7">
              {formatPrice(product.price)}
            </p>
            <p className="text-[13px] leading-[15.6px] text-gray-muted lg:text-base lg:leading-[19.2px]">
              {product.name}
            </p>
          </div>
          <p className="flex items-center gap-[5.8px] text-xs leading-[19.2px] lg:gap-2 lg:text-base lg:leading-[25.6px]">
            <RatingStarIcon className="size-3 text-star lg:size-6" />
            <span className="text-[#0b0f0e]">
              <span className="sr-only">Rated </span>
              {product.rating.toFixed(1)}
            </span>
            <span aria-hidden className="size-[3px] rounded-full bg-dot lg:size-1" />
            <span className="text-gray-body">{product.sold.toLocaleString('en-US')} Sold</span>
          </p>
        </div>
      </a>
    </li>
  )
}

export function ProductRail({ title, products }: { title: string; products: ProductCardData[] }) {
  const headingId = `rail-${title.toLowerCase().replace(/\s+/g, '-')}`
  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-10 lg:gap-6">
      <div className="flex items-end justify-between gap-4">
        <h2
          id={headingId}
          className="text-2xl leading-[28.8px] font-semibold text-ink-title lg:text-[28px] lg:leading-[33.6px] lg:text-ink"
        >
          {title}
        </h2>
        <a
          href="#view-all"
          className="text-base leading-[19.2px] font-medium text-gray-strong underline underline-offset-2 hover:text-ink"
        >
          View All
        </a>
      </div>
      <ul className="grid grid-cols-2 gap-x-[21px] gap-y-9 md:grid-cols-3 xl:grid-cols-5 xl:gap-x-[35px]">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </ul>
    </section>
  )
}
