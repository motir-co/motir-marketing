import { writeFileSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { SITE_ORIGIN, STUB_ORIGIN } from '../stub/origin'
import { t } from '../support/catalogue'
import {
  expectGroups,
  fill,
  island,
  listed,
  LISTED,
  model,
  rates,
  setPrices,
  usd,
  words,
} from '../support/modelList'

/*
 * ⚠️ THE ACCEPTANCE WALK FOR motir.co/models (MOTIR-13674) — Story MOTIR-13667,
 * PACED FOR A PERSON TO WATCH.
 *
 * ONE test, ONE page, so the run yields ONE video: a visitor follows the site's
 * link to Motir Gateway, finds a model by provider, search and filter, reads its
 * price, sees the same models as a table, and goes to get a key. The states a
 * video does not need are in `models.spec.ts`.
 *
 * Every `beat()` is pacing, NOT a wait for state.
 */

const VIEW = { width: 1440, height: 900 }
test.use({ viewport: VIEW, video: { mode: 'on', size: VIEW } })
test.setTimeout(180_000)

const beat = (page: Page, ms = 1_400) => page.waitForTimeout(ms)

/* CHAPTERS ARE MEASURED, NEVER AUTHORED. */
const chapters: { label: string; tSeconds: number }[] = []
let startedAt = 0
const chapter = (label: string) =>
  chapters.push({ label, tSeconds: (Date.now() - startedAt) / 1000 })

test.beforeEach(async ({ request }) => {
  startedAt = Date.now()
  chapters.length = 0
  await setPrices(request, 'mode=models')
})
test.afterEach(async ({ request }, testInfo) => {
  await setPrices(request, 'reset=1')
  writeFileSync(
    testInfo.outputPath('chapters.json'),
    JSON.stringify(chapters, null, 2),
  )
})

const say = (key: string) => words('en', key)

/** A control the visitor uses, brought to where the viewer can see it. */
async function press(page: Page, control: Locator) {
  await control.scrollIntoViewIfNeeded()
  await beat(page, 500)
  await control.click()
}

const EVERY_MODEL: [string, string[]][] = [
  ['Anthropic', ['zq-quill-small', 'zq-quill-large']],
  ['OpenAI', ['zq-atlas', 'zq-canvas']],
  ['Zq Lab', ['zq-index']],
  [say('otherProvider'), ['zq-bare']],
]

test('finding a model and its price on motir.co/models, as Story MOTIR-13667 asks to be accepted', async ({
  page,
}) => {
  const list = island(page)
  const status = list.getByRole('status').first()
  const search = list.getByRole('searchbox', { name: say('searchLabel') })
  const types = list.getByRole('group', { name: say('typeLabel') })
  const rail = list.getByRole('complementary', { name: say('filters') })

  // ── 1 ─────────────────────────────────────────────────────────────────────
  chapter('1 · The site’s Products menu leads to Motir Gateway')
  await page.goto('/')
  await beat(page)
  await page
    .getByRole('banner')
    .getByRole('button', { name: 'Products' })
    .click()
  const link = page.getByRole('banner').locator('a[href="/models"]').first()
  await expect(link).toBeVisible()
  await beat(page)
  await link.click()
  await expect(page).toHaveURL(`${SITE_ORIGIN}/models`)
  await expect(page.locator('h1')).toHaveText(t('en', 'modelsPage.headline'))
  await beat(page, 2_000)

  // ── 2 ─────────────────────────────────────────────────────────────────────
  chapter('2 · Every model under its provider, each with its price')
  await page
    .getByRole('link', { name: t('en', 'modelsPage.seeModels') })
    .click()
  await expectGroups(page, EVERY_MODEL)
  for (const entry of LISTED) {
    const card = model(page, entry.model)
    if (entry.usdPerMillionTokens)
      for (const rate of rates('en', entry.model))
        await expect(card).toContainText(rate)
    else await expect(card).toContainText(usd('en', 0.04))
  }
  await beat(page, 2_200)

  // ── 3 ─────────────────────────────────────────────────────────────────────
  chapter('3 · A search by model ID')
  await search.pressSequentially('quill-large', { delay: 90 })
  await expectGroups(page, [['Anthropic', ['zq-quill-large']]])
  await expect(status).toHaveText('1 of 6 models')
  for (const rate of rates('en', 'zq-quill-large'))
    await expect(model(page, 'zq-quill-large')).toContainText(rate)
  await beat(page, 2_200)
  await search.fill('')
  await expectGroups(page, EVERY_MODEL)

  // ── 4 ─────────────────────────────────────────────────────────────────────
  chapter(
    '4 · One provider, one input type, one kind of model, largest context first',
  )
  const removeChip = (filter: string) =>
    press(
      page,
      list.getByRole('button', { name: fill(say('removeFilter'), { filter }) }),
    )
  await press(page, rail.getByText('OpenAI', { exact: true }))
  await expectGroups(page, [EVERY_MODEL[1]!])
  await beat(page)
  await removeChip('OpenAI')
  await expectGroups(page, EVERY_MODEL)
  await press(
    page,
    rail.getByText(say('modalities.image'), { exact: true }).first(),
  )
  await expectGroups(page, [['Anthropic', EVERY_MODEL[0]![1]]])
  await expect(status).toHaveText('2 of 6 models')
  await beat(page)
  await removeChip(
    fill(say('chipInputType'), { type: say('modalities.image') }),
  )
  await expectGroups(page, EVERY_MODEL)
  const text = types.getByRole('button', { name: /^Text/ })
  await press(page, text)
  await expect(text).toHaveAttribute('aria-pressed', 'true')
  await expect(status).toHaveText('3 of 6 models')
  await beat(page)
  await list.getByRole('combobox').click()
  await beat(page, 700)
  await page.getByRole('option', { name: say('sortContext') }).click()
  // The largest context first, still under each provider.
  await expectGroups(page, [
    ['Anthropic', ['zq-quill-large', 'zq-quill-small']],
    ['OpenAI', ['zq-atlas']],
  ])
  await beat(page, 1_800)

  // ── 5 ─────────────────────────────────────────────────────────────────────
  chapter('5 · A scheduled price, opened')
  const atlas = model(page, 'zq-atlas')
  await expect(atlas).toContainText(say('changesAtHours'))
  await press(
    page,
    atlas.getByRole('button', {
      name: fill(say('allPricesFor'), {
        model: listed('zq-atlas').displayName!,
      }),
    }),
  )
  const hours = atlas.getByRole('row', { name: /01:00–08:30 UTC/ })
  await expect(hours).toContainText(usd('en', 2.5))
  await expect(hours).toContainText(usd('en', 20))
  await atlas.getByRole('region').scrollIntoViewIfNeeded()
  await beat(page, 2_200)

  // ── 6 ─────────────────────────────────────────────────────────────────────
  chapter('6 · The same models as a table, kept over a reload')
  const asTable = async () => {
    await expect(
      list.getByRole('region', {
        name: fill(say('tableRegion'), { provider: 'Anthropic' }),
      }),
    ).toBeVisible()
    await expectGroups(page, [
      ['Anthropic', ['zq-quill-large', 'zq-quill-small']],
      ['OpenAI', ['zq-atlas']],
    ])
    await expect(status).toHaveText('3 of 6 models')
  }
  await press(page, list.getByRole('button', { name: say('viewTable') }))
  await asTable()
  await expect(page).toHaveURL(/view=table/)
  await beat(page, 2_000)
  await page.reload()
  await asTable()
  await expect(text).toHaveAttribute('aria-pressed', 'true')
  await list.scrollIntoViewIfNeeded()
  await beat(page, 1_800)

  // ── 7 ─────────────────────────────────────────────────────────────────────
  chapter('7 · Nothing matches, and one press brings every model back')
  await search.pressSequentially('no such model', { delay: 60 })
  await expect(list.getByText(say('noMatchTitle'))).toBeVisible()
  await expectGroups(page, [])
  await beat(page, 1_800)
  await list
    .getByRole('button', { name: say('clearFilters') })
    .last()
    .click()
  await expect(status).toHaveText('6 models')
  await expect(list.locator('[data-model]')).toHaveCount(6)
  await beat(page, 1_800)

  // ── 8 ─────────────────────────────────────────────────────────────────────
  chapter('8 · Get an API key opens the gateway’s website')
  const key = page
    .getByRole('main')
    .getByRole('link', { name: t('en', 'modelsPage.getKey') })
    .first()
  await expect(key).toHaveAttribute('href', `${STUB_ORIGIN}/keys`)
  await press(page, key)
  await expect(page).toHaveURL(`${STUB_ORIGIN}/keys`)
  await beat(page, 1_800)
})
