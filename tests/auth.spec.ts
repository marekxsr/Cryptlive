import { test, expect, type Page } from '@playwright/test'

const username = `pw_test_${Date.now()}`
const email = `${username}@example.com`
const password = 'PlaywrightTest2026!'

async function login(page: Page, loginPassword = password) {
  await page.getByRole('button', {
    name: 'Sign in',
    exact: true,
  }).click()

  const dialog = page.getByRole('dialog')

  await dialog.getByLabel('Email').fill(email)
  await dialog.getByLabel('Password').fill(loginPassword)

  await dialog.getByRole('button', {
    name: 'Sign in',
    exact: true,
  }).click()
}

test.describe.serial('Authentication and Watchlist', () => {

  test('TC-06: User registration', async ({ page }) => {
    await page.goto('/')

    await page.getByRole('button', {
      name: 'Sign in',
      exact: true,
    }).click()

    const dialog = page.getByRole('dialog')

    await dialog.getByRole('button', {
      name: 'Register',
      exact: true,
    }).click()

    await dialog.getByLabel('Username').fill(username)
    await dialog.getByLabel('Email').fill(email)
    await dialog.getByLabel('Password').fill(password)

    await dialog.getByRole('button', {
      name: 'Create account',
      exact: true,
    }).click()

    await expect(dialog).toBeHidden()

    await expect(page.getByRole('button', {
      name: `Profile: ${username}`,
    })).toBeVisible()
  })

  test('TC-07: Invalid login', async ({ page }) => {
    await page.goto('/')
    await login(page, 'WrongPassword123!')

    await expect(page.locator('.auth-error'))
      .toHaveText('Invalid email or password')
  })

  test('TC-08: Valid login', async ({ page }) => {
    await page.goto('/')
    await login(page)

    await expect(page.getByRole('button', {
      name: `Profile: ${username}`,
    })).toBeVisible()
  })

  test('TC-09: Session persistence', async ({ page }) => {
    await page.goto('/')
    await login(page)

    const profile = page.getByRole('button', {
      name: `Profile: ${username}`,
    })

    await expect(profile).toBeVisible()
    await page.reload()
    await expect(profile).toBeVisible()
  })

  test('TC-10: Add asset to Watchlist', async ({ page }) => {
    await page.goto('/')
    await login(page)

    await expect(page.getByRole('button', {
      name: `Profile: ${username}`,
    })).toBeVisible()

    const favorite = page.getByRole('button', {
      name: 'Favorite BTC',
      exact: true,
    })

    await favorite.click({ timeout: 20000 })
    await expect(favorite).toHaveAttribute('aria-pressed', 'true')

    await page.getByRole('button', {
      name: 'Watchlist',
      exact: true,
    }).click()

    await expect(page.locator('.portfolio-asset')
      .filter({ hasText: 'Bitcoin' })).toBeVisible()

    await page.reload()

    await expect(page.getByRole('button', {
      name: `Profile: ${username}`,
    })).toBeVisible()

    await page.getByRole('button', {
      name: 'Watchlist',
      exact: true,
    }).click()

    await expect(page.locator('.portfolio-asset')
      .filter({ hasText: 'Bitcoin' })).toBeVisible()
  })

  test('TC-11: Remove asset from Watchlist', async ({ page }) => {
    await page.goto('/')
    await login(page)

    await expect(page.getByRole('button', {
      name: `Profile: ${username}`,
    })).toBeVisible()

    await page.getByRole('button', {
      name: 'Watchlist',
      exact: true,
    }).click()

    await page.getByRole('button', {
      name: 'Remove BTC from Watchlist',
    }).click({ timeout: 20000 })

    await expect(page.getByText('Your Watchlist is empty'))
      .toBeVisible()
  })

  test('TC-12: User logout', async ({ page }) => {
    await page.goto('/')
    await login(page)

    await page.getByRole('button', {
      name: `Profile: ${username}`,
    }).click()

    await page.getByRole('button', {
      name: 'Sign out',
      exact: true,
    }).click()

    await expect(page.getByRole('button', {
      name: 'Sign in',
      exact: true,
    })).toBeVisible()

    await page.reload()

    await expect(page.getByRole('button', {
      name: 'Sign in',
      exact: true,
    })).toBeVisible()
  })

})
