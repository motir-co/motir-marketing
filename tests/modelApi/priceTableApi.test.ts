import { describe, expect, it, vi } from 'vitest'
import {
  KNOWN_PRICES_VERSION,
  SELF_SERVE_PRICES_PATH,
  fetchModelPrices,
  parseModelPrices,
} from '@/app/_components/modelApi/priceTableApi'

const tokens = { input: 1, output: 2, cacheRead: 0.5, cacheWrite: 1.5 }
const tokenEntry = {
  model: 'zq-token-model',
  provider: 'zq-provider',
  unit: 'token',
  usdPerMillionTokens: tokens,
  windows: [
    {
      days: ['monday', 'tuesday'],
      startMinute: 60,
      endMinute: 120,
      usdPerMillionTokens: tokens,
    },
    {
      days: ['sunday'],
      startMinute: null,
      endMinute: null,
      usdPerMillionTokens: tokens,
    },
  ],
}
/** What an answer from before MOTIR-13670 leaves out. */
const noFacts = {
  displayName: null,
  capability: null,
  inputModalities: [],
  outputModalities: [],
  contextWindow: null,
  releasedOn: null,
}
const unitEntry = {
  model: 'zq-unit-model',
  unit: 'image',
  variant: 'standard',
  usdPerUnit: 0.04,
}
const answer = (models: unknown[] = [tokenEntry, unitEntry]) => ({
  version: 1,
  currency: 'USD',
  models,
})

describe('parseModelPrices', () => {
  it('reads a token entry with its provider, four prices and hourly windows', () => {
    const result = parseModelPrices(answer([tokenEntry]))
    expect(result).toEqual({
      kind: 'ok',
      value: [
        {
          kind: 'token',
          model: 'zq-token-model',
          provider: 'zq-provider',
          ...noFacts,
          usdPerMillionTokens: tokens,
          windows: tokenEntry.windows,
        },
      ],
    })
  })

  it('reads a unit entry with its unit, variant and per-unit price, and a missing provider as null', () => {
    expect(parseModelPrices(answer([unitEntry]))).toEqual({
      kind: 'ok',
      value: [
        {
          kind: 'unit',
          model: 'zq-unit-model',
          provider: null,
          ...noFacts,
          unit: 'image',
          variant: 'standard',
          usdPerUnit: 0.04,
        },
      ],
    })
  })

  it('reads what the list says about a model, whatever names it uses', () => {
    const facts = {
      displayName: 'ZQ Model',
      capability: 'zq-capability',
      inputModalities: ['text', 'zq-kind'],
      outputModalities: ['text'],
      contextWindow: 128000,
      releasedOn: '2026-12-21',
    }
    const result = parseModelPrices(
      answer([
        { ...tokenEntry, ...facts },
        { ...unitEntry, ...facts },
      ]),
    )
    expect(result.kind === 'ok' && result.value).toEqual([
      expect.objectContaining(facts),
      expect.objectContaining(facts),
    ])
  })

  it.each([
    ['nulls', null],
    ['another shape', { zq: 1 }],
    ['an empty text', ''],
    ['a number below one', 0],
    ['a date that is none', '2026-13-45'],
    ['a list of other things', [1, null, '']],
  ])('keeps the price of a model whose facts are %s', (_label, value) => {
    const result = parseModelPrices(
      answer([
        {
          ...tokenEntry,
          displayName: typeof value === 'string' ? '' : value,
          capability: typeof value === 'string' ? '' : value,
          inputModalities: value,
          outputModalities: value,
          contextWindow: value,
          releasedOn: value,
        },
      ]),
    )
    expect(result.kind === 'ok' && result.value).toEqual([
      expect.objectContaining({ ...noFacts, usdPerMillionTokens: tokens }),
    ])
  })

  it('keeps the answer order', () => {
    const result = parseModelPrices(answer([unitEntry, tokenEntry]))
    expect(result.kind === 'ok' && result.value.map((m) => m.model)).toEqual([
      'zq-unit-model',
      'zq-token-model',
    ])
  })

  it.each([
    ['a non-record body', null],
    ['an array body', []],
    ['an unknown version', { ...answer(), version: 2 }],
    ['another currency', { ...answer(), currency: 'EUR' }],
    ['no models', { version: 1, currency: 'USD' }],
    ['a non-array models', { ...answer(), models: {} }],
    ['an empty list', answer([])],
    ['an entry with no model', answer([{ ...unitEntry, model: '' }])],
    [
      'a token entry with a missing price',
      answer([{ ...tokenEntry, usdPerMillionTokens: { input: 1 } }]),
    ],
    [
      'a token entry with no windows array',
      answer([{ ...tokenEntry, windows: undefined }]),
    ],
    [
      'a malformed window',
      answer([{ ...tokenEntry, windows: [{ days: 'monday' }] }]),
    ],
    [
      'a window with a bad minute',
      answer([
        {
          ...tokenEntry,
          windows: [{ ...tokenEntry.windows[0], startMinute: -1 }],
        },
      ]),
    ],
    [
      'a unit entry with no variant',
      answer([{ ...unitEntry, variant: undefined }]),
    ],
    [
      'a unit entry with a negative price',
      answer([{ ...unitEntry, usdPerUnit: -1 }]),
    ],
    ['a non-record entry', answer(['x'])],
    ['one bad entry among good ones', answer([tokenEntry, { model: 'x' }])],
  ])('folds %s to unavailable', (_name, body) => {
    expect(parseModelPrices(body)).toEqual({ kind: 'unavailable' })
  })

  it('knows version 1 only', () => {
    expect(KNOWN_PRICES_VERSION).toBe(1)
  })
})

