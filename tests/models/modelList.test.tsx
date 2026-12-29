import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, type CopyOptions } from '@/tests/helpers/withCopy'
import { ADDRESS_MS, ModelList } from '@/app/_components/models/ModelList'
import { COPIED_MS } from '@/app/_components/models/parts'
import { englishCopy, format, getCopy } from '@/lib/copy'
import { answer, ENTRIES } from './fixture'

vi.mock('@/lib/aiOrigin', () => ({ AI_ORIGIN: 'https://ai.example' }))

/*
 * THE MODEL LIST AS A VISITOR USES IT (MOTIR-13671), over the fixture's list.
 * jsdom has no width, so the screen is narrow unless a test says otherwise.
 */
const words = englishCopy.modelsPage.list

const json = (body: unknown, status = 200) =>
  Promise.resolve(new Response(JSON.stringify(body), { status }))
const read = vi.fn<() => Promise<Response>>()

let width: { matches: boolean; tell: Set<() => void> }
function screenIs(wide: boolean) {
  width = { matches: wide, tell: new Set() }
  vi.stubGlobal('matchMedia', () => ({
    get matches() {
      return width.matches
    },
    addEventListener: (_: string, tell: () => void) => width.tell.add(tell),
    removeEventListener: (_: string, tell: () => void) =>
      width.tell.delete(tell),
  }))
}

