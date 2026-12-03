# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: businesses.spec.ts >> homepage business card opens details with an external link
- Location: e2e\businesses.spec.ts:3:5

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: page.goto: net::ERR_ABORTED; maybe frame was detached?
Call log:
  - navigating to "http://localhost:3000/", waiting until "domcontentloaded"

```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test'
  2   | 
  3   | test('homepage business card opens details with an external link', async ({ page }) => {
  4   |   await page.route('**/api/products', (route) => route.fulfill({ status: 200, json: [] }))
  5   |   await page.route('**/69d292ea1772311c3585e4f9/1jlf8rpgk', (route) => route.fulfill({
  6   |     status: 200,
  7   |     contentType: 'application/javascript',
  8   |     body: "document.documentElement.dataset.tawkLoaded = 'true'"
  9   |   }))
  10  |   await page.route('**/v2/watiWidget.js?71144', (route) => route.fulfill({
  11  |     status: 200,
  12  |     contentType: 'application/javascript',
  13  |     body: "window.CreateWhatsappChatWidget = (options) => { document.documentElement.dataset.watiPhone = options.brandSetting.phoneNumber }"
  14  |   }))
  15  |   await page.setViewportSize({ width: 390, height: 844 })
> 16  |   await page.goto('/', { waitUntil: 'domcontentloaded' })
      |              ^ Error: page.goto: net::ERR_ABORTED; maybe frame was detached?
  17  | 
  18  |   await expect(page.locator('html')).toHaveAttribute('data-tawk-loaded', 'true')
  19  |   await expect(page.locator('html')).toHaveAttribute('data-wati-phone', '2349066049119')
  20  |   const businesses = page.locator('.home-businesses')
  21  |   await expect(businesses.getByRole('heading', { name: 'Services' })).toBeVisible()
  22  |   await expect(businesses.locator('article')).toHaveCount(5)
  23  |   await expect(page.locator('.site-header')).toHaveCSS('background-color', 'rgb(26, 26, 26)')
  24  |   await expect(page.locator('.site-header')).toHaveCSS('border-bottom-width', '1px')
  25  |   await expect(page.locator('.site-header')).toHaveCSS('border-bottom-color', 'rgba(251, 191, 36, 0.5)')
  26  |   await expect(page.locator('#__next > div')).toHaveCSS('background-color', 'rgb(255, 253, 245)')
  27  |   await expect(page.locator('#__next > div')).toHaveCSS('background-image', 'none')
  28  |   await expect(page.locator('.site-footer')).toHaveCSS('background-color', 'rgb(26, 26, 26)')
  29  |   const footerBackgroundImage = await page.locator('.site-footer').evaluate((footer) => getComputedStyle(footer).backgroundImage)
  30  |   expect(footerBackgroundImage).toContain('repeating-linear-gradient')
  31  |   const headerBackgroundImage = await page.locator('.site-header').evaluate((header) => getComputedStyle(header).backgroundImage)
  32  |   expect(headerBackgroundImage).toBe(footerBackgroundImage)
  33  |   await expect(page.locator('.site-footer-grid > section > p').first()).toHaveCSS('color', 'rgb(203, 213, 225)')
  34  |   await expect(page.locator('.home-flyer-slider')).toHaveCSS('background-color', 'rgb(2, 6, 23)')
  35  |   const flyerImages = page.locator('.home-flyer-banner')
  36  |   await expect(flyerImages).toHaveCount(3)
  37  |   await expect(flyerImages.nth(0)).toHaveAttribute('src', '/images/Double-Head-Piston-Filling-Machine-Banner.png')
  38  |   await expect(flyerImages.nth(0)).toHaveAttribute('alt', 'Double-Head Piston Filling Machine')
  39  |   await expect(flyerImages.nth(1)).toHaveAttribute('src', '/images/Automatic-Laser-Coding-Machine-Banner.png')
  40  |   await expect(flyerImages.nth(1)).toHaveAttribute('alt', 'Automatic Laser Coding Machine')
  41  |   await expect(flyerImages.nth(2)).toHaveAttribute('src', '/images/40-Ton-Baling-Machine-Efficiency-Banner.png')
  42  |   await expect(flyerImages.nth(2)).toHaveAttribute('alt', '40-Ton Baling Machine')
  43  |   await expect(flyerImages.first()).toHaveCSS('object-fit', 'contain')
  44  |   await expect(page.locator('.home-flyer-slide-content')).toHaveCount(0)
  45  |   await expect(page.getByRole('button', { name: 'Previous flyer' })).toBeVisible()
  46  |   await expect(page.getByRole('button', { name: 'Next flyer' })).toBeVisible()
  47  |   await expect(page.getByRole('button', { name: /^Show flyer/ })).toHaveCount(3)
  48  |   const whiteTextColors = await page.locator('.site-background [class~="text-white"]').evaluateAll((elements) => (
  49  |     elements.filter((element) => !element.closest('.site-header, .home-flyer-slider, .site-footer'))
  50  |       .map((element) => getComputedStyle(element).color)
  51  |   ))
  52  |   expect(new Set(whiteTextColors)).toEqual(new Set(['rgb(17, 24, 39)']))
  53  |   await expect(page.locator('.site-footer')).toHaveCSS('border-top-width', '1px')
  54  |   await expect(page.locator('.site-footer')).toHaveCSS('border-top-color', 'rgba(251, 191, 36, 0.5)')
  55  |   await expect(page.locator('.site-footer > p')).toHaveCSS('border-top-width', '1px')
  56  |   await expect(page.locator('.site-footer > p')).toHaveCSS('border-top-color', 'rgba(251, 191, 36, 0.25)')
  57  |   await expect(page.locator('.site-footer-social-icon').first()).not.toHaveCSS('filter', 'none')
  58  |   await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', '/images/favicon-gold.svg')
  59  |   await expect(page.locator('.home-gif-section')).toHaveCSS('gap', '4px')
  60  |   await expect(page.locator('.home-gif-section > div').first()).toHaveCSS('border-radius', '6px')
  61  |   await expect(businesses).toHaveCSS('margin-bottom', '10px')
  62  |   for (const selector of [
  63  |     '.home-all-products',
  64  |     '.home-featured-products',
  65  |     '.home-businesses > div',
  66  |     '.home-flyer-slider',
  67  |     '.home-gif-section'
  68  |   ]) {
  69  |     await expect(page.locator(selector)).toHaveCSS('border-top-color', 'rgb(251, 191, 36)')
  70  |   }
  71  |   await expect(page.locator('.home-businesses > div')).toHaveCSS('border-bottom-width', '1px')
  72  |   await expect(businesses.locator('.home-business-card').first())
  73  |     .toHaveCSS('border-top-color', 'rgba(251, 191, 36, 0.5)')
  74  |   const businessLayout = await businesses.locator('.home-business-list').evaluate((list) => {
  75  |     const cards = Array.from(list.children)
  76  |     return {
  77  |       display: getComputedStyle(list).display,
  78  |       rows: new Set(cards.map((card) => Math.round(card.getBoundingClientRect().y))).size,
  79  |       horizontallyScrollable: list.scrollWidth > list.clientWidth
  80  |     }
  81  |   })
  82  |   expect(businessLayout).toEqual({ display: 'flex', rows: 1, horizontallyScrollable: true })
  83  |   for (const width of [390, 768, 1280]) {
  84  |     await page.setViewportSize({ width, height: 844 })
  85  |     const sectionEdges = await page.evaluate(() => {
  86  |       const bounds = (selector) => {
  87  |         const { left, right, width, height } = document.querySelector(selector).getBoundingClientRect()
  88  |         return { left, right, width, height }
  89  |       }
  90  |       return {
  91  |         flyer: bounds('.home-flyer-slider'),
  92  |         gif: bounds('.home-gif-section'),
  93  |         allProducts: bounds('.home-all-products'),
  94  |         featuredProducts: bounds('.home-featured-products')
  95  |       }
  96  |     })
  97  |     expect(sectionEdges.flyer.left).toBeCloseTo(sectionEdges.allProducts.left, 0)
  98  |     expect(sectionEdges.gif.right).toBeCloseTo(sectionEdges.featuredProducts.right, 0)
  99  |     expect(sectionEdges.flyer.height / sectionEdges.flyer.width).toBeCloseTo(27 / 80, 2)
  100 |     expect(sectionEdges.gif.height / sectionEdges.gif.width)
  101 |       .toBeCloseTo(width === 1280 ? 63 / 80 : width === 390 ? 27 / 160 : 27 / 80, 2)
  102 |     if (width !== 390) {
  103 |       expect(Math.abs(sectionEdges.gif.height - sectionEdges.flyer.height)).toBeLessThan(2)
  104 |     }
  105 |   }
  106 |   for (const name of ['B.A.D Shoez', "Jenny's Pot", 'Omega Xchange']) {
  107 |     await expect(businesses.locator('article').filter({ hasText: name }).locator('img'))
  108 |       .toHaveCSS('object-fit', 'contain')
  109 |   }
  110 | 
  111 |   for (const width of [360, 390, 480]) {
  112 |     await page.setViewportSize({ width, height: 844 })
  113 |     const sectionHeights = await page.evaluate(() => {
  114 |       const gif = document.querySelector('.home-gif-section').getBoundingClientRect()
  115 |       return {
  116 |         allProducts: document.querySelector('.home-all-products').getBoundingClientRect().height,
```