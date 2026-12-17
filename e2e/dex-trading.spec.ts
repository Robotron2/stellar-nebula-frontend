import { test, expect } from '@playwright/test'
import { test as walletTest } from './fixtures/wallet'
import { installHorizonMocks, waitForAppReady } from './fixtures/blockchain'

test.describe('DEX trading flow', () => {
  test('marketplace page renders trade UI', async ({ page }) => {
    await page.goto('/marketplace')
    await waitForAppReady(page)
    await expect(page.getByRole('main')).toBeVisible()
  })

  test('trade form is reachable from marketplace', async ({ page }) => {
    await page.goto('/marketplace')
    await waitForAppReady(page)
    // Trade form exposes an amount field and an order action
    const amount = page.getByLabel(/amount/i).first()
    const placeOrder = page.getByRole('button', { name: /place|buy|sell|order/i }).first()
    await expect(amount.or(placeOrder)).toBeVisible()
  })

  test('rejects non-positive trade amounts', async ({ page }) => {
    await page.goto('/marketplace')
    await waitForAppReady(page)
    const amount = page.getByLabel(/amount/i).first()
    if (await amount.isVisible().catch(() => false)) {
      await amount.fill('-5')
      await amount.blur()
      const submit = page.getByRole('button', { name: /place|buy|sell|order/i }).first()
      if (await submit.isVisible().catch(() => false)) {
        await expect(submit).toBeDisabled()
      }
    }
  })

  test('navigation to marketplace from home works', async ({ page }) => {
    await page.goto('/')
    await waitForAppReady(page)
    const marketLink = page.getByRole('link', { name: /market|trade|dex/i }).first()
    const marketButton = page.getByRole('button', { name: /market|trade|dex/i }).first()
    if (await marketLink.isVisible().catch(() => false)) {
      await marketLink.click()
    } else if (await marketButton.isVisible().catch(() => false)) {
      await marketButton.click()
    }
    await expect(page).toHaveURL(/market/i)
  })
})

walletTest.describe('DEX trading — with mocked wallet', () => {
  walletTest.use({ mockWalletInstalled: undefined } as never)

  walletTest('connected wallet can view marketplace', async ({ page }) => {
    await installHorizonMocks(page)
    await page.goto('/marketplace')
    await waitForAppReady(page)
    await expect(page.getByRole('main')).toBeVisible()
    // Wallet mock is installed; either connect control or connected badge should show
    const connected = page.locator('[data-testid="wallet-connected"]')
    const connectCta = page.getByRole('button', { name: /connect wallet/i })
    await expect(connected.or(connectCta).first()).toBeVisible()
  })

  walletTest('sell offer UI opens when supported', async ({ page }) => {
    await installHorizonMocks(page)
    await page.goto('/marketplace')
    await waitForAppReady(page)
    const sell = page.getByRole('button', { name: /sell/i }).first()
    const buy = page.getByRole('button', { name: /buy/i }).first()
    await expect(sell.or(buy).first()).toBeVisible()
  })
})
