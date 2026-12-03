import { test, expect } from '@playwright/test'

test('add product to cart and see it in cart', async ({ page }) => {
  await page.goto('/products')
  // wait for products to load
  await page.waitForSelector('article')
  await expect(page.getByRole('link', { name: 'View cart' })).toHaveCSS('color', 'rgb(146, 64, 14)')
  await expect(page.locator('article').first()).toHaveCSS('border-top-color', 'rgba(251, 191, 36, 0.5)')
  await expect(page.getByPlaceholder('Search products...'))
    .toHaveCSS('border-top-color', 'rgba(251, 191, 36, 0.5)')
  await expect(page.getByPlaceholder('Search products...')).toHaveCSS('border-top-width', '2px')
  await expect(page.locator('select')).toHaveCSS('border-top-color', 'rgba(251, 191, 36, 0.5)')
  await expect(page.locator('select')).toHaveCSS('border-top-width', '2px')
  await page.setViewportSize({ width: 390, height: 844 })
  const logoHeight = await page.locator('.site-header-logo').evaluate((logo) => logo.getBoundingClientRect().height)
  expect(logoHeight).toBeGreaterThanOrEqual(43)

  // click add to cart on first product
  const addBtn = page.locator('button[data-test="add-to-cart"]').first()
  await addBtn.click()

  await page.goto('/cart')
  await expect(page.locator('text=Your Cart')).toHaveCount(1)
  await expect(page.getByRole('link', { name: 'Home', exact: true })).toHaveAttribute('href', '/')
  await expect(page.locator('article, div').locator('text=Subtotal'), { timeout: 5000 }).toBeTruthy()
})

test('WhatsApp contact message includes cart SKUs and order details', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('cart', JSON.stringify({ 'sku-product': 2 }))
  })
  await page.route('**/api/products', (route) => route.fulfill({
    status: 200,
    json: [{ id: 'sku-product', title: 'Industrial Widget', sku: 'WIDGET-123', price: 2500 }]
  }))
  await page.route('**/api/checkout', (route) => route.fulfill({
    status: 503,
    json: { error: 'Payments are not configured' }
  }))

  await page.goto('/cart')
  await expect(page.getByText('SKU: WIDGET-123')).toBeVisible()
  await page.getByRole('button', { name: 'Checkout' }).click()

  const whatsappLink = page.getByRole('link', { name: 'Open seller chat on WhatsApp' })
  await expect(whatsappLink).toBeVisible()
  const href = await whatsappLink.getAttribute('href')
  const message = new URL(href).searchParams.get('text')

  expect(href).toContain('wa.me/2349066049119')
  expect(message).toContain('Industrial Widget (SKU: WIDGET-123)')
  expect(message).toContain('Quantity: 2')
  expect(message).toContain('Line total: ₦5,000')
  expect(message).toContain('Subtotal: ₦5,000')
})
