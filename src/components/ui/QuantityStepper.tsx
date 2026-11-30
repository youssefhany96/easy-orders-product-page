import { useState } from 'react'
import { MinusIcon, PlusIcon } from '../icons'

interface QuantityStepperProps {
  value: number
  min?: number
  max: number
  onChange: (value: number) => void
  label: string
  size?: 'md' | 'sm'
  disabled?: boolean
}

const sizes = {
  md: { box: 'h-10 rounded-md lg:rounded-lg', button: 'w-10', input: 'w-12 text-lg lg:text-xl' },
  sm: { box: 'h-9 rounded-md', button: 'w-9', input: 'w-9 text-base' },
}

export function QuantityStepper({
  value,
  min = 1,
  max,
  onChange,
  label,
  size = 'md',
  disabled = false,
}: QuantityStepperProps) {
  // Free typing is allowed; the value is clamped when the field loses focus.
  const [draft, setDraft] = useState<string | null>(null)
  const s = sizes[size]

  const commit = (raw: string) => {
    const parsed = Number.parseInt(raw, 10)
    if (!Number.isNaN(parsed)) onChange(Math.min(Math.max(parsed, min), max))
    setDraft(null)
  }

  const buttonClass = `flex ${s.button} items-center justify-center text-gray-strong transition-colors hover:bg-surface hover:text-ink disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink`

  return (
    <div
      role="group"
      aria-label={label}
      className={`inline-flex items-stretch overflow-hidden border border-border bg-white ${s.box}`}
    >
      <button
        type="button"
        className={buttonClass}
        onClick={() => onChange(value - 1)}
        disabled={disabled || value <= min}
        aria-label="Decrease quantity"
      >
        <MinusIcon className="size-4" />
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={draft ?? value}
        disabled={disabled}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={(e) => commit(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commit(e.currentTarget.value)
        }}
        aria-label="Quantity"
        className={`${s.input} [appearance:textfield] border-x border-border text-center leading-6 font-semibold text-ink focus:outline-none focus-visible:bg-surface disabled:opacity-35 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`}
      />
      <button
        type="button"
        className={buttonClass}
        onClick={() => onChange(value + 1)}
        disabled={disabled || value >= max}
        aria-label="Increase quantity"
      >
        <PlusIcon className="size-4" />
      </button>
    </div>
  )
}