beforeEach(() => {
  read.mockReset().mockImplementation(() => json(answer()))
  vi.stubGlobal('fetch', read)
  Element.prototype.scrollIntoView = vi.fn()
  screenIs(false)
  window.history.replaceState(null, '', '/models')
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

async function open({
  search = '',
  wide = false,
  ...page
}: CopyOptions & { search?: string; wide?: boolean } = {}) {
  screenIs(wide)
  window.history.replaceState(null, '', `/models${search}`)
  const list = (page.messages ?? englishCopy).modelsPage.list
  const view = render(<ModelList words={list} />, page)
  await waitFor(() =>
    expect(screen.queryByText(list.loading)).not.toBeInTheDocument(),
  )
  return { ...view, user: userEvent.setup() }
}

const shown = () =>
  [...document.querySelectorAll('[data-model]')].map((el) =>
    el.getAttribute('data-model'),
  )
const card = (id: string) =>
  within(document.querySelector<HTMLElement>(`[data-model="${id}"]`)!)
const textOf = (id: string) =>
  document.querySelector(`[data-model="${id}"]`)!.textContent
const button = (name: string | RegExp) => screen.getByRole('button', { name })
const typeButton = (name: string) =>
  within(screen.getByRole('group', { name: words.typeLabel })).getByRole(
    'button',
    { name: new RegExp(`^${name} ?\\d`) },
  )

describe('reading the list', () => {
  it('says it is loading, with no model and no price', () => {
    read.mockReturnValue(new Promise(() => {}))
    render(<ModelList words={words} />)
    expect(screen.getByRole('status')).toHaveTextContent(words.loading)
    expect(document.body.textContent).not.toMatch(/\$/)
  })

  it('says when it cannot be read, with no filter, and reads again on request', async () => {
    read.mockReturnValueOnce(json({}, 500))
    const { user } = await open()
    expect(screen.getByText(words.unavailableTitle)).toBeInTheDocument()
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument()
    await user.click(button(words.tryAgain))
    await waitFor(() => expect(shown()).toHaveLength(6))
    expect(read).toHaveBeenCalledTimes(2)
  })

  it('leaves an answer that comes after the page is gone alone', async () => {
    let answerNow!: (r: Response) => void
    read.mockReturnValue(new Promise((done) => (answerNow = done)))
    const { unmount } = render(<ModelList words={words} />)
    unmount()
    await act(async () => answerNow(new Response(JSON.stringify(answer()))))
    expect(shown()).toEqual([])
  })
})

describe('a model’s card', () => {
  it('says its facts and its price', async () => {
    await open()
    expect(textOf('zq-large')).toContain('ZQ Large')
    for (const fact of [
      'by OpenAI',
      'Released Nov 9, 2026',
      '1.05M context',
      '$4 / 1M input tokens',
      '$20 / 1M output tokens',
      words.changesAtHours,
    ])
      expect(textOf('zq-large')).toContain(fact)
  })

  it('shows the lowest price of several variants, a free model, and a unit as sent', async () => {
    await open()
    expect(textOf('zq-paint')).toContain('From $0.02 per image')
    expect(textOf('zq-guard')).toContain(words.free)
    expect(textOf('zq-song')).toContain('$1.50 per zq-bar')
    expect(textOf('zq-song')).toContain('zq-score')
  })

  it('leaves out what the list does not give, and never writes a dash', async () => {
    await open()
    expect(textOf('zq-bare')).toBe(
      `Ozq-bare$1 / 1M input tokens·$2 / 1M output tokens${words.allPrices}`,
    )
  })

  it('opens every price, with the scheduled ones by their hours', async () => {
    const { user } = await open()
    const opener = card('zq-large').getByRole('button', { name: /^All prices/ })
    await user.click(opener)
    const prices = card('zq-large').getByRole('region')
    expect(
      within(prices)
        .getAllByRole('row')
        .map((row) => row.textContent),
    ).toEqual([
      'WhenInputOutputCache readCache write',
      'Standard$4$20$0.40$4',
      'Mon–Wed 01:00–08:30 UTC$8$40$0.80$8',
      'Sat, zq-day, all day$2$10$0.20$2',
    ])
    expect(prices).toHaveTextContent(words.scheduledNote)
    await user.click(opener)
    expect(card('zq-large').queryByRole('region')).not.toBeInTheDocument()
  })

  it('opens a unit-priced model’s variants, and has nothing to open for one price', async () => {
    const { user } = await open()
    await user.click(
      card('zq-paint').getByRole('button', { name: /^All prices/ }),
    )
    expect(card('zq-paint').getAllByRole('row')[2]).toHaveTextContent(
      'hd$0.04 per image',
    )
    expect(
      card('zq-song').queryByRole('button', { name: /^All prices/ }),
    ).toBeNull()
  })

  it('calls the only prices of a model without a schedule any time', async () => {
    const { user } = await open()
    await user.click(
      card('zq-small').getByRole('button', { name: /^All prices/ }),
    )
    expect(card('zq-small').getByRole('region')).toHaveTextContent(
      words.anyTime,
    )
  })
})

describe('copying an ID', () => {
  const copyOf = (id: string) =>
    card(id).getByRole('button', { name: format(words.copyId, { id }) })

  it('copies exactly the ID and says so for a moment', async () => {
    await open()
    const writeText = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } })
    vi.useFakeTimers()
    await act(async () => fireEvent.click(copyOf('zq-large')))
    expect(writeText).toHaveBeenCalledWith('zq-large')
    expect(card('zq-large').getByRole('status')).toHaveTextContent(words.copied)
    act(() => vi.advanceTimersByTime(COPIED_MS))
    expect(card('zq-large').getByRole('status')).toBeEmptyDOMElement()
  })

  it.each([
    ['refuses', { writeText: () => Promise.reject(new Error('zq')) }],
    ['is not there', undefined],
  ])('says it failed when the clipboard %s', async (_label, clipboard) => {
    await open()
    vi.stubGlobal('navigator', { ...navigator, clipboard })
    await act(async () => fireEvent.click(copyOf('zq-bare')))
    expect(card('zq-bare').getByRole('status')).toHaveTextContent(
      words.copyFailed,
    )
    fireEvent.blur(copyOf('zq-bare'))
    expect(card('zq-bare').getByRole('status')).toBeEmptyDOMElement()
  })
})

