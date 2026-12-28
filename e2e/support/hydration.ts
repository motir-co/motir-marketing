import { expect, type Page } from '@playwright/test'
import { HYDRATED_ATTR, ISLAND_TAG } from '../../lib/islands'

/*
 * WAIT FOR THE PAGE TO BE LIVE BEFORE ACTING ON IT (MOTIR-13698).
 *
 * A built page shows its buttons before it hydrates them: each island's chunk
 * is a dynamic import, so it can still be on its way after `page.goto` has seen
 * `load`. A press in that window reaches no handler and is never sent again, and
 * the assertion after it then waits out its whole timeout. Playwright's own
 * checks cannot see this: the button is visible, enabled and stable.
 *
 * So a spec calls this after every document load whose page it then presses,
 * types into or sends a key to. A plain link needs none of it.
 */

/** Long enough for a slow chunk, short enough that a dead page costs seconds. */
const HYDRATION_TIMEOUT = 15_000

/** Every island of the document the page now shows has its handlers in place. */
export async function hydrated(page: Page) {
  // A document still being parsed has no island yet, which is not "none left".
  await page.waitForLoadState('domcontentloaded')
  await expect(
    page.locator(`${ISLAND_TAG}:not([${HYDRATED_ATTR}])`),
    'every island on the page has hydrated',
  ).toHaveCount(0, { timeout: HYDRATION_TIMEOUT })
}

/** Press the header's globe, once it is live, and see its menu open. */
export async function openLanguageMenu(page: Page) {
  await hydrated(page)
  await page.locator('header button[aria-controls="language-menu"]').click()
  await expect(page.locator('#language-menu')).toBeVisible()
}
