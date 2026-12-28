import { expect, test } from '@playwright/test'
import {
  expectGroups,
  fill,
  island,
  LISTED,
  model,
  rates,
  setPrices,
  usd,
  words,
} from '../support/modelList'

/*
 * THE STATES OF /models THE ACCEPTANCE VIDEO LEAVES OUT (MOTIR-13674): a model
 * the list says almost nothing about, a list that cannot be read, and the page
 * in another language on a narrow screen. The walk itself is
 * `acceptance-models.spec.ts`.
 */

test.describe.configure({ mode: 'serial' })
test.beforeEach(({ request }) => setPrices(request, 'mode=models'))
test.afterEach(({ request }) => setPrices(request, 'reset=1'))

const say = (key: string) => words('en', key)

test('a model with only an ID and a price shows both, and no empty or invented fact', async ({
  page,
}) => {
  await page.goto('/models')
  const bare = model(page, 'zq-bare')
  await expect(bare.getByRole('heading')).toHaveText(/zq-bare$/)
  // The line of facts, whole: a separator stands between facts and never alone.
  await expect(bare.getByRole('listitem')).toHaveText([
    `${fill(say('by'), { provider: say('otherProvider') })}·`,
    `${rates('en', 'zq-bare')[0]!}·`,
    rates('en', 'zq-bare')[1]!,
  ])
  await expect(bare).not.toContainText(/unknown|undefined|null|NaN|—/i)
  await expect(bare.locator('time')).toHaveCount(0)
})

test('a list that cannot be read is said, with no price, and can be read again', async ({
  page,
  request,
}) => {
  await setPrices(request, 'mode=unavailable')
  await page.goto('/models')
  const list = island(page)
  await expect(list.getByText(say('unavailableTitle'))).toBeVisible()
  await expect(list).not.toContainText('$')
  await expect(list.locator('[data-model]')).toHaveCount(0)
  await expect(list.getByRole('searchbox')).toHaveCount(0)
  await setPrices(request, 'mode=models')
  await list.getByRole('button', { name: say('tryAgain') }).click()
  await expect(model(page, 'zq-quill-large')).toContainText(usd('en', 3))
})

test('in German on a narrow screen the filters open on demand, in German', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const de = (key: string) => words('de', key)
  await page.goto('/de/models')
  await expect(page.locator('html')).toHaveAttribute('lang', 'de')
  const list = island(page)
  await expect(list.locator('[data-model]')).toHaveCount(
    new Set(LISTED.map((entry) => entry.model)).size,
  )
  await expect(
    list.getByRole('searchbox', { name: de('searchLabel') }),
  ).toBeVisible()
  await expect(model(page, 'zq-quill-large')).toContainText(
    rates('de', 'zq-quill-large')[0]!,
  )
  // Nothing on the page is wider than the screen.
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    ),
  ).toBe(0)

  const dialog = page.getByRole('dialog', { name: de('filters') })
  await expect(dialog).toHaveCount(0)
  await expect(page.getByRole('checkbox')).toHaveCount(0)
  await list.getByRole('button', { name: de('filters'), exact: true }).click()
  await expect(dialog).toBeVisible()
  await dialog.getByText('Anthropic', { exact: true }).click()
  await dialog.getByRole('button', { name: /2/ }).click()
  await expect(dialog).toHaveCount(0)
  await expectGroups(page, [
    ['Anthropic', ['zq-quill-small', 'zq-quill-large']],
  ])
})
