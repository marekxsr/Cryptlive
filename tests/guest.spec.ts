import { test, expect } from '@playwright/test'

test.describe('Guest Watchlist', () => {

  test('TC-13: Guest sees Watchlist authentication screen', async ({ page }) => {
    await page.goto('/')

    await page.getByRole('button', {
      name: 'Watchlist',
      exact: true,
    }).click()

    await expect(page.getByRole('heading', {
      name: 'Your personal watchlist',
    })).toBeVisible()

    await page.locator('.watchlist-sign-in').click()

    await expect(page.getByRole('dialog')).toBeVisible()
    await expect(page.getByRole('heading', {
      name: 'Welcome back',
    })).toBeVisible()
  })

  test('TC-14: Guest can open registration from Watchlist', async ({ page }) => {
    await page.goto('/')

    await page.getByRole('button', {
      name: 'Watchlist',
      exact: true,
    }).click()

    await page.locator('.watchlist-register').click()

    await expect(page.getByRole('dialog')).toBeVisible()
    await expect(page.getByLabel('Username')).toBeVisible()
  })

  test('TC-15: Guest must sign in to save favorites', async ({ page }) => {
    await page.goto('/')

    const favorite = page.getByRole('button', {
      name: 'Favorite BTC',
      exact: true,
    })

    await favorite.click({ timeout: 20000 })

    await expect(page.getByRole('dialog')).toBeVisible()
    await expect(favorite).toHaveAttribute('aria-pressed', 'false')
  })

})
