import { describe, expect, it } from 'vitest'
import { readAsk, writeAsk } from '@/app/_components/models/address'
import { DEFAULT_ASK, type Ask } from '@/app/_components/models/catalogue'

const FULL: Ask = {
  q: 'zq large',
  type: 'text',
  filters: {
    inputs: ['text', 'image'],
    providers: ['openai', 'zq&lab'],
    context: 128_000,
    inputPrice: 0,
    outputPrice: 2.5,
  },
  sort: 'price',
  view: 'table',
}

describe('the list in the address', () => {
  it('is nothing at rest, and reads back to rest', () => {
    expect(writeAsk('', DEFAULT_ASK)).toBe('')
    expect(readAsk('')).toEqual(DEFAULT_ASK)
  })

  it('reads back what it wrote, whole', () => {
    expect(readAsk(writeAsk('', FULL))).toEqual(FULL)
  })

  it('leaves what is not its own in place, and replaces what is', () => {
    expect(writeAsk('?utm_source=zq&q=old&sort=price', DEFAULT_ASK)).toBe(
      '?utm_source=zq',
    )
  })

  it('ignores a value the page does not have', () => {
    expect(
      readAsk('?sort=zq&view=zq&context=5&input-price=-1&type=&provider='),
    ).toEqual(DEFAULT_ASK)
  })

  it('keeps a provider, input or type the page does not know, once', () => {
    const ask = readAsk('?provider=zq&provider=zq&input=zq&type=zq')
    expect(ask.filters).toMatchObject({ providers: ['zq'], inputs: ['zq'] })
    expect(ask.type).toBe('zq')
  })
})
