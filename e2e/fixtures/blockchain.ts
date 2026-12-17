import type { Page } from '@playwright/test'
import { WAIT_TIMEOUTS } from '../helpers/wait-helpers'

/**
 * Minimal blockchain / Horizon fixtures for E2E tests.
 * Keeps network side-effects deterministic by stubbing Horizon endpoints.
 */
export type BlockchainFixtures = {
  mockHorizon: void
}

export const MOCK_ACCOUNT = {
  account_id: 'GAHTJRCKMIQWJSLS6OGCHZMAKSDBUQGIT4AJGBE6KCAJBKNNCLSYTRDS',
  sequence: '123456',
  balances: [
    {
      asset_type: 'native',
      balance: '1000.0000000',
      buying_liabilities: '0.0000000',
      selling_liabilities: '0.0000000',
    },
  ],
}

export const MOCK_TRANSACTIONS = {
  _embedded: {
    records: [],
  },
}

/** Stub Horizon account + transaction endpoints with fixture data. */
export async function installHorizonMocks(page: Page): Promise<void> {
  await page.route('**/accounts/**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(MOCK_ACCOUNT),
    })
  })
  await page.route('**/transactions**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(MOCK_TRANSACTIONS),
    })
  })
}

/** Force Horizon requests to fail (network error scenarios). */
export async function installHorizonFailure(page: Page, status = 500): Promise<void> {
  await page.route('**/accounts/**', async (route) => {
    await route.fulfill({
      status,
      contentType: 'application/json',
      body: JSON.stringify({ status: status, title: 'Horizon error' }),
    })
  })
}

/** Simulate a fully offline browser context. */
export async function goOffline(page: Page): Promise<void> {
  await page.context().setOffline(true)
}

/** Restore online connectivity. */
export async function goOnline(page: Page): Promise<void> {
  await page.context().setOffline(false)
}

export async function waitForAppReady(page: Page): Promise<void> {
  await page.waitForLoadState('domcontentloaded', { timeout: WAIT_TIMEOUTS.standard })
}
