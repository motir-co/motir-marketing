import {
  parseModelPrices,
  type ModelPrice,
} from '@/app/_components/modelApi/priceTableApi'

/*
 * A public price list with every shape the page must take (MOTIR-13671): a
 * scheduled price, prices per unit with and without variants, a free model, one
 * with no fact but its price, and names no part of the site knows.
 */

const tokens = (input: number, output: number) => ({
  input,
  output,
  cacheRead: input / 10,
  cacheWrite: input,
})

const base = {
  provider: 'zq-lab',
  displayName: null,
  capability: null,
  inputModalities: null,
  outputModalities: null,
  contextWindow: null,
  releasedOn: null,
}

export const ENTRIES = [
  {
    ...base,
    model: 'zq-large',
    provider: 'openai',
    unit: 'token',
    usdPerMillionTokens: tokens(4, 20),
    windows: [
      {
        days: ['monday', 'tuesday', 'wednesday'],
        startMinute: 60,
        endMinute: 510,
        usdPerMillionTokens: tokens(8, 40),
      },
      {
        days: ['saturday', 'zq-day'],
        startMinute: null,
        endMinute: null,
        usdPerMillionTokens: tokens(2, 10),
      },
    ],
    displayName: 'ZQ Large',
    capability: 'chat',
    inputModalities: ['file', 'text', 'image'],
    outputModalities: ['text'],
    contextWindow: 1_050_000,
    releasedOn: '2026-11-09',
  },
  {
    ...base,
    model: 'zq-small',
    provider: 'openai',
    unit: 'token',
    usdPerMillionTokens: tokens(0.25, 1),
    windows: [],
    displayName: 'ZQ Small',
    capability: 'chat',
    inputModalities: ['text'],
    outputModalities: ['text'],
    contextWindow: 128_000,
    releasedOn: '2026-12-21',
  },
  ...['standard', 'hd'].map((variant, i) => ({
    ...base,
    model: 'zq-paint',
    provider: 'openai',
    unit: 'image',
    variant,
    usdPerUnit: 0.02 * (i + 1),
    displayName: 'ZQ Paint',
    capability: 'image-generation',
    inputModalities: ['text'],
    outputModalities: ['image'],
  })),
  {
    ...base,
    model: 'zq-guard',
    unit: 'free',
    variant: '',
    usdPerUnit: 0,
    capability: 'moderation',
  },
  {
    ...base,
    model: 'zq-song',
    unit: 'zq-bar',
    variant: '',
    usdPerUnit: 1.5,
    displayName: 'ZQ Song',
    capability: 'zq-music',
    inputModalities: ['zq-score'],
  },
  {
    ...base,
    model: 'zq-bare',
    provider: null,
    unit: 'token',
    usdPerMillionTokens: tokens(1, 2),
    windows: [],
  },
]

export const answer = (models: readonly unknown[] = ENTRIES) => ({
  version: 1,
  currency: 'USD',
  models,
})

export function entries(): readonly ModelPrice[] {
  const result = parseModelPrices(answer())
  if (result.kind !== 'ok') throw new Error('the fixture does not parse')
  return result.value
}
