import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  expect,
  test,
  type APIRequestContext,
  type Locator,
  type Page,
} from '@playwright/test'
import { SITE_ORIGIN, STUB_ORIGIN } from '../stub/origin'
import { t } from '../support/catalogue'
import { clipboardText, main, normalise } from '../support/docsWalk'
import { hydrated } from '../support/hydration'

/*
 * ⚠️ THE ACCEPTANCE WALK FOR THE MODEL API DEVELOPER PAGE (MOTIR-13072) —
 * Story MOTIR-12474, PACED FOR A PERSON TO WATCH.
 *
 * ONE test, ONE context, ONE page, so the run yields ONE video: the docs
 * navigation, the page's values and doors, the three examples copied and called,
 * the refusals table, the pricing statement, the price table's loading, loaded,
 * changed and unavailable states, and the legal pages.
 *
 * ⚠️ EVERY EXPECTED PRICE IS READ FROM THE FIXTURE FILES the stub answers, and
 * every label from the English catalogue — none is typed here. In this lane one
 * stub origin stands in for the app, the gateway website and the model-call
 * address, so every expected link and example address is a path on it.
 *
 * Every `beat()` is pacing, NOT a wait for state.
 */

test.describe.configure({ mode: 'serial' })
test.setTimeout(300_000)

const read = (file: string) =>
  JSON.parse(readFileSync(join(process.cwd(), 'e2e', 'fixtures', file), 'utf8'))
const recorded = read('selfserve-prices.json')
const changed = read('selfserve-prices-changed.json')

const usd = new Intl.NumberFormat('en', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 6,
})
const beat = (page: Page, ms = 900) => page.waitForTimeout(ms)

/* CHAPTERS ARE MEASURED, NEVER AUTHORED. */
const chapters: { label: string; tSeconds: number }[] = []
const startedAt = Date.now()
const chapter = (label: string) =>
  chapters.push({ label, tSeconds: (Date.now() - startedAt) / 1000 })

test.afterEach(async ({ request }, testInfo) => {
  // The stub's switched modes are shared by every spec: put them back.
  await request.post(`${STUB_ORIGIN}/__stub/selfserve-prices?reset=1`)
  writeFileSync(
    testInfo.outputPath('chapters.json'),
    JSON.stringify(chapters, null, 2),
  )
})

async function setPrices(request: APIRequestContext, query: string) {
  const response = await request.post(
    `${STUB_ORIGIN}/__stub/selfserve-prices?${query}`,
  )
  expect(response.status()).toBe(204)
}

/** The price table island's own region. */
const island = (page: Page) =>
  page.locator('[data-island="ModelApiPriceTableIsland"]')

/** Every price figure either fixture carries, as the table shows it. */
function figures(...answers: (typeof recorded)[]): string[] {
  const out = new Set<string>()
  for (const answer of answers)
    for (const model of answer.models) {
      out.add(model.model)
      if (model.unit === 'token') {
        for (const v of Object.values(model.usdPerMillionTokens))
          out.add(usd.format(v as number))
        for (const w of model.windows)
          for (const v of Object.values(w.usdPerMillionTokens))
            out.add(usd.format(v as number))
      } else out.add(usd.format(model.usdPerUnit))
    }
  return [...out]
}

const clock = (minute: number) =>
  `${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`

async function rowOf(page: Page, model: string): Promise<string> {
  const row = island(page).locator('tr', { hasText: model }).first()
  await expect(row).toBeVisible()
  return normalise((await row.textContent()) ?? '')
}

/** Follow a door link, handling the new-tab popup an external link opens. */
async function followDoor(page: Page, link: Locator, address: string) {
  await link.scrollIntoViewIfNeeded()
  await beat(page, 600)
  const opensTab = (await link.getAttribute('target')) === '_blank'
  if (opensTab) {
    const [popup] = await Promise.all([
      page.context().waitForEvent('page'),
      link.click(),
    ])
    await popup.waitForLoadState()
    expect(popup.url()).toBe(address)
    await beat(popup, 900)
    await popup.close()
  } else {
    await Promise.all([page.waitForURL(address), link.click()])
    await beat(page, 900)
    await page.goBack()
  }
}

