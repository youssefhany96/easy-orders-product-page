import { expect, test, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'

const product = JSON.parse(
  readFileSync(new URL('../src/test/fixtures/product.json', import.meta.url), 'utf8'),
) as { name: string }

const API = '**/api/v1/products/slug/clear-theme/Sneakers12*'

async function mockApi(page: Page) {
  await page.route(API, (route) => route.fulfill({ json: product }))
}

test.describe('product page', () => {
  test.beforeEach(async ({ page }) => {
    await mockApi(page)
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(product.name)
  })

  test('validates the size, adds to cart and survives a reload', async ({ page }) => {
    await page.getByRole('button', { name: 'Add To Cart' }).click()
    await expect(page.getByRole('alert')).toHaveText('Please select a size.')

    await page.getByRole('radio', { name: '40' }).click()
    await page.getByRole('button', { name: 'Increase quantity' }).click()
    await page.getByRole('button', { name: 'Add To Cart' }).click()

    await expect(page.getByTestId('toast')).toContainText('Added 2')
    await expect(page.getByTestId('cart-button')).toHaveAccessibleName('Open cart, 2 items')

    await page.reload()
    await expect(page.getByTestId('cart-button')).toHaveAccessibleName('Open cart, 2 items')

    await page.getByTestId('cart-button').click()
    const drawer = page.getByTestId('cart-drawer')
    await expect(drawer).toBeVisible()
    await expect(drawer.getByTestId('cart-line')).toHaveCount(1)
    await expect(drawer.getByTestId('cart-subtotal')).toHaveText('£320.00')

    await drawer.getByRole('button', { name: 'Decrease quantity' }).click()
    await expect(drawer.getByTestId('cart-subtotal')).toHaveText('£160.00')

    await drawer.getByRole('button', { name: /Remove/ }).click()
    await expect(drawer.getByText('Your cart is empty')).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(drawer).toBeHidden()
    await expect(page.getByTestId('cart-button')).toHaveAccessibleName('Open cart, 0 items')
  })

  test('Checkout Now adds the item and opens the cart', async ({ page }) => {
    await page.getByRole('radio', { name: 'Black' }).click()
    await page.getByRole('radio', { name: '42' }).click()
    await page.getByRole('button', { name: 'Checkout Now' }).click()

    const drawer = page.getByTestId('cart-drawer')
    await expect(drawer).toBeVisible()
    await expect(drawer.getByTestId('cart-line')).toContainText('Color: Black · Size: 42')
  })

  test('color selection drives the gallery', async ({ page }) => {
    const main = page.getByTestId('gallery-main').locator('img')
    const before = await main.getAttribute('src')
    await page.getByRole('radio', { name: 'Biege' }).click()
    await expect(main).not.toHaveAttribute('src', before ?? '')
    await expect(page.getByRole('button', { name: /Show image 5 of 5/ })).toHaveAttribute(
      'aria-current',
      'true',
    )
  })

  test('is keyboard operable', async ({ page, isMobile }) => {
    test.skip(isMobile, 'keyboard flow is a desktop concern')
    await page.getByRole('radio', { name: 'Brown' }).focus()
    await page.keyboard.press('ArrowRight')
    await expect(page.getByRole('radio', { name: 'Black' })).toBeChecked()

    await page.getByRole('radio', { name: '38' }).focus()
    await page.keyboard.press('Space')
    await expect(page.getByRole('radio', { name: '38' })).toBeChecked()
  })
})

test('shows an error with retry when the API fails', async ({ page }) => {
  let calls = 0
  await page.route(API, (route) => {
    calls += 1
    // Fail the first load (including TanStack Query's automatic retries), then succeed.
    return calls <= 3 ? route.fulfill({ status: 500, json: {} }) : route.fulfill({ json: product })
  })
  await page.goto('/')
  await expect(page.getByRole('alert')).toContainText('We could not load this product.', {
    timeout: 15_000,
  })

  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(product.name)
})