describe('fetchModelPrices', () => {
  const origin = 'https://ai.example'
  const respond = (status: number, body: unknown) =>
    vi.fn(async () => new Response(JSON.stringify(body), { status }))

  it('sends a credential-free, uncached GET to the prices route', async () => {
    const fetcher = respond(200, answer())
    await fetchModelPrices(fetcher as unknown as typeof fetch, origin)
    expect(fetcher).toHaveBeenCalledWith(`${origin}${SELF_SERVE_PRICES_PATH}`, {
      method: 'GET',
      headers: { accept: 'application/json' },
      credentials: 'omit',
      cache: 'no-store',
      signal: undefined,
    })
    expect(SELF_SERVE_PRICES_PATH).toBe('/v1/public/selfserve/prices')
  })

  it('returns the parsed list on a 200', async () => {
    const result = await fetchModelPrices(
      respond(200, answer()) as unknown as typeof fetch,
      origin,
    )
    expect(result.kind).toBe('ok')
  })

  it('is unavailable for a null origin without calling fetch', async () => {
    const fetcher = respond(200, answer())
    expect(
      await fetchModelPrices(fetcher as unknown as typeof fetch, null),
    ).toEqual({
      kind: 'unavailable',
    })
    expect(fetcher).not.toHaveBeenCalled()
  })

  it.each([404, 429, 500])('is unavailable for a %s', async (status) => {
    expect(
      await fetchModelPrices(
        respond(status, answer()) as unknown as typeof fetch,
        origin,
      ),
    ).toEqual({ kind: 'unavailable' })
  })

  it('is unavailable for a non-JSON answer', async () => {
    const fetcher = vi.fn(async () => new Response('<html>', { status: 200 }))
    expect(
      await fetchModelPrices(fetcher as unknown as typeof fetch, origin),
    ).toEqual({
      kind: 'unavailable',
    })
  })

  it('is unavailable when the network throws', async () => {
    const fetcher = vi.fn(async () => {
      throw new Error('offline')
    })
    expect(
      await fetchModelPrices(fetcher as unknown as typeof fetch, origin),
    ).toEqual({
      kind: 'unavailable',
    })
  })

  it('is unavailable for a body the parser rejects', async () => {
    expect(
      await fetchModelPrices(
        respond(200, answer([])) as unknown as typeof fetch,
        origin,
      ),
    ).toEqual({ kind: 'unavailable' })
  })
})
