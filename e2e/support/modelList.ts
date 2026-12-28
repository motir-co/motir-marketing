import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  expect,
  type APIRequestContext,
  type Locator,
  type Page,
} from '@playwright/test'
import { STUB_ORIGIN } from '../stub/origin'
import { t } from './catalogue'
import { normalise } from './docsWalk'

/*
 * THE MODEL LIST ON /models, AS A SPEC READS IT (MOTIR-13674). Every expected
 * model and price comes from the stand-in's own file and every word from the
 * site's catalogue, so neither is typed into a spec.
 */

interface Rates {
  input: number
  output: number
  cacheRead: number
  cacheWrite: number
}
interface Entry {
  model: string
  provider: string | null
  displayName: string | null
  usdPerMillionTokens?: Rates
  usdPerUnit?: number
}

export const LISTED = (
  JSON.parse(
    readFileSync(
      join(process.cwd(), 'e2e', 'fixtures', 'selfserve-prices-models.json'),
      'utf8',
    ),
  ) as { models: Entry[] }
).models

export const listed = (id: string): Entry =>
  LISTED.find((entry) => entry.model === id)!

/** Choose what the stand-in answers; `reset=1` puts it back for the next spec. */
export async function setPrices(request: APIRequestContext, query: string) {
  const answer = await request.post(
    `${STUB_ORIGIN}/__stub/selfserve-prices?${query}`,
  )
  expect(answer.status()).toBe(204)
}

export const words = (locale: string, key: string): string =>
  t(locale, `modelsPage.list.${key}`)

export const fill = (text: string, values: Record<string, string>): string =>
  text.replace(/\{(\w+)\}/g, (_, name: string) => values[name]!)

/** "$3", "$0.80" or "3 $", as the page writes money in that language. */
export const usd = (locale: string, n: number): string =>
  normalise(
    new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
      maximumFractionDigits: 7,
    }).format(n),
  )

/** The price line of a model priced per token. */
export function rates(locale: string, id: string): string[] {
  const { input, output } = listed(id).usdPerMillionTokens!
  return [
    fill(words(locale, 'inputRate'), { price: usd(locale, input) }),
    fill(words(locale, 'outputRate'), { price: usd(locale, output) }),
  ]
}

export const island = (page: Page): Locator =>
  page.locator('[data-island="ModelList"]')

export const model = (page: Page, id: string): Locator =>
  island(page).locator(`[data-model="${id}"]`)

/** The models on the page, under their provider's heading, in page order. */
export const groups = (page: Page): Promise<[string, string[]][]> =>
  island(page)
    .locator('section[data-provider]')
    .evaluateAll((sections) =>
      sections.map((section): [string, string[]] => [
        section.getAttribute('aria-label')!,
        [...section.querySelectorAll('[data-model]')].map((el) =>
          el.getAttribute('data-model')!,
        ),
      ]),
    )

/** Wait until the page shows exactly these models under these providers. */
export const expectGroups = (page: Page, expected: [string, string[]][]) =>
  expect.poll(() => groups(page)).toEqual(expected)
