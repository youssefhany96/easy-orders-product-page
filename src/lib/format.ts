import { config } from '../config'

// The design shows "£28.00"; Intl only has "E£" or "EGP" for EGP, so the sign is swapped.
const symbolOverrides: Partial<Record<string, string>> = { EGP: '£' }

const storeFormat = new Intl.NumberFormat('en', {
  style: 'currency',
  currency: config.currency,
  // No space between sign and amount, so the swap gives "£160.00", not "£ 160.00".
  currencyDisplay: 'narrowSymbol',
  minimumFractionDigits: 2,
})

const amountFormat = new Intl.NumberFormat('en', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function formatPrice(amount: number, customCurrency = ''): string {
  const label = customCurrency.trim()
  if (label) return `${label} ${amountFormat.format(amount)}`

  const symbol = symbolOverrides[config.currency]
  if (!symbol) return storeFormat.format(amount)
  return storeFormat
    .formatToParts(amount)
    .map((part) => (part.type === 'currency' ? symbol : part.value))
    .join('')
}

export function toLabel(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
}
