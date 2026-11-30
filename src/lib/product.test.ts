import { describe, expect, it } from 'vitest'
import { apiProduct } from '../test/factories'
import { formatPrice, toLabel } from './format'
import { getGalleryImages, getSelectionImage, getUniqueCategories } from './product'
import { sanitizeDescription } from './sanitize'

describe('getGalleryImages', () => {
  it('combines thumb, images and color images without duplicates', () => {
    const images = getGalleryImages(apiProduct)
    expect(images).toHaveLength(5)
    expect(images[0]).toBe(apiProduct.thumb)
    expect(new Set(images).size).toBe(images.length)
  })

  it('drops a thumb that is repeated in images', () => {
    const product = { ...apiProduct, images: [apiProduct.thumb, ...apiProduct.images] }
    expect(getGalleryImages(product)).toHaveLength(5)
  })
})

describe('getSelectionImage', () => {
  it('returns the image of the selected color', () => {
    const black = apiProduct.variations[0]!.props.find((p) => p.name === 'black')!
    expect(getSelectionImage(apiProduct, { color: 'black' })).toBe(black.value)
  })
})

describe('getUniqueCategories', () => {
  it('removes the duplicated "Mules" category', () => {
    expect(apiProduct.categories).toHaveLength(4)
    expect(getUniqueCategories(apiProduct).map((c) => c.name)).toEqual([
      'Mules',
      'women heels',
      'Moc Toe Boots',
    ])
  })
})

describe('sanitizeDescription', () => {
  it('strips scripts, event handlers and inline styles', () => {
    const html = sanitizeDescription(
      '<p style="color:red" onclick="x()">Hi<script>alert(1)</script></p>',
    )
    expect(html).toBe('<p>Hi</p>')
  })

  it("removes the editor's empty spacer paragraphs", () => {
    expect(sanitizeDescription('<p>A</p><p><br></p><p> </p><p>B</p>')).toBe('<p>A</p><p>B</p>')
  })

  it('opens links in a new tab safely', () => {
    expect(sanitizeDescription('<a href="https://example.com">x</a>')).toBe(
      '<a href="https://example.com" target="_blank" rel="noopener noreferrer">x</a>',
    )
  })
})

describe('format', () => {
  it('formats prices in the store currency', () => {
    expect(formatPrice(160)).toBe('£160.00')
  })

  it('capitalizes option names', () => {
    expect(toLabel('biege')).toBe('Biege')
  })
})
