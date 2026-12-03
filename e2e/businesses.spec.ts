import { test, expect } from '@playwright/test'

test('homepage business card opens details with an external link', async ({ page }) => {
  await page.route('**/api/products', (route) => route.fulfill({ status: 200, json: [] }))
  await page.route('**/69d292ea1772311c3585e4f9/1jlf8rpgk', (route) => route.fulfill({
    status: 200,
    contentType: 'application/javascript',
    body: "document.documentElement.dataset.tawkLoaded = 'true'"
  }))
  await page.route('**/v2/watiWidget.js?71144', (route) => route.fulfill({
    status: 200,
    contentType: 'application/javascript',
    body: "window.CreateWhatsappChatWidget = (options) => { document.documentElement.dataset.watiPhone = options.brandSetting.phoneNumber }"
  }))
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/', { waitUntil: 'domcontentloaded' })

  await expect(page.locator('html')).toHaveAttribute('data-tawk-loaded', 'true')
  await expect(page.locator('html')).toHaveAttribute('data-wati-phone', '2349066049119')
  const businesses = page.locator('.home-businesses')
  await expect(businesses.getByRole('heading', { name: 'Services' })).toBeVisible()
  await expect(businesses.locator('article')).toHaveCount(5)
  await expect(page.locator('.site-header')).toHaveCSS('background-color', 'rgb(26, 26, 26)')
  await expect(page.locator('.site-header')).toHaveCSS('border-bottom-width', '1px')
  await expect(page.locator('.site-header')).toHaveCSS('border-bottom-color', 'rgba(251, 191, 36, 0.5)')
  await expect(page.locator('#__next > div')).toHaveCSS('background-color', 'rgb(255, 253, 245)')
  await expect(page.locator('#__next > div')).toHaveCSS('background-image', 'none')
  await expect(page.locator('.site-footer')).toHaveCSS('background-color', 'rgb(26, 26, 26)')
  const footerBackgroundImage = await page.locator('.site-footer').evaluate((footer) => getComputedStyle(footer).backgroundImage)
  expect(footerBackgroundImage).toContain('repeating-linear-gradient')
  const headerBackgroundImage = await page.locator('.site-header').evaluate((header) => getComputedStyle(header).backgroundImage)
  expect(headerBackgroundImage).toBe(footerBackgroundImage)
  await expect(page.locator('.site-footer-grid > section > p').first()).toHaveCSS('color', 'rgb(203, 213, 225)')
  await expect(page.locator('.home-flyer-slider')).toHaveCSS('background-color', 'rgb(2, 6, 23)')
  const flyerImages = page.locator('.home-flyer-banner')
  await expect(flyerImages).toHaveCount(3)
  await expect(flyerImages.nth(0)).toHaveAttribute('src', '/images/Double-Head-Piston-Filling-Machine-Banner.png')
  await expect(flyerImages.nth(0)).toHaveAttribute('alt', 'Double-Head Piston Filling Machine')
  await expect(flyerImages.nth(1)).toHaveAttribute('src', '/images/Automatic-Laser-Coding-Machine-Banner.png')
  await expect(flyerImages.nth(1)).toHaveAttribute('alt', 'Automatic Laser Coding Machine')
  await expect(flyerImages.nth(2)).toHaveAttribute('src', '/images/40-Ton-Baling-Machine-Efficiency-Banner.png')
  await expect(flyerImages.nth(2)).toHaveAttribute('alt', '40-Ton Baling Machine')
  await expect(flyerImages.first()).toHaveCSS('object-fit', 'contain')
  await expect(page.locator('.home-flyer-slide-content')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Previous flyer' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Next flyer' })).toBeVisible()
  await expect(page.getByRole('button', { name: /^Show flyer/ })).toHaveCount(3)
  const whiteTextColors = await page.locator('.site-background [class~="text-white"]').evaluateAll((elements) => (
    elements.filter((element) => !element.closest('.site-header, .home-flyer-slider, .site-footer'))
      .map((element) => getComputedStyle(element).color)
  ))
  expect(new Set(whiteTextColors)).toEqual(new Set(['rgb(17, 24, 39)']))
  await expect(page.locator('.site-footer')).toHaveCSS('border-top-width', '1px')
  await expect(page.locator('.site-footer')).toHaveCSS('border-top-color', 'rgba(251, 191, 36, 0.5)')
  await expect(page.locator('.site-footer > p')).toHaveCSS('border-top-width', '1px')
  await expect(page.locator('.site-footer > p')).toHaveCSS('border-top-color', 'rgba(251, 191, 36, 0.25)')
  await expect(page.locator('.site-footer-social-icon').first()).not.toHaveCSS('filter', 'none')
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', '/images/favicon-gold.svg')
  await expect(page.locator('.home-gif-section')).toHaveCSS('gap', '4px')
  await expect(page.locator('.home-gif-section > div').first()).toHaveCSS('border-radius', '6px')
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
  for (const width of [390, 768, 1280]) {
    await page.setViewportSize({ width, height: 844 })
    const sectionEdges = await page.evaluate(() => {
      const bounds = (selector) => {
        const { left, right, width, height } = document.querySelector(selector).getBoundingClientRect()
        return { left, right, width, height }
      }
      return {
        flyer: bounds('.home-flyer-slider'),
        gif: bounds('.home-gif-section'),
        allProducts: bounds('.home-all-products'),
        featuredProducts: bounds('.home-featured-products')
      }
    })
    expect(sectionEdges.flyer.left).toBeCloseTo(sectionEdges.allProducts.left, 0)
    expect(sectionEdges.gif.right).toBeCloseTo(sectionEdges.featuredProducts.right, 0)
    expect(sectionEdges.flyer.height / sectionEdges.flyer.width).toBeCloseTo(27 / 80, 2)
    expect(sectionEdges.gif.height / sectionEdges.gif.width)
      .toBeCloseTo(width === 1280 ? 63 / 80 : width === 390 ? 27 / 160 : 27 / 80, 2)
    if (width !== 390) {
      expect(Math.abs(sectionEdges.gif.height - sectionEdges.flyer.height)).toBeLessThan(2)
    }
  }
  for (const name of ['B.A.D Shoez', "Jenny's Pot", 'Omega Xchange']) {
    await expect(businesses.locator('article').filter({ hasText: name }).locator('img'))
      .toHaveCSS('object-fit', 'contain')
  }

  for (const width of [360, 390, 480]) {
    await page.setViewportSize({ width, height: 844 })
    const sectionHeights = await page.evaluate(() => {
      const gif = document.querySelector('.home-gif-section').getBoundingClientRect()
      return {
        allProducts: document.querySelector('.home-all-products').getBoundingClientRect().height,
        services: document.querySelector('.home-businesses').getBoundingClientRect().height,
        gif: { width: gif.width, height: gif.height }
      }
    })
    expect(sectionHeights.allProducts, `All Products height at ${width}px`).toBeLessThanOrEqual(236)
    expect(sectionHeights.services, `Services height at ${width}px`).toBeLessThanOrEqual(185)
    expect(sectionHeights.gif.height / sectionHeights.gif.width).toBeCloseTo(27 / 160, 2)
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
