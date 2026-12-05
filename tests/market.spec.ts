import { test, expect } from '@playwright/test'

test.describe('Market Dashboard', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('.asset-row').first())
      .toBeVisible({ timeout: 20000 })
  })

  test('TC-01: Market dashboard loads', async ({ page }) => {
    await expect(page).toHaveTitle(/Cryptlive/)
    await expect(page.locator('.market-page')).toBeVisible()
    await expect(page.locator('.chart-section')).toBeVisible()
    await expect(page.locator('.trending-sidebar')).toBeVisible()
  })

  test('TC-02: Cryptocurrency prices are displayed', async ({ page }) => {
    await expect(page.locator('.asset-price strong').first())
      .toHaveText(/\$\d/)

    await expect(page.locator('.market-price'))
      .toHaveText(/\$\d/)
  })

  test('TC-03: Cryptocurrency selection works', async ({ page }) => {
    const ethereum = page.locator('.asset-row').filter({
      hasText: 'Ethereum',
    })

    await ethereum.click()

    await expect(page.locator('.market-name'))
      .toHaveText('ETH/USD')

    await expect(ethereum).toHaveClass(/active/)
  })

  test('TC-04: Chart timeframe changes', async ({ page }) => {
    const timeframe = page.locator('.timeframes')
      .getByRole('button', { name: '1h', exact: true })

    await timeframe.click()

    await expect(timeframe).toHaveClass(/active/)
  })

  test('TC-05: Mobile layout has no horizontal overflow', async ({ page }) => {
    await page.setViewportSize({
      width: 390,
      height: 844,
    })

    await expect(page.locator('.market-page')).toBeVisible()
    await expect(page.locator('.asset-row').first()).toBeVisible()

    await expect.poll(async () => {
      return page.evaluate(() => {
        return document.documentElement.scrollWidth > window.innerWidth
      })
    }, {
      timeout: 5000,
      message: 'Mobile layout should fit the viewport',
    }).toBe(false)
  })

})
