import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { apiProduct } from '../../test/factories'
import { VariationPicker } from './VariationPicker'

const size = apiProduct.variations.find((v) => v.name === 'size')!
const color = apiProduct.variations.find((v) => v.name === 'color')!

describe('VariationPicker', () => {
  it('shows the selected value in the label and marks it checked', () => {
    render(
      <VariationPicker variation={size} value="40" isAvailable={() => true} onChange={() => {}} />,
    )
    expect(screen.getByText('Size:')).toHaveTextContent('Size: 40')
    expect(screen.getByRole('radio', { name: '40' })).toHaveAttribute('aria-checked', 'true')
  })

  it('calls onChange with the chosen prop', async () => {
    const onChange = vi.fn()
    render(
      <VariationPicker
        variation={size}
        value={undefined}
        isAvailable={() => true}
        onChange={onChange}
      />,
    )
    await userEvent.click(screen.getByRole('radio', { name: '42' }))
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ name: '42' }))
  })

  it('disables unavailable options and ignores clicks on them', async () => {
    const onChange = vi.fn()
    render(
      <VariationPicker
        variation={size}
        value={undefined}
        isAvailable={(name) => name !== '38'}
        onChange={onChange}
      />,
    )
    const unavailable = screen.getByRole('radio', { name: '38' })
    expect(unavailable).toHaveAttribute('aria-disabled', 'true')
    await userEvent.click(unavailable)
    expect(onChange).not.toHaveBeenCalled()
  })

  it('moves between options with the arrow keys', async () => {
    const onChange = vi.fn()
    render(
      <VariationPicker variation={size} value="38" isAvailable={() => true} onChange={onChange} />,
    )
    screen.getByRole('radio', { name: '38' }).focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ name: '40' }))
  })

  it('renders image swatches with accessible names', () => {
    render(
      <VariationPicker
        variation={color}
        value="brown"
        isAvailable={() => true}
        onChange={() => {}}
      />,
    )
    expect(screen.getAllByRole('radio').map((r) => r.getAttribute('aria-label'))).toEqual([
      'Brown',
      'Black',
      'Biege',
    ])
  })

  it('announces a validation error', () => {
    render(
      <VariationPicker
        variation={size}
        value={undefined}
        isAvailable={() => true}
        onChange={() => {}}
        error="Please select a size."
      />,
    )
    expect(screen.getByRole('alert')).toHaveTextContent('Please select a size.')
    expect(screen.getByRole('radiogroup')).toHaveAttribute('aria-invalid', 'true')
  })
})