/*
 * Press a pane's copy button until it reports `copied`, then read the clipboard.
 * The caption row of a built page is the `CopyControls` island, so the button
 * sits inside the `<motir-island>` that precedes the `<pre>` (the shared
 * helper looks for a bare `<p>` and is for panes that are not islands).
 */
async function copyAndRead(page: Page, pane: Locator): Promise<string> {
  const button = pane.locator('xpath=preceding-sibling::motir-island//button')
  await expect(async () => {
    await button.click()
    await expect(button).toHaveAttribute('data-state', 'copied', {
      timeout: 2_000,
    })
  }).toPass({ timeout: 20_000 })
  return clipboardText(page)
}

test('the model API developer page, as Story MOTIR-12474 asks to be accepted', async ({
  page,
  request,
}) => {
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'], {
    origin: SITE_ORIGIN,
  })
  const label = t('en', 'docs.modelApi')

  // ── 1 ─────────────────────────────────────────────────────────────────────
  chapter('1 · The docs rail and index list the page')
  await page.goto('/docs')
  const rail = page.getByRole('navigation', { name: 'Documentation' })
  await expect(
    rail.getByRole('link', { name: label, exact: true }),
  ).toBeVisible()
  // The rail's row and the index's own entry both point at the page.
  await expect(main(page).locator('a[href="/docs/model-api"]')).toHaveCount(2)
  await expect(
    main(page).getByRole('link', {
      name: `${label} ${t('en', 'docs.descModelApi')}`,
    }),
  ).toBeVisible()
  await beat(page)
  await rail.getByRole('link', { name: label, exact: true }).click()
  await expect(page).toHaveURL(`${SITE_ORIGIN}/docs/model-api`)
  await expect(page.locator('h1')).toHaveText(label)
  await beat(page, 1500)

  // ── 2 ─────────────────────────────────────────────────────────────────────
  chapter('2 · The base URL, the routes and the doors')
  const reading = main(page)
  await expect(reading).toContainText(`${STUB_ORIGIN}/v1`)
  for (const route of [
    'POST /v1/chat/completions',
    'POST /v1/messages',
    'GET /v1/models',
    'GET /v1/models/:model',
  ])
    await expect(reading).toContainText(route)
  await expect(reading).toContainText('Continue with Motir')
  await expect(
    reading.locator('a[href="/legal/api-terms"]').first(),
  ).toBeVisible()
  const door = (address: string) =>
    reading.locator(`a[href="${address}"]`).first()
  const doors = [
    `${STUB_ORIGIN}/keys`,
    `${STUB_ORIGIN}/balance`,
    `${STUB_ORIGIN}/settings/organization/api-keys`,
  ]
  for (const address of doors) await expect(door(address)).toBeVisible()
  await beat(page, 1200)
  for (const address of doors) await followDoor(page, door(address), address)
  await expect(page).toHaveURL(`${SITE_ORIGIN}/docs/model-api`)

  // ── 3 ─────────────────────────────────────────────────────────────────────
  chapter('3 · The three examples, copied')
  // Back from the doors the page may be restored un-hydrated: open it afresh.
  await page.goto('/docs/model-api')
  const panes = reading.locator('pre')
  await expect(panes).toHaveCount(3)
  const curl = await copyAndRead(page, panes.nth(0))
  const openai = await copyAndRead(page, panes.nth(1))
  const anthropic = await copyAndRead(page, panes.nth(2))
  const curlUrl = /curl\s+(\S+)/.exec(curl)?.[1]
  const openaiBase = /base_url="([^"]+)"/.exec(openai)?.[1]
  const anthropicBase = /base_url="([^"]+)"/.exec(anthropic)?.[1]
  expect(curlUrl).toBe(`${STUB_ORIGIN}/v1/chat/completions`)
  expect(openaiBase).toBe(`${STUB_ORIGIN}/v1`)
  expect(anthropicBase).toBe(STUB_ORIGIN)
  const placeholders = [
    /\$([A-Z_]+)/.exec(curl)?.[1],
    /os\.environ\["([A-Z_]+)"\]/.exec(openai)?.[1],
    /os\.environ\["([A-Z_]+)"\]/.exec(anthropic)?.[1],
  ]
  expect(placeholders[0]).toBeTruthy()
  expect(new Set(placeholders).size).toBe(1)
  await beat(page, 1500)

  // ── 4 ─────────────────────────────────────────────────────────────────────
  chapter('4 · Each copied example is called at the address it carries')
  const key = 'test-key-for-the-lane'
  const body = { model: 'any', messages: [{ role: 'user', content: 'hi' }] }
  const asCurl = await request.post(curlUrl!, {
    headers: { authorization: `Bearer ${key}` },
    data: body,
  })
  expect(asCurl.status()).toBe(200)
  const asOpenAi = await request.post(`${openaiBase}/chat/completions`, {
    headers: { authorization: `Bearer ${key}` },
    data: body,
  })
  expect(asOpenAi.status()).toBe(200)
  const asAnthropic = await request.post(`${anthropicBase}/v1/messages`, {
    headers: { 'x-api-key': key },
    data: { ...body, max_tokens: 16 },
  })
  expect(asAnthropic.status()).toBe(200)
  // A base address in the wrong form reaches nothing.
  const doubled = await request.post(`${anthropicBase}/v1/v1/messages`, {
    headers: { 'x-api-key': key },
    data: body,
  })
  expect(doubled.status()).toBe(404)
  const calls = (await (
    await request.get(`${STUB_ORIGIN}/__stub/model-calls`)
  ).json()) as { path: string; credential: boolean }[]
  expect(calls.filter((c) => c.credential).map((c) => c.path)).toEqual([
    '/v1/chat/completions',
    '/v1/chat/completions',
    '/v1/messages',
  ])
  await beat(page, 1500)

  // ── 5 ─────────────────────────────────────────────────────────────────────
  chapter('5 · The refusals table and the pricing statement')
  const refusals = reading.locator('table').first()
  await refusals.scrollIntoViewIfNeeded()
  const rows = [
    ['401', ''],
    ['402', 'selfserve_no_balance'],
    ['403', 'selfserve_model_not_allowed'],
    ['403', 'selfserve_key_quota_exceeded'],
    ['400', 'selfserve_model_unavailable'],
    ['503', 'motir_credit_unavailable'],
    ['429', ''],
    ['405', ''],
    ['404', ''],
  ]
  await expect(refusals.locator('tbody tr')).toHaveCount(rows.length)
  for (const [i, [status, code]] of rows.entries()) {
    const row = refusals.locator('tbody tr').nth(i)
    await expect(row.locator('td').first()).toHaveText(status!)
    if (code) await expect(row).toContainText(code)
  }
  const paymentRow = refusals.locator('tbody tr', {
    hasText: 'selfserve_no_balance',
  })
  await expect(paymentRow.locator(`a[href="${doors[1]}"]`)).toBeVisible()
  await expect(paymentRow.locator(`a[href="${doors[2]}"]`)).toBeVisible()
  await beat(page, 1500)
  const pricing = normalise((await reading.textContent()) ?? '')
  for (const figure of ['5.5%', '$0.80', '$5'])
    expect(pricing).toContain(figure)
  expect(pricing).toMatch(/no markup/i)
  await reading.getByText('5.5%').first().scrollIntoViewIfNeeded()
  await beat(page, 1500)

  // ── 6 ─────────────────────────────────────────────────────────────────────
  chapter('6 · The price table, held, then loaded')
  await setPrices(request, 'mode=recorded&hold=1')
  await page.goto('/docs/model-api')
  await hydrated(page)
  await expect(island(page)).toContainText(t('en', 'modelApiDocs.loading'))
  for (const figure of figures(recorded, changed))
    await expect(main(page)).not.toContainText(figure)
  const log = (await (
    await request.get(`${STUB_ORIGIN}/__stub/selfserve-prices/log`)
  ).json()) as { hits: { origin: string | null }[] }
  expect(log.hits.length).toBeGreaterThan(0)
  expect(log.hits.at(-1)!.origin).toBe(SITE_ORIGIN)
  await beat(page, 1800)
  await request.post(`${STUB_ORIGIN}/__stub/selfserve-prices/release`)
  for (const model of recorded.models) {
    const row = await rowOf(page, model.model)
    if (model.unit === 'token') {
      for (const v of Object.values(model.usdPerMillionTokens))
        expect(row).toContain(usd.format(v as number))
      for (const w of model.windows) {
        const text = await rowOf(page, w.days[0]!)
        expect(text).toContain(
          `${clock(w.startMinute)}–${clock(w.endMinute)} UTC`,
        )
        for (const v of Object.values(w.usdPerMillionTokens))
          expect(text).toContain(usd.format(v as number))
      }
    } else {
      expect(row).toContain(usd.format(model.usdPerUnit))
      expect(row).toContain(model.variant)
      expect(row).toContain(model.unit)
    }
  }
  await island(page).scrollIntoViewIfNeeded()
  await beat(page, 2000)

  // ── 7 ─────────────────────────────────────────────────────────────────────
  chapter('7 · A changed price shows on reload, with no rebuild')
  await setPrices(request, 'mode=changed')
  await page.reload()
  await hydrated(page)
  const changedBeta = changed.models[1]!.usdPerMillionTokens.input
  const recordedBeta = recorded.models[1]!.usdPerMillionTokens.input
  expect(await rowOf(page, changed.models[1]!.model)).toContain(
    usd.format(changedBeta),
  )
  expect(await rowOf(page, changed.models[1]!.model)).not.toContain(
    `${usd.format(recordedBeta)} `,
  )
  await beat(page, 2000)

  // ── 8 ─────────────────────────────────────────────────────────────────────
  chapter('8 · When prices cannot be read, the page says so and nothing else')
  for (const mode of [
    'unavailable',
    'rate-limited',
    'empty',
    'unknown-version',
  ]) {
    await setPrices(request, `mode=${mode}`)
    await page.reload()
    await hydrated(page)
    await expect(island(page)).toContainText(
      t('en', 'modelApiDocs.unavailable'),
    )
    await expect(main(page)).toContainText('5.5%')
    for (const figure of figures(recorded, changed))
      await expect(main(page)).not.toContainText(figure)
    await beat(page, 1200)
  }

  // ── 9 ─────────────────────────────────────────────────────────────────────
  chapter('9 · /legal lists the terms, and the terms open')
  await page.goto('/legal')
  const termsLink = main(page).locator('a[href="/legal/api-terms"]')
  await expect(termsLink).toHaveCount(1)
  await beat(page)
  await termsLink.click()
  await expect(page).toHaveURL(`${SITE_ORIGIN}/legal/api-terms`)
  await expect(page.locator('h1')).toHaveCount(1)
  await expect(page.locator('h1')).toHaveText(/\S/)
  const version = main(page).getByText(/^Version \d+\.\d+\.\d+ · /)
  await expect(version).toContainText('in effect from')
  await expect(version).not.toContainText('not yet in effect')
  await expect(
    main(page).locator('a[href$="/docs/model-api"]').first(),
  ).toBeVisible()
  await beat(page, 2000)

  // ── 10 ────────────────────────────────────────────────────────────────────
  chapter('10 · The four corrected documents, each at its own version')
  for (const slug of [
    'privacy',
    'cookies',
    'model-providers',
    'subprocessors',
  ]) {
    const source = readFileSync(
      join(process.cwd(), 'content', 'legal', `${slug}.md`),
      'utf8',
    )
    const title = /^title:\s*(.+)$/m.exec(source)![1]!.trim()
    const versionOf = /^version:\s*(\S+)/m.exec(source)![1]!
    const response = await page.goto(`/legal/${slug}`)
    expect(response?.status()).toBe(200)
    await expect(page.locator('h1')).toHaveText(title)
    await expect(
      main(page).getByText(
        new RegExp(
          `^Version ${versionOf.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} · `,
        ),
      ),
    ).toBeVisible()
    await beat(page, 1500)
  }
})
