import { test, expect } from '@playwright/test'

test('admin deletes the selected product', async ({ page }) => {
  let products = [{
    id: 'e2e-delete-1',
    title: 'Playwright Test Machine',
    price: 1234,
    sku: 'PTM-1'
  }]
  let deletedId

  await page.addInitScript(() => {
    window.localStorage.setItem('adminAuth', 'true')
  })

  await page.route('**/api/products', async (route) => {
    if (route.request().method() === 'GET') {
      await route.fulfill({ status: 200, json: products })
      return
    }

    if (route.request().method() === 'DELETE') {
      const body = route.request().postDataJSON()
      deletedId = body.id
      products = products.filter((product) => product.id !== body.id)
      await route.fulfill({ status: 200, json: { ok: true } })
      return
    }

    await route.fulfill({ status: 405, json: { ok: false } })
  })

  await page.goto('/admin')
  const productSelect = page.getByLabel('Choose product to delete')
  await expect(productSelect).toHaveValue('e2e-delete-1')

  page.on('dialog', (dialog) => dialog.accept())
  await page.getByRole('button', { name: 'Delete selected product' }).click()

  await expect(page.getByText('Deleted product: Playwright Test Machine')).toBeVisible()
  await expect(productSelect).toHaveValue('')
  expect(deletedId).toBe('e2e-delete-1')
})