describe('narrowing the list', () => {
  it('searches, keeps the search in the address, and clears it', async () => {
    const { user } = await open()
    await user.type(screen.getByRole('searchbox'), 'large')
    expect(shown()).toEqual(['zq-large'])
    expect(screen.getByText('1 of 6 models')).toBeInTheDocument()
    await waitFor(() => expect(window.location.search).toBe('?q=large'))
    await user.click(button('Remove filter: Search: large'))
    expect(shown()).toHaveLength(6)
    expect(screen.getByText('6 models')).toHaveFocus()
    await waitFor(() => expect(window.location.search).toBe(''))
  })

  it('says when nothing matches, and starts again', async () => {
    const { user } = await open({ search: '?q=nobody&sort=price' })
    expect(screen.getByText(words.noMatchTitle)).toBeInTheDocument()
    await user.click(
      screen.getAllByRole('button', { name: words.clearFilters })[1]!,
    )
    expect(shown()).toHaveLength(6)
    await waitFor(() => expect(window.location.search).toBe('?sort=price'))
  })

  it('shows one type, a strange one too, and all of them again', async () => {
    const { user } = await open()
    await user.click(typeButton('zq-music'))
    expect(shown()).toEqual(['zq-song'])
    expect(typeButton('zq-music')).toHaveAttribute('aria-pressed', 'true')
    await user.click(typeButton(words.typeAll))
    expect(shown()).toHaveLength(6)
  })

  it('reads a shared address, chip by chip', async () => {
    const { user } = await open({
      search:
        '?input=text&provider=openai&context=8000&input-price=5&output-price=25',
    })
    expect(shown()).toEqual(['zq-small', 'zq-large'])
    const chips = [
      'Text input',
      'OpenAI',
      'At least 8K context',
      'Input up to $5',
      'Output up to $25',
    ]
    for (const chip of chips) await user.click(button(`Remove filter: ${chip}`))
    expect(shown()).toHaveLength(6)
  })

  it('names a price of zero as free', async () => {
    await open({ search: '?input-price=0&output-price=0' })
    expect(shown()).toEqual(['zq-guard'])
    expect(button(`Remove filter: ${words.chipInputFree}`)).toBeVisible()
    expect(button(`Remove filter: ${words.chipOutputFree}`)).toBeVisible()
  })

  it('follows the browser’s back button', async () => {
    await open({ search: '?q=large' })
    window.history.replaceState(null, '', '/models')
    fireEvent.popState(window)
    expect(shown()).toHaveLength(6)
  })

  it('writes the address once for a burst of changes, and not after leaving', async () => {
    const { unmount } = await open()
    vi.useFakeTimers()
    const write = vi.spyOn(window.history, 'replaceState')
    for (const value of ['l', 'la', 'lar'])
      fireEvent.change(screen.getByRole('searchbox'), { target: { value } })
    act(() => vi.advanceTimersByTime(ADDRESS_MS))
    expect(write).toHaveBeenCalledTimes(1)
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'x' } })
    unmount()
    vi.advanceTimersByTime(ADDRESS_MS)
    expect(write).toHaveBeenCalledTimes(1)
    write.mockRestore()
  })
})

describe('the filters', () => {
  it('stand beside a wide list and filter as they are set', async () => {
    const { user } = await open({ wide: true })
    const rail = within(
      screen.getByRole('complementary', { name: words.filters }),
    )
    await user.click(rail.getByRole('checkbox', { name: /^Image/ }))
    expect(shown()).toEqual(['zq-large'])
    await user.click(rail.getByRole('checkbox', { name: /^Image/ }))
    await user.click(rail.getByRole('checkbox', { name: /^zq-lab/ }))
    expect(shown()).toHaveLength(2)
    await user.click(rail.getByRole('checkbox', { name: /^zq-lab/ }))

    const context = rail.getByRole('slider', { name: words.contextLength })
    expect(context).toHaveAttribute('aria-valuetext', words.any)
    fireEvent.change(context, { target: { value: '4' } })
    expect(context).toHaveAttribute('aria-valuetext', 'At least 200K')
    expect(shown()).toEqual(['zq-large'])
    fireEvent.change(context, { target: { value: '0' } })

    fireEvent.change(
      rail.getByRole('slider', { name: words.inputPriceLabel }),
      {
        target: { value: '2' },
      },
    )
    expect(shown()).toEqual(['zq-small', 'zq-guard'])
    fireEvent.change(
      rail.getByRole('slider', { name: words.outputPriceLabel }),
      { target: { value: '0' } },
    )
    expect(shown()).toEqual(['zq-guard'])
  })

  it('fold a group away', async () => {
    const { user } = await open({ wide: true })
    await user.click(button(words.providers))
    expect(
      screen.queryByRole('checkbox', { name: /^OpenAI/ }),
    ).not.toBeInTheDocument()
  })

  it('open in a dialog on a narrow screen, and give the focus back', async () => {
    const { user } = await open()
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument()
    await user.click(button(words.filters))
    const dialog = within(screen.getByRole('dialog', { name: words.filters }))
    await user.click(dialog.getByRole('checkbox', { name: /^zq-lab/ }))
    await user.click(dialog.getByRole('button', { name: 'Show 2 models' }))
    await waitFor(() => expect(button('Filters (1)')).toHaveFocus())
    expect(shown()).toHaveLength(2)

    await user.click(button('Filters (1)'))
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: words.clearFilters,
      }),
    )
    await user.click(button('Show 6 models'))
    expect(shown()).toHaveLength(6)
  })

  it('move beside the list when the screen grows', async () => {
    await open()
    act(() => {
      width.matches = true
      width.tell.forEach((tell) => tell())
    })
    expect(screen.getByRole('complementary')).toBeInTheDocument()
  })
})

