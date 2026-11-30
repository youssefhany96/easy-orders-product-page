import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { QuantityStepper } from './QuantityStepper'

function Harness({ initial = 1, max = 3 }: { initial?: number; max?: number }) {
  const [value, setValue] = useState(initial)
  return <QuantityStepper value={value} max={max} onChange={setValue} label="Quantity" />
}

describe('QuantityStepper', () => {
  it('disables decrease at the minimum and increase at the maximum', async () => {
    render(<Harness initial={1} max={2} />)
    const decrease = screen.getByRole('button', { name: 'Decrease quantity' })
    const increase = screen.getByRole('button', { name: 'Increase quantity' })

    expect(decrease).toBeDisabled()
    await userEvent.click(increase)
    expect(screen.getByRole('spinbutton')).toHaveValue(2)
    expect(increase).toBeDisabled()
    expect(decrease).toBeEnabled()
  })

  it('clamps a typed value when the field loses focus', async () => {
    render(<Harness max={3} />)
    const input = screen.getByRole('spinbutton')
    await userEvent.clear(input)
    await userEvent.type(input, '25')
    await userEvent.tab()
    expect(input).toHaveValue(3)
  })

  it('ignores an empty or invalid entry', async () => {
    render(<Harness initial={2} />)
    const input = screen.getByRole('spinbutton')
    await userEvent.clear(input)
    await userEvent.tab()
    expect(input).toHaveValue(2)
  })
})
