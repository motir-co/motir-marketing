import { describe, expect, it } from 'vitest'
import {
  DEFAULT_ASK,
  filterCount,
  groupsOf,
  inputChoices,
  matchesOf,
  modelsOf,
  NO_FILTERS,
  providerChoices,
  typeChoices,
  type Ask,
  type Filters,
  type Sort,
} from '@/app/_components/models/catalogue'
import { entries } from './fixture'

const models = modelsOf(entries())
const ids = (list: readonly { id: string }[]) => list.map((m) => m.id)
const kept = (ask: Partial<Ask>) =>
  ids(matchesOf(models, { ...DEFAULT_ASK, ...ask }).models)
const filtered = (filters: Partial<Filters>) =>
  kept({ filters: { ...NO_FILTERS, ...filters } })

describe('modelsOf', () => {
  it('makes one model of one id, with every variant’s price', () => {
    expect(ids(models)).toEqual([
      'zq-large',
      'zq-small',
      'zq-paint',
      'zq-guard',
      'zq-song',
      'zq-bare',
    ])
    expect(models[2]!.units).toEqual([
      { unit: 'image', variant: 'standard', usd: 0.02 },
      { unit: 'image', variant: 'hd', usd: 0.04 },
    ])
  })

  it('puts the input types in the page’s order and keeps a strange type as sent', () => {
    expect(models[0]!.inputs).toEqual(['text', 'image', 'file'])
    expect(models[0]!.type).toBe('text')
    expect(models[4]!.type).toBe('zq-music')
    expect(models[5]!.type).toBeNull()
  })
})

describe('matchesOf', () => {
  it.each([
    ['its id', 'zq-large', ['zq-large']],
    ['its name, in any case', ' zq LARGE ', ['zq-large']],
    ['its provider’s name', 'OpenAI', ['zq-large', 'zq-small', 'zq-paint']],
    ['its provider as the list sends it', 'zq-lab', ['zq-guard', 'zq-song']],
    ['nothing', 'nobody', []],
  ])('finds a model by %s', (_label, q, found) => {
    expect(kept({ q })).toEqual(found)
  })

  it('keeps a model that accepts every chosen input type', () => {
    expect(filtered({ inputs: ['text', 'image'] })).toEqual(['zq-large'])
  })

  it('keeps a model from any chosen provider', () => {
    expect(filtered({ providers: ['zq-lab'] })).toEqual(['zq-guard', 'zq-song'])
    expect(filtered({ providers: ['zq-lab', 'openai'] })).toHaveLength(5)
  })

  it('keeps contexts at least as long, and never one the list does not give', () => {
    expect(filtered({ context: 128_000 })).toEqual(['zq-large', 'zq-small'])
    expect(filtered({ context: 200_000 })).toEqual(['zq-large'])
  })

  it('keeps token prices at most as high, a free model at zero', () => {
    expect(filtered({ inputPrice: 0 })).toEqual(['zq-guard'])
    expect(filtered({ inputPrice: 0.5 })).toEqual(['zq-small', 'zq-guard'])
    expect(filtered({ outputPrice: 2.5 })).toEqual([
      'zq-small',
      'zq-guard',
      'zq-bare',
    ])
  })

  it('counts every type before the chosen one narrows the list', () => {
    const matches = matchesOf(models, { ...DEFAULT_ASK, type: 'image' })
    expect(ids(matches.models)).toEqual(['zq-paint'])
    expect(matches.ofAnyType).toHaveLength(6)
  })
})

describe('groupsOf', () => {
  it('groups by provider name, the models without one last', () => {
    expect(groupsOf(models, 'newest').map((g) => g.provider)).toEqual([
      'openai',
      'zq-lab',
      null,
    ])
    expect(
      groupsOf([...models].reverse(), 'newest').map((g) => g.provider),
    ).toEqual(['openai', 'zq-lab', null])
  })

  it.each<[Sort, string[]]>([
    ['newest', ['zq-small', 'zq-large', 'zq-paint']],
    ['price', ['zq-small', 'zq-large', 'zq-paint']],
    ['context', ['zq-large', 'zq-small', 'zq-paint']],
  ])(
    'orders each group by %s, a model without the fact last',
    (sort, order) => {
      expect(ids(groupsOf(models, sort)[0]!.models)).toEqual(order)
      expect(ids(groupsOf([...models].reverse(), sort)[0]!.models)).toEqual(
        order,
      )
    },
  )

  it('orders two models without the fact by their ids', () => {
    expect(ids(groupsOf(models, 'context')[1]!.models)).toEqual([
      'zq-guard',
      'zq-song',
    ])
  })
})

describe('the choices', () => {
  it('come from the list, the known names first, a strange one after them', () => {
    expect(inputChoices(models)).toEqual([
      { value: 'text', count: 3 },
      { value: 'image', count: 1 },
      { value: 'file', count: 1 },
      { value: 'zq-score', count: 1 },
    ])
    expect(providerChoices(models)).toEqual([
      { value: 'openai', count: 3 },
      { value: 'zq-lab', count: 2 },
    ])
  })

  it('list every type, counted over the models that match', () => {
    expect(typeChoices(models, [models[0]!])).toEqual([
      { value: 'text', count: 1 },
      { value: 'image', count: 0 },
      { value: 'moderation', count: 0 },
      { value: 'zq-music', count: 0 },
    ])
  })

  it('count each filter that is set', () => {
    expect(filterCount(NO_FILTERS)).toBe(0)
    expect(
      filterCount({
        inputs: ['text', 'image'],
        providers: ['openai'],
        context: 8_000,
        inputPrice: 0,
        outputPrice: null,
      }),
    ).toBe(5)
  })
})
