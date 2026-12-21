import { screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from '@/tests/helpers/withCopy'
import { ModelApiPriceTableIsland } from '@/app/_components/modelApi/ModelApiPriceTable'
import { englishCopy } from '@/lib/copy'

vi.mock('@/lib/aiOrigin', () => ({ AI_ORIGIN: 'https://ai.example' }))

const words = englishCopy.modelApiDocs
const tokens = { input: 1.25, output: 2.5, cacheRead: 0.125, cacheWrite: 1.5 }

const answer = {
  version: 1,
  currency: 'USD',
  models: [
    {
      model: 'zq-token-model',
      provider: 'zq-provider',
      unit: 'token',
      usdPerMillionTokens: tokens,
      windows: [
        {
          days: ['monday'],
          startMinute: 60,
          endMinute: 150,
          usdPerMillionTokens: {
            input: 0.5,
            output: 1,
            cacheRead: 0.25,
            cacheWrite: 0.75,
          },
        },
        {
          days: ['sunday'],
          startMinute: null,
          endMinute: null,
          usdPerMillionTokens: tokens,
        },
      ],
    },
    {
      model: 'zq-unit-model',
      provider: null,
      unit: 'image',
      variant: 'standard',
      usdPerUnit: 0.000004,
    },
  ],
}

function stub(respond: () => Promise<Response>) {
  vi.stubGlobal('fetch', vi.fn(respond))
}

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn())
})
afterEach(() => {
  vi.unstubAllGlobals()
})

describe('ModelApiPriceTableIsland', () => {
  it('says the prices are loading while the read is in flight, with no figure', () => {
    stub(() => new Promise<Response>(() => {}))
    render(<ModelApiPriceTableIsland />)
    expect(screen.getByText(words.loading)).toBeTruthy()
    expect(document.body.textContent).not.toMatch(/\$/)
  })

  it('renders every listed model at the price the answer carries', async () => {
    stub(async () => new Response(JSON.stringify(answer), { status: 200 }))
    render(<ModelApiPriceTableIsland />)
    await waitFor(() => expect(screen.getByRole('table')).toBeTruthy())

    for (const header of [
      words.columnModel,
      words.columnInput,
      words.columnOutput,
      words.columnCacheRead,
      words.columnCacheWrite,
      words.columnHourlyWindow,
      words.columnPerUnit,
    ]) {
      expect(screen.getByRole('columnheader', { name: header })).toBeTruthy()
    }
    const text = screen.getByRole('table').textContent ?? ''
    expect(text).toContain('zq-token-model')
    expect(text).toContain('zq-provider')
    expect(text).toContain(`$1.25 ${words.unitPerMillionTokens}`)
    expect(text).toContain(`$2.50 ${words.unitPerMillionTokens}`)
    expect(text).toContain(`$0.125 ${words.unitPerMillionTokens}`)
    expect(text).toContain(`$1.50 ${words.unitPerMillionTokens}`)
    // An hourly window, its days and its UTC range; the all-day one has no range.
    expect(text).toContain('monday 01:00–02:30 UTC')
    expect(text).toContain('$0.50 ' + words.unitPerMillionTokens)
    // A unit model: its per-unit price, variant and unit as sent, and no provider.
    expect(text).toContain('zq-unit-model')
    expect(text).toContain(`$0.000004 ${words.unitPerUnit} · standard image`)
    expect(screen.getAllByRole('row')).toHaveLength(1 + 1 + 2 + 1)
  })

  it.each([
    ['a 429', () => new Response('{}', { status: 429 })],
    ['a 500', () => new Response('{}', { status: 500 })],
    [
      'an empty list',
      () =>
        new Response(JSON.stringify({ ...answer, models: [] }), {
          status: 200,
        }),
    ],
    [
      'an unknown version',
      () =>
        new Response(JSON.stringify({ ...answer, version: 9 }), {
          status: 200,
        }),
    ],
  ])('shows only the plain note for %s', async (_name, response) => {
    stub(async () => response())
    render(<ModelApiPriceTableIsland />)
    await waitFor(() =>
      expect(screen.getByRole('status').textContent).toBe(words.unavailable),
    )
    expect(screen.queryByRole('table')).toBeNull()
    expect(document.body.textContent).not.toMatch(/\$/)
  })

  it('shows the plain note when the network fails', async () => {
    stub(async () => {
      throw new Error('offline')
    })
    render(<ModelApiPriceTableIsland />)
    await waitFor(() =>
      expect(screen.getByRole('status').textContent).toBe(words.unavailable),
    )
  })

  it('adds no English-marked region', async () => {
    stub(async () => new Response(JSON.stringify(answer), { status: 200 }))
    const { container } = render(<ModelApiPriceTableIsland />)
    await waitFor(() => expect(screen.getByRole('table')).toBeTruthy())
    expect(container.querySelector('[lang="en"]')).toBeNull()
  })

  it('aborts its read when it unmounts', async () => {
    let signal: AbortSignal | null | undefined
    stub(async () => new Promise<Response>(() => {}))
    vi.stubGlobal(
      'fetch',
      vi.fn((_url: string, init?: RequestInit) => {
        signal = init?.signal
        return new Promise<Response>(() => {})
      }),
    )
    const { unmount } = render(<ModelApiPriceTableIsland />)
    unmount()
    expect(signal?.aborted).toBe(true)
  })
})
