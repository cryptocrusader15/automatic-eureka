import { test, expect } from '@playwright/test'

test('homepage business card opens details with an external link', async ({ page }) => {
  await page.route('**/api/products', (route) => route.fulfill({ status: 200, json: [] }))
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/', { waitUntil: 'domcontentloaded' })

  const businesses = page.locator('.home-businesses')
  await expect(businesses.getByRole('heading', { name: 'Services' })).toBeVisible()
  await expect(businesses.locator('article')).toHaveCount(5)
  await expect(page.locator('.site-header')).toHaveCSS('background-color', 'rgb(0, 0, 0)')
  await expect(page.locator('.site-header')).toHaveCSS('border-bottom-width', '1px')
  await expect(page.locator('.site-header')).toHaveCSS('border-bottom-color', 'rgba(251, 191, 36, 0.5)')
  await expect(page.locator('#__next > div')).toHaveCSS('background-color', 'rgb(0, 0, 0)')
  await expect(page.locator('.site-footer')).toHaveCSS('background-color', 'rgba(255, 255, 255, 0.1)')
  await expect(page.locator('.site-footer')).toHaveCSS('border-top-width', '1px')
  await expect(page.locator('.site-footer')).toHaveCSS('border-top-color', 'rgba(251, 191, 36, 0.5)')
  await expect(page.locator('.site-footer > p')).toHaveCSS('border-top-width', '1px')
  await expect(page.locator('.site-footer > p')).toHaveCSS('border-top-color', 'rgba(251, 191, 36, 0.25)')
  await expect(page.locator('.site-footer-social-icon').first()).not.toHaveCSS('filter', 'none')
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', '/images/favicon-gold.svg')
  await expect(page.locator('.home-gif-section')).toHaveCSS('gap', '4px')
  await expect(businesses).toHaveCSS('margin-bottom', '10px')
  for (const selector of [
    '.home-all-products',
    '.home-featured-products',
    '.home-businesses > div',
    '.home-flyer-slider',
    '.home-gif-section'
  ]) {
    await expect(page.locator(selector)).toHaveCSS('border-top-color', 'rgb(251, 191, 36)')
  }
  await expect(page.locator('.home-businesses > div')).toHaveCSS('border-bottom-width', '1px')
  await expect(businesses.locator('.home-business-card').first())
    .toHaveCSS('border-top-color', 'rgba(251, 191, 36, 0.5)')
  const businessLayout = await businesses.locator('.home-business-list').evaluate((list) => {
    const cards = Array.from(list.children)
    return {
      display: getComputedStyle(list).display,
      rows: new Set(cards.map((card) => Math.round(card.getBoundingClientRect().y))).size,
      horizontallyScrollable: list.scrollWidth > list.clientWidth
    }
  })
  expect(businessLayout).toEqual({ display: 'flex', rows: 1, horizontallyScrollable: true })
  for (const name of ['B.A.D Shoez', "Jenny's Pot", 'Omega Xchange']) {
    await expect(businesses.locator('article').filter({ hasText: name }).locator('img'))
      .toHaveCSS('object-fit', 'contain')
  }

  for (const width of [360, 390, 480]) {
    await page.setViewportSize({ width, height: 844 })
    const sectionHeights = await page.evaluate(() => ({
      allProducts: document.querySelector('.home-all-products').getBoundingClientRect().height,
      services: document.querySelector('.home-businesses').getBoundingClientRect().height
    }))
    expect(sectionHeights.allProducts, `All Products height at ${width}px`).toBeLessThanOrEqual(236)
    expect(sectionHeights.services, `Services height at ${width}px`).toBeLessThanOrEqual(185)
  }

  await businesses.getByRole('button', { name: 'Saintz Universe' }).click()

  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('heading', { name: 'Saintz Universe' })).toBeVisible()
  await expect(dialog.getByText(/Web2 and Web3 development/)).toBeVisible()
  await expect(dialog.getByRole('link', { name: 'Visit Saintz Universe' }))
    .toHaveAttribute('href', 'https://saintsuniverse.vercel.app/')
  await expect(dialog.getByRole('link', { name: 'Visit Saintz Universe' }))
    .toHaveAttribute('target', '_blank')
})
