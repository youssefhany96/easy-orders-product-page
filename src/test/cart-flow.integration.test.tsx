import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App'
import { getGalleryImages } from '../lib/product'
import { CART_STORAGE_KEY, useCartStore } from '../store/cart'
import { useCartDrawer, useToastStore } from '../store/ui'
import { apiProduct } from './factories'

function mockFetch(response: { status: number; body?: unknown }) {
  const fetchMock = vi.fn(
    async () =>
      new Response(JSON.stringify(response.body ?? {}), {
        status: response.status,
        headers: { 'Content-Type': 'application/json' },
      }),
  )
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function renderApp() {
  const client = new QueryClient()
  return render(
    <QueryClientProvider client={client}>
      <App />
    </QueryClientProvider>,
  )
}

const cartButton = () => screen.getByTestId('cart-button')

beforeEach(() => {
  useCartStore.setState({ items: [] })
  useCartDrawer.setState({ isOpen: false })
  useToastStore.setState({ toast: null })
})

describe('product page + cart', () => {
  it('requests the product with reviews joined', async () => {
    const fetchMock = mockFetch({ status: 200, body: apiProduct })
    renderApp()
    await screen.findByRole('heading', { level: 1, name: apiProduct.name })
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.easy-orders.net/api/v1/products/slug/clear-theme/Sneakers12?join=reviews',
      expect.anything(),
    )
  })

  it('renders the API data with the sale price', async () => {
    mockFetch({ status: 200, body: apiProduct })
    renderApp()
    await screen.findByRole('heading', { level: 1 })
    expect(screen.getByTestId('price')).toHaveTextContent('£190.00')
    expect(screen.getByTestId('price')).toHaveTextContent('£160.00')
    expect(screen.getByTestId('stock-status')).toHaveTextContent('In stock')
    expect(screen.getByRole('list', { name: 'Categories' })).toHaveTextContent(
      'Mules,women heels,Moc Toe Boots',
    )
  })

  it('asks for a size before adding to the cart', async () => {
    mockFetch({ status: 200, body: apiProduct })
    renderApp()
    await userEvent.click(await screen.findByRole('button', { name: 'Add To Cart' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Please select a size.')
    expect(screen.getByRole('radio', { name: '38' })).toHaveFocus()
    expect(cartButton()).toHaveAccessibleName('Open cart, 0 items')
  })

  it('adds, edits and removes items, and keeps totals in sync', async () => {
    mockFetch({ status: 200, body: apiProduct })
    renderApp()
    const user = userEvent.setup()

    await user.click(await screen.findByRole('radio', { name: '40' }))
    await user.click(screen.getByRole('button', { name: 'Increase quantity' }))
    await user.click(screen.getByRole('button', { name: 'Add To Cart' }))

    expect(screen.getByTestId('toast')).toHaveTextContent(`Added 2 × ${apiProduct.name}`)
    expect(cartButton()).toHaveAccessibleName('Open cart, 2 items')

    // A second color is a separate line.
    await user.click(screen.getByRole('radio', { name: 'Black' }))
    await user.click(screen.getByRole('button', { name: 'Add To Cart' }))
    expect(cartButton()).toHaveAccessibleName('Open cart, 3 items')

    await user.click(cartButton())
    const drawer = await screen.findByTestId('cart-drawer')
    const lines = within(drawer).getAllByTestId('cart-line')
    expect(lines).toHaveLength(2)
    expect(lines[0]).toHaveTextContent('Color: Brown · Size: 40')
    expect(within(drawer).getByTestId('cart-subtotal')).toHaveTextContent('£480.00')
    expect(within(drawer).getByTestId('cart-savings')).toHaveTextContent('£90.00')

    await user.click(within(lines[0]!).getByRole('button', { name: 'Increase quantity' }))
    expect(within(drawer).getByTestId('cart-subtotal')).toHaveTextContent('£640.00')
    expect(cartButton()).toHaveAccessibleName('Open cart, 4 items')

    await user.click(within(lines[1]!).getByRole('button', { name: /Remove/ }))
    await user.click(within(drawer).getByRole('button', { name: /Remove/ }))
    expect(within(drawer).getByText('Your cart is empty')).toBeInTheDocument()
  })

  it('persists the cart to localStorage', async () => {
    mockFetch({ status: 200, body: apiProduct })
    renderApp()
    await userEvent.click(await screen.findByRole('radio', { name: '42' }))
    await userEvent.click(screen.getByRole('button', { name: 'Add To Cart' }))

    const stored = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? '{}')
    expect(stored.state.items).toHaveLength(1)
    expect(stored.state.items[0]).toMatchObject({ unitPrice: 160, quantity: 1 })
  })

  it('switches the main image when a color is chosen', async () => {
    mockFetch({ status: 200, body: apiProduct })
    renderApp()
    await userEvent.click(await screen.findByRole('radio', { name: 'Biege' }))
    const biege = apiProduct.variations[0]!.props.find((p) => p.name === 'biege')!.value
    expect(screen.getByTestId('gallery-main').querySelector('img')).toHaveAttribute('src', biege)
  })

  it('selects a color when its photo is shown, and keeps it for general photos', async () => {
    mockFetch({ status: 200, body: apiProduct })
    renderApp()
    const user = userEvent.setup()
    const images = getGalleryImages(apiProduct)
    const thumbnail = (src: string) =>
      screen.findByRole('button', {
        name: `Show image ${images.indexOf(src) + 1} of ${images.length}`,
      })
    const biege = apiProduct.variations[0]!.props.find((p) => p.name === 'biege')!.value!

    await user.click(await thumbnail(biege))
    expect(screen.getByRole('radio', { name: 'Biege' })).toBeChecked()

    await user.click(await thumbnail(apiProduct.images[0]!))
    expect(screen.getByRole('radio', { name: 'Biege' })).toBeChecked()
  })

  it('shows a not-found state for a 404', async () => {
    mockFetch({ status: 404 })
    renderApp()
    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent('This product is no longer available.'),
    )
  })
})
