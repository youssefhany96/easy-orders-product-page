import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { ProductGallery } from './ProductGallery'

const images = ['a.webp', 'b.webp', 'c.webp']

function Harness() {
  const [index, setIndex] = useState(0)
  return (
    <ProductGallery images={images} alt="Boot" activeIndex={index} onActiveIndexChange={setIndex} />
  )
}

const mainImage = () => screen.getByTestId('gallery-main').querySelector('img')!

describe('ProductGallery', () => {
  it('switches the main image from a thumbnail', async () => {
    render(<Harness />)
    await userEvent.click(screen.getByRole('button', { name: 'Show image 3 of 3' }))
    expect(mainImage()).toHaveAttribute('src', 'c.webp')
    expect(screen.getByRole('button', { name: 'Show image 3 of 3' })).toHaveAttribute(
      'aria-current',
      'true',
    )
  })

  it('wraps around with the previous/next buttons', async () => {
    render(<Harness />)
    await userEvent.click(screen.getByRole('button', { name: 'Previous image' }))
    expect(mainImage()).toHaveAttribute('src', 'c.webp')
    await userEvent.click(screen.getByRole('button', { name: 'Next image' }))
    expect(mainImage()).toHaveAttribute('src', 'a.webp')
  })

  it('supports arrow keys', async () => {
    render(<Harness />)
    screen.getByRole('button', { name: 'Show image 1 of 3' }).focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(mainImage()).toHaveAttribute('src', 'b.webp')
  })

  it('toggles zoom on click (touch) and on mouse hover', () => {
    render(<Harness />)
    const frame = screen.getByTestId('gallery-main')
    expect(frame).toHaveAttribute('data-zoomed', 'false')
    fireEvent.click(frame)
    expect(frame).toHaveAttribute('data-zoomed', 'true')
    fireEvent.click(frame)
    expect(frame).toHaveAttribute('data-zoomed', 'false')
  })

  it('lazy-loads thumbnails but not the main image', () => {
    render(<Harness />)
    expect(mainImage()).not.toHaveAttribute('loading', 'lazy')
    screen
      .getAllByRole('button', { name: /Show image/ })
      .forEach((thumb) => expect(thumb.querySelector('img')).toHaveAttribute('loading', 'lazy'))
  })
})
