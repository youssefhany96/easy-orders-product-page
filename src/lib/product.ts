import type { Category, Product, Selection, Variation, VariationProp } from '../types/product'

export function getGalleryImages(product: Product): string[] {
  const swatchImages = product.variations
    .filter((v) => v.type === 'image')
    .flatMap((v) => v.props.map((p) => p.value))

  return [...new Set([product.thumb, ...product.images, ...swatchImages])].filter(
    (url): url is string => typeof url === 'string' && url.length > 0,
  )
}

export function getSelectionImage(product: Product, selection: Selection): string | undefined {
  for (const variation of product.variations) {
    if (variation.type !== 'image') continue
    const prop = variation.props.find((p) => p.name === selection[variation.name])
    if (prop?.value) return prop.value
  }
  return undefined
}

export function getImageOption(
  product: Product,
  image: string | undefined,
): { variation: Variation; prop: VariationProp } | undefined {
  if (!image) return undefined
  for (const variation of product.variations) {
    if (variation.type !== 'image') continue
    const prop = variation.props.find((p) => p.value === image)
    if (prop) return { variation, prop }
  }
  return undefined
}

/** The API lists "Mules" twice under different ids; shoppers should see it once. */
export function getUniqueCategories(product: Product): Category[] {
  const seen = new Set<string>()
  return product.categories.filter((c) => {
    const key = c.name.trim().toLowerCase()
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}
