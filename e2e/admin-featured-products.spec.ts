import { test, expect } from '@playwright/test'

test('admin can select and save featured products', async ({ page }) => {
  const products = Array.from({ length: 10 }, (_, index) => ({
    id: `e2e-featured-${index + 1}`,
    title: `Playwright Machine ${index + 1}`,
    price: 1000 + index,
    sku: `PM-${index + 1}`
  }))

  await page.addInitScript(() => {
    window.localStorage.setItem('adminAuth', 'true')
  })

  await page.route('**/api/products', async (route) => {
    if (route.request().method() === 'GET') {
      await route.fulfill({ status: 200, json: products })
      return
    }

    if (route.request().method() === 'POST') {
      const body = route.request().postDataJSON()
      if (body.action === 'setFeatured') {
        const selectedIds = new Set(body.productIds)
        products.forEach((product) => {
          product.featured = selectedIds.has(product.id)
        })
        await route.fulfill({ status: 200, json: { ok: true } })
        return
      }
    }

    await route.fulfill({ status: 405, json: { ok: false } })
  })

  await page.goto('/admin', { waitUntil: 'domcontentloaded' })
  const checkboxes = page.getByRole('checkbox')
  await expect(page.getByText('8 of 8 selected')).toBeVisible()
  await expect(checkboxes).toHaveCount(10)
  await expect(checkboxes.nth(8)).toBeDisabled()

  await checkboxes.nth(0).uncheck()
  await checkboxes.nth(8).check()
  await expect(page.getByText('8 of 8 selected')).toBeVisible()

  await page.getByRole('button', { name: 'Save featured products' }).click()
  await expect(page.getByRole('status')).toHaveText('Featured products saved')
  await page.reload({ waitUntil: 'domcontentloaded' })
  await expect(checkboxes.nth(0)).not.toBeChecked()
  await expect(checkboxes.nth(8)).toBeChecked()
})
