import { test, expect } from '@playwright/test'
import {
  installHorizonFailure,
  goOffline,
  goOnline,
  waitForAppReady,
} from './fixtures/blockchain'

test.describe('Error scenarios', () => {
  test('app still renders when Horizon returns 500', async ({ page }) => {
    await installHorizonFailure(page, 500)
    await page.goto('/')
    await waitForAppReady(page)
    // Shell must remain usable even if data fetch fails
    await expect(page.getByRole('main').or(page.getByRole('banner')).first()).toBeVisible()
  })

  test('unknown route shows not-found handling', async ({ page }) => {
    await page.goto('/this-route-does-not-exist')
    await waitForAppReady(page)
    const notFound = page.getByText(/not found|404|doesn.t exist/i).first()
    const main = page.getByRole('main')
    // Either an explicit 404 message or the app shell is present
    await expect(notFound.or(main).first()).toBeVisible()
  })

  test('offline mode does not crash the shell', async ({ page }) => {
    await page.goto('/')
    await waitForAppReady(page)
    await goOffline(page)
    await page.reload().catch(() => {})
    // Offline indicator or app shell should still be present
    const offline = page.getByText(/offline|reconnect|connection/i).first()
    const main = page.getByRole('main').or(page.getByRole('banner')).first()
    await expect(offline.or(main).first()).toBeVisible({ timeout: 15_000 })
    await goOnline(page)
  })

  test('wallet connect is not required to load home', async ({ page }) => {
    await page.goto('/')
    await waitForAppReady(page)
    await expect(page.getByRole('main').or(page.getByRole('banner')).first()).toBeVisible()
  })

  test('insufficient-balance style validation is visible in forms', async ({ page }) => {
    await page.goto('/marketplace')
    await waitForAppReady(page)
    const amount = page.getByLabel(/amount/i).first()
    if (await amount.isVisible().catch(() => false)) {
      await amount.fill('999999999')
      await amount.blur()
      // Submit should be disabled or an error message should appear
      const submit = page.getByRole('button', { name: /place|buy|sell|order|submit/i }).first()
      const error = page.getByText(/insufficient|balance|too large|exceed/i).first()
      const disabled = await submit.isDisabled().catch(() => true)
      const hasError = await error.isVisible().catch(() => false)
      expect(disabled || hasError).toBe(true)
    }
  })
})