describe('sort and view', () => {
  it('sort each provider’s models, and keep it in the address', async () => {
    const { user } = await open()
    await user.click(screen.getByRole('combobox', { name: words.sortLabel }))
    await user.click(screen.getByRole('option', { name: words.sortContext }))
    expect(shown().slice(0, 3)).toEqual(['zq-large', 'zq-small', 'zq-paint'])
    await waitFor(() => expect(window.location.search).toBe('?sort=context'))
  })

  it('show the same models as a table, with every price in its column', async () => {
    const { user } = await open()
    await user.click(screen.getByRole('button', { name: words.viewTable }))
    expect(shown()).toHaveLength(6)
    expect(textOf('zq-large')).toBe(
      'ZQ Largezq-largeInput types: TextImageFileOutput types: TextNov 9, 20261.05M$4$20$0.40$4',
    )
    expect(textOf('zq-paint')).toContain('$0.02 per image · standard')
    expect(textOf('zq-song')).toContain('$1.50 per zq-bar')
    expect(screen.getByText('Mon–Wed 01:00–08:30 UTC')).toBeInTheDocument()
    await waitFor(() => expect(window.location.search).toBe('?view=table'))
  })

  it('fold a provider away', async () => {
    const { user } = await open()
    await user.click(button(/^OpenAI/))
    expect(shown()).toEqual(['zq-guard', 'zq-song', 'zq-bare'])
  })
})

describe('an image model that also charges for the images sent in', () => {
  const rate = (variant: string, usdPerUnit: number) => ({
    ...ENTRIES.find((entry) => entry.model === 'zq-paint')!,
    model: 'zq-edit',
    displayName: 'ZQ Edit',
    variant,
    usdPerUnit,
  })
  const list = (...rates: ReturnType<typeof rate>[]) =>
    read.mockImplementation(() => json(answer(rates)))
  const SAME = [rate('1k', 0.03), rate('2k', 0.03), rate('input', 0.002)]

  it('has the price of an image it makes on its card', async () => {
    list(...SAME)
    await open()
    expect(textOf('zq-edit')).toContain('·$0.03 per image')
    expect(textOf('zq-edit')).not.toContain('0.002')
  })

  it('says "From" the lowest image it makes when those differ', async () => {
    list(rate('input', 0.002), rate('2k', 0.06), rate('1k', 0.03))
    await open()
    expect(textOf('zq-edit')).toContain('From $0.03 per image')
  })

  it('names an input image as one when that is its only price', async () => {
    list(rate('input', 0.002))
    await open()
    expect(textOf('zq-edit')).toContain('$0.002 per input image')
  })

  it.each([
    ['en', '$0.002 per input image'],
    ['de', '0,002\u00a0$ pro Eingabebild'],
  ] as const)(
    'says which price is for an image sent in, in %s',
    async (locale, price) => {
      list(...SAME)
      const messages = await getCopy(locale)
      const { input, allPrices, viewTable } = messages.modelsPage.list
      const { user } = await open({ locale, messages })
      await user.click(
        card('zq-edit').getByRole('button', {
          name: new RegExp(`^${allPrices}`),
        }),
      )
      expect(card('zq-edit').getAllByRole('row').at(-1)!.textContent).toBe(
        `${input}${price}`,
      )
      await user.click(screen.getByRole('button', { name: viewTable }))
      expect(textOf('zq-edit')).toMatch(
        new RegExp(`${price.replace('$', '\\$')}$`),
      )
    },
  )
})

describe('in another language', () => {
  it('says everything but the list’s own names in it', async () => {
    const messages = await getCopy('de')
    await open({ locale: 'de', messages })
    const text = textOf('zq-large')!
    expect(text).toContain('ZQ Large')
    expect(text).toMatch(/4\s\$ \/ 1 Mio\. Eingabe-Tokens/)
    expect(screen.getByText('6 Modelle')).toBeInTheDocument()
  })
})

it('lists a model it has never heard of with no change to the page', async () => {
  read.mockImplementation(() =>
    json(
      answer([...ENTRIES, { ...ENTRIES[1], model: 'zq-new', provider: 'zz' }]),
    ),
  )
  await open()
  expect(shown()).toContain('zq-new')
  expect(screen.getByRole('region', { name: 'zz' })).toBeInTheDocument()
})
