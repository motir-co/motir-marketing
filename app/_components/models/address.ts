import {
  CONTEXT_STOPS,
  PRICE_STOPS,
  SORTS,
  VIEWS,
  type Ask,
  type Filters,
} from './catalogue'

/*
 * THE MODEL LIST IN THE PAGE'S ADDRESS (MOTIR-13671): the search, filters, sort,
 * type and view, so a filtered list survives a reload and can be shared.
 *
 * A value at rest is left out, so the plain page stays `/models`. A sort, view
 * or stop the page does not have is ignored; a provider or a type is kept even
 * when the list has none, because the list, not the address, says which exist.
 */
const KEYS = {
  q: 'q',
  type: 'type',
  inputs: 'input',
  providers: 'provider',
  context: 'context',
  inputPrice: 'input-price',
  outputPrice: 'output-price',
  sort: 'sort',
  view: 'view',
} as const

const oneOf = <T extends string>(all: readonly T[], value: string | null) =>
  all.find((item) => item === value) ?? all[0]!

const stopOf = (stops: readonly number[], value: string | null) =>
  stops.find((stop) => String(stop) === value) ?? null

const named = (params: URLSearchParams, key: string) => [
  ...new Set(params.getAll(key).filter((value) => value !== '')),
]

export function readAsk(search: string): Ask {
  const params = new URLSearchParams(search)
  const get = (key: keyof typeof KEYS) => params.get(KEYS[key])
  const filters: Filters = {
    inputs: named(params, KEYS.inputs),
    providers: named(params, KEYS.providers),
    context: stopOf(CONTEXT_STOPS, get('context')),
    inputPrice: stopOf(PRICE_STOPS, get('inputPrice')),
    outputPrice: stopOf(PRICE_STOPS, get('outputPrice')),
  }
  return {
    q: get('q') ?? '',
    type: get('type') || null,
    filters,
    sort: oneOf(SORTS, get('sort')),
    view: oneOf(VIEWS, get('view')),
  }
}

/** `search` with the ask written over it; anything not the list's own stays. */
export function writeAsk(search: string, ask: Ask): string {
  const params = new URLSearchParams(search)
  for (const key of Object.values(KEYS)) params.delete(key)
  const put = (key: keyof typeof KEYS, value: string | number | null) => {
    if (value !== null && value !== '') params.append(KEYS[key], String(value))
  }
  put('q', ask.q)
  put('type', ask.type)
  for (const value of ask.filters.inputs) put('inputs', value)
  for (const value of ask.filters.providers) put('providers', value)
  put('context', ask.filters.context)
  put('inputPrice', ask.filters.inputPrice)
  put('outputPrice', ask.filters.outputPrice)
  put('sort', ask.sort === SORTS[0] ? null : ask.sort)
  put('view', ask.view === VIEWS[0] ? null : ask.view)
  const written = params.toString()
  return written === '' ? '' : `?${written}`
}
