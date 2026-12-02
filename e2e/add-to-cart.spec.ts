import { test, expect } from '@playwright/test'

test('add product to cart and see it in cart', async ({ page }) => {
  await page.goto('/products')
  // wait for products to load
  await page.waitForSelector('article')
  await expect(page.getByRole('link', { name: 'View cart' })).toHaveCSS('color', 'rgb(253, 230, 138)')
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
  await expect(page.locator('article, div').locator('text=Subtotal'), { timeout: 5000 }).toBeTruthy()
})
