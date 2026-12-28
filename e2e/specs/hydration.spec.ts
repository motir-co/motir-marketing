import { expect, test } from '@playwright/test'
import { hydrated, openLanguageMenu } from '../support/hydration'

/*
 * A PRESS WAITS FOR THE PAGE, EVEN WHEN ITS SCRIPTS ARE LATE (MOTIR-13698).
 *
 * Every script of the page is held back, so the window in which a button is
 * drawn and dead is seconds wide instead of a race. Each test first shows the
 * page is in that window, then acts through `e2e/support/hydration.ts`.
 */

const SCRIPT_DELAY = 1_000

test.use({ permissions: ['clipboard-read', 'clipboard-write'] })

test.beforeEach(async ({ page }) => {
  await page.route('**/_astro/*.js', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, SCRIPT_DELAY))
    await route.continue()
  })
  await page.goto('/docs/sandbox')
})

test('a copy button works on its first press', async ({ page }) => {
  const copy = page.getByRole('button', { name: 'Copy the pull command' })
  // Drawn and enabled, and dead: this press is lost.
  await copy.click()
  await expect(copy).toHaveAttribute('data-state', 'idle')

  await hydrated(page)
  await expect(copy).toHaveAttribute('data-state', 'idle')
  await copy.click()
  await expect(copy).toHaveAttribute('data-state', 'copied')
})

test('the language menu opens on its first press', async ({ page }) => {
  await expect(page.locator('motir-island[data-hydrated]')).toHaveCount(0)
  await openLanguageMenu(page)
})
