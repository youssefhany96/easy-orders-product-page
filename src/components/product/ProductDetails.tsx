import { useMemo, useRef, useState } from 'react'
import { toLabel } from '../../lib/format'
import {
  getGalleryImages,
  getImageOption,
  getSelectionImage,
  getUniqueCategories,
} from '../../lib/product'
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
} from '../../lib/variants'
import type { CartItemInput } from '../../store/cart'
import type { Product, Variation, VariationProp } from '../../types/product'
import { AddToCart } from './AddToCart'
import { ProductActions } from './ProductActions'
import { ProductDescription } from './ProductDescription'
import { ProductGallery } from './ProductGallery'
import { ProductSummary } from './ProductSummary'
import { SizeChartButton } from './SizeChartButton'
import { VariationPicker } from './VariationPicker'

export function ProductDetails({ product, rating }: { product: Product; rating: number | null }) {
  const images = useMemo(() => getGalleryImages(product), [product])
  const categories = useMemo(() => getUniqueCategories(product), [product])

  const [selection, setSelection] = useState(() => getInitialSelection(product))
  // Open on the preselected colour's photo, so the main image matches "Color: Brown".
  const [activeImage, setActiveImage] = useState(() => {
    const image = getSelectionImage(product, selection)
    return image ? Math.max(0, images.indexOf(image)) : 0
  })
  const [showErrors, setShowErrors] = useState(false)
  const pickerRefs = useRef(new Map<string, HTMLDivElement>())

  const variant = findVariant(product, selection)
  const pricing = getPricing(product, variant)
  const currency = product.custom_currency ?? ''
  const stock = getStockStatus(product, variant)
  const missing = getMissingVariations(product, selection)
  const hasVariations = product.variations.length > 0
  const maxQuantity = getMaxQuantity(product, variant)
  const canPurchase =
    missing.length > 0 ||
    (hasVariations
      ? variant !== undefined && canOrder(product, variant.quantity)
      : canOrder(product, product.quantity))

  const cartItem: CartItemInput | null =
    missing.length === 0 && (!hasVariations || variant)
      ? {
          productId: product.id,
          variantId: variant?.id ?? null,
          name: product.name,
          image: getSelectionImage(product, selection) ?? images[0] ?? product.thumb,
          options: product.variations.map((v) => ({
            name: toLabel(v.name),
            value: toLabel(selection[v.name] ?? ''),
          })),
          unitPrice: pricing.price,
          compareAtPrice: pricing.compareAt,
          currency,
          maxQuantity,
        }
      : null

  const handleSelect = (variation: Variation, prop: VariationProp) => {
    setSelection((current) => selectOption(product, current, variation.name, prop.name))
    if (variation.type === 'image' && prop.value) {
      const index = images.indexOf(prop.value)
      if (index !== -1) setActiveImage(index)
    }
  }

  // A colour's photo selects that colour, so the main image and "Color:" never disagree.
  const showImage = (index: number) => {
    setActiveImage(index)
    const option = getImageOption(product, images[index])
    if (!option) return
    const { variation, prop } = option
    setSelection((current) =>
      isOptionAvailable(product, current, variation.name, prop.name)
        ? selectOption(product, current, variation.name, prop.name)
        : current,
    )
  }

  const validate = () => {
    if (missing.length === 0) return true
    setShowErrors(true)
    const first = missing[0] && pickerRefs.current.get(missing[0].name)
    first?.querySelector<HTMLElement>('[role="radio"]:not([aria-disabled="true"])')?.focus()
    return false
  }

  return (
    <div className="grid grid-cols-1 gap-y-14 md:grid-cols-2 md:items-start md:gap-x-10 lg:gap-x-16 xl:grid-cols-[545px_520px] xl:justify-between">
      <div className="md:sticky md:top-6">
        <ProductGallery
          images={images}
          alt={product.name}
          activeIndex={activeImage}
          onActiveIndexChange={showImage}
          actions={<ProductActions productId={product.id} productName={product.name} />}
        />
      </div>

      <div className="flex flex-col gap-[38px] xl:pt-[9px]">
        <div className="flex flex-col gap-6 lg:gap-7">
          <div className="flex flex-col gap-7">
            <ProductSummary
              name={product.name}
              categories={categories}
              pricing={pricing}
              currency={currency}
              stock={stock}
              rating={rating}
            />
            <div className="dashed-divider" />
          </div>

          <div className="flex flex-col gap-8 lg:gap-10">
            <ProductDescription html={product.description} />

            {product.variations.map((variation) => (
              <VariationPicker
                key={variation.id}
                ref={(el) => {
                  if (el) pickerRefs.current.set(variation.name, el)
                  else pickerRefs.current.delete(variation.name)
                }}
                variation={variation}
                value={selection[variation.name]}
                isAvailable={(propName) =>
                  isOptionAvailable(product, selection, variation.name, propName)
                }
                onChange={(prop) => handleSelect(variation, prop)}
                error={
                  showErrors && selection[variation.name] === undefined
                    ? `Please select a ${variation.name}.`
                    : undefined
                }
                trailing={
                  variation.name.toLowerCase() === 'size' ? (
                    <SizeChartButton variation={variation} />
                  ) : undefined
                }
              />
            ))}

            <AddToCart
              key={variant?.id ?? 'none'}
              item={cartItem}
              validate={validate}
              maxQuantity={maxQuantity}
              canPurchase={canPurchase}
            />
          </div>
        </div>

        <a
          href="#product-description"
          className="hidden text-base leading-[19.2px] font-medium text-gray-muted underline underline-offset-2 hover:text-ink lg:block"
        >
          Delivery T&amp;C
        </a>
      </div>
    </div>
  )
}
