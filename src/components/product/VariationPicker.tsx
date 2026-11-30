import { Radio, RadioGroup } from '@headlessui/react'
import type { ReactNode, Ref } from 'react'
import { toLabel } from '../../lib/format'
import type { Variation, VariationProp } from '../../types/product'

interface VariationPickerProps {
  variation: Variation
  value: string | undefined
  isAvailable: (propName: string) => boolean
  onChange: (prop: VariationProp) => void
  error?: string
  trailing?: ReactNode
  ref?: Ref<HTMLDivElement>
}

interface OptionProps {
  prop: VariationProp
  disabled: boolean
}

const optionBase =
  'cursor-pointer focus:outline-none data-focus:outline-2 data-focus:outline-offset-2 data-focus:outline-ink data-disabled:cursor-not-allowed md:w-[75px]'

function SwatchOption({ prop, disabled, isImage }: OptionProps & { isImage: boolean }) {
  return (
    <Radio
      value={prop.name}
      disabled={disabled}
      aria-label={toLabel(prop.name)}
      className={`group relative h-[39.3px] rounded-md border border-transparent bg-white transition-colors data-checked:border-ink lg:h-10 lg:rounded-lg ${optionBase}`}
    >
      <span
        className="absolute inset-0 overflow-hidden rounded-[5px] bg-surface transition-[inset] duration-150 group-data-checked:inset-[5px] group-data-checked:rounded-[4px] group-data-disabled:opacity-35 lg:rounded-[7px] lg:group-data-checked:rounded-md"
        style={!isImage && prop.value ? { backgroundColor: prop.value } : undefined}
      >
        {isImage && prop.value && (
          <img
            src={prop.value}
            alt=""
            loading="lazy"
            decoding="async"
            className="size-full object-contain mix-blend-multiply"
          />
        )}
      </span>
      {disabled && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[linear-gradient(to_top_right,transparent_calc(50%-0.75px),var(--color-gray-label)_50%,transparent_calc(50%+0.75px))]"
        />
      )}
    </Radio>
  )
}

function TextOption({ prop, disabled }: OptionProps) {
  return (
    <Radio
      value={prop.name}
      disabled={disabled}
      className={`flex h-[39.2px] items-center justify-center rounded-md border border-border text-xl leading-6 font-semibold text-gray-strong transition-colors hover:border-gray-label data-checked:border-ink-soft data-checked:bg-surface-strong data-checked:text-ink data-disabled:text-gray-label data-disabled:line-through data-disabled:opacity-50 data-disabled:hover:border-border lg:h-10 lg:rounded-lg ${optionBase}`}
    >
      {prop.name}
    </Radio>
  )
}

export function VariationPicker({
  variation,
  value,
  isAvailable,
  onChange,
  error,
  trailing,
  ref,
}: VariationPickerProps) {
  const labelId = `variation-${variation.id}-label`
  const errorId = `variation-${variation.id}-error`
  const isSwatch = variation.type === 'image' || variation.type === 'color'

  return (
    <div ref={ref} className="flex flex-col gap-[18px]" data-testid={`variation-${variation.name}`}>
      <div className="flex items-center justify-between gap-4">
        <p
          id={labelId}
          className="text-lg leading-[21.6px] font-medium text-gray-label lg:text-xl lg:leading-6"
        >
          {toLabel(variation.name)}:{' '}
          {value && <span className="font-semibold text-ink-title">{toLabel(value)}</span>}
        </p>
        {trailing}
      </div>

      {/* null (not undefined) keeps the group controlled while nothing is selected. */}
      <RadioGroup<'div', string | null>
        value={value ?? null}
        onChange={(name) => {
          const prop = variation.props.find((p) => p.name === name)
          if (prop) onChange(prop)
        }}
        aria-labelledby={labelId}
        aria-describedby={error ? errorId : undefined}
        aria-invalid={error ? true : undefined}
        className="grid grid-cols-4 gap-x-[13.5px] gap-y-[22.5px] md:flex md:flex-wrap md:gap-3.5"
      >
        {variation.props.map((prop) =>
          isSwatch ? (
            <SwatchOption
              key={prop.id}
              prop={prop}
              disabled={!isAvailable(prop.name)}
              isImage={variation.type === 'image'}
            />
          ) : (
            <TextOption key={prop.id} prop={prop} disabled={!isAvailable(prop.name)} />
          ),
        )}
      </RadioGroup>

      {error && (
        <p id={errorId} role="alert" className="-mt-2 text-sm leading-5 font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
