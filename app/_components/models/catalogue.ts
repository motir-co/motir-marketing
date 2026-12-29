import type {
  ModelPrice,
  PriceWindow,
  UsdPerMillionTokens,
} from '../modelApi/priceTableApi'

/*
 * THE MODEL LIST'S OWN ARITHMETIC (MOTIR-13671): one model per card, what the
 * search and the filters keep, how a provider group is ordered. Pure, and it
 * names no model: everything it knows about one comes from the public list.
 *
 * ⚠️ NOTHING HERE MAY DEPEND ON A PROVIDER, A TYPE OR A MODALITY BEING KNOWN.
 * The maps below only turn a name the list sends into a better one; a name they
 * lack is kept as sent, listed, grouped and filterable (the list grows with no
 * change to this site).
 */

/** One price of a model that is not priced per token. */
export interface UnitRate {
  unit: string
  variant: string
  usd: number
}

/**
 * The price of an image sent IN to an image model. The list gives it as one more
 * `image` row, under a variant name it reserves for that: it is never one of the
 * prices of the images the model makes.
 */
export const isInputImage = ({ unit, variant }: UnitRate): boolean =>
  unit === 'image' && variant === 'input'

export interface Model {
  id: string
  /** As the list sends it; null goes in the last group. */
  provider: string | null
  name: string | null
  /** The type tab it belongs to, or null when the list does not say. */
  type: string | null
  inputs: string[]
  outputs: string[]
  context: number | null
  released: string | null
  token: UsdPerMillionTokens | null
  windows: PriceWindow[]
  units: UnitRate[]
}

/** The type tabs in their order, each with the kinds of model it holds. */
const TYPES: Record<string, readonly string[]> = {
  text: ['chat', 'completion'],
  image: ['image-generation'],
  audio: ['text-to-speech', 'speech-to-text'],
  video: ['video-generation'],
  embeddings: ['embedding'],
  moderation: ['moderation'],
  realtime: ['realtime'],
}
const TYPE_ORDER = Object.keys(TYPES)

/** The input and output types in their order; any other comes after them. */
const MODALITY_ORDER = ['text', 'image', 'file', 'audio', 'video']

/** Proper names, in every language. A provider not here reads as sent. */
const PROVIDER_NAMES: Record<string, string> = {
  anthropic: 'Anthropic',
  deepseek: 'DeepSeek',
  moonshotai: 'Moonshot AI',
  openai: 'OpenAI',
  qwen: 'Qwen',
  'z-ai': 'Z.ai',
}

const own = <T>(map: Record<string, T>, key: string): T | undefined =>
  Object.hasOwn(map, key) ? map[key] : undefined

export const providerName = (provider: string): string =>
  own(PROVIDER_NAMES, provider) ?? provider

const typeOf = (capability: string | null): string | null =>
  capability === null
    ? null
    : (TYPE_ORDER.find((type) => TYPES[type]!.includes(capability)) ??
      capability)

/** Known names in `order`, then the others alphabetically. */
function inOrder(names: Iterable<string>, order: readonly string[]): string[] {
  const rank = (name: string) => {
    const at = order.indexOf(name)
    return at === -1 ? order.length : at
  }
  return [...new Set(names)].sort(
    (a, b) => rank(a) - rank(b) || a.localeCompare(b),
  )
}

function start(entry: ModelPrice): Model {
  return {
    id: entry.model,
    provider: entry.provider,
    name: entry.displayName,
    type: typeOf(entry.capability),
    inputs: inOrder(entry.inputModalities, MODALITY_ORDER),
    outputs: inOrder(entry.outputModalities, MODALITY_ORDER),
    context: entry.contextWindow,
    released: entry.releasedOn,
    token: null,
    windows: [],
    units: [],
  }
}

/** One model per id: a model priced in several variants is several entries. */
export function modelsOf(entries: readonly ModelPrice[]): Model[] {
  const byId = new Map<string, Model>()
  for (const entry of entries) {
    const model = byId.get(entry.model) ?? start(entry)
    byId.set(entry.model, model)
    if (entry.kind === 'token') {
      model.token = entry.usdPerMillionTokens
      model.windows = entry.windows
    } else {
      const { unit, variant, usdPerUnit: usd } = entry
      model.units.push({ unit, variant, usd })
    }
  }
  return [...byId.values()]
}

// ── what the visitor asked for ──────────────────────────────────────────────

/** Tokens: the smallest context length kept. */
export const CONTEXT_STOPS = [
  8_000, 32_000, 128_000, 200_000, 400_000, 1_000_000,
] as const
/** US dollars per 1M tokens: the highest price kept. */
export const PRICE_STOPS = [0, 0.1, 0.5, 1, 2.5, 5, 10, 25] as const

export const SORTS = ['newest', 'price', 'context'] as const
export type Sort = (typeof SORTS)[number]
export const VIEWS = ['list', 'table'] as const
export type View = (typeof VIEWS)[number]

export interface Filters {
  /** A model is kept when it accepts EVERY one. */
  inputs: string[]
  /** A model is kept when it is from ANY one. */
  providers: string[]
  /** One of the stops, or null for any. */
  context: number | null
  inputPrice: number | null
  outputPrice: number | null
}

export interface Ask {
  q: string
  type: string | null
  filters: Filters
  sort: Sort
  view: View
}

export const NO_FILTERS: Filters = {
  inputs: [],
  providers: [],
  context: null,
  inputPrice: null,
  outputPrice: null,
}
export const DEFAULT_ASK: Ask = {
  q: '',
  type: null,
  filters: NO_FILTERS,
  sort: 'newest',
  view: 'list',
}

/** How many filters are set, the type and the search apart. */
export const filterCount = (f: Filters): number =>
  f.inputs.length +
  f.providers.length +
  [f.context, f.inputPrice, f.outputPrice].filter((v) => v !== null).length

/** A free model costs nothing per token; one priced per unit has no such price. */
const tokenPrice = (model: Model, side: 'input' | 'output'): number | null =>
  model.token
    ? model.token[side]
    : model.units.some((u) => u.unit === 'free')
      ? 0
      : null

const atMost = (price: number | null, limit: number | null) =>
  limit === null || (price !== null && price <= limit)

function passes(model: Model, f: Filters): boolean {
  return (
    f.inputs.every((type) => model.inputs.includes(type)) &&
    (f.providers.length === 0 ||
      (model.provider !== null && f.providers.includes(model.provider))) &&
    (f.context === null ||
      (model.context !== null && model.context >= f.context)) &&
    atMost(tokenPrice(model, 'input'), f.inputPrice) &&
    atMost(tokenPrice(model, 'output'), f.outputPrice)
  )
}

function found(model: Model, q: string): boolean {
  const words = q.trim().toLowerCase()
  return (
    words === '' ||
    [
      model.id,
      model.name,
      model.provider,
      model.provider && providerName(model.provider),
    ].some((text) => text?.toLowerCase().includes(words))
  )
}

export interface Matches {
  /** Search and filters alone: what the type tabs count. */
  ofAnyType: Model[]
  /** With the type tab as well: what the list shows. */
  models: Model[]
}

export function matchesOf(models: readonly Model[], ask: Ask): Matches {
  const ofAnyType = models.filter(
    (model) => passes(model, ask.filters) && found(model, ask.q),
  )
  return {
    ofAnyType,
    models:
      ask.type === null
        ? ofAnyType
        : ofAnyType.filter((model) => model.type === ask.type),
  }
}

// ── groups and their order ──────────────────────────────────────────────────

const byNewest = (a: Model, b: Model) =>
  (b.released ?? '').localeCompare(a.released ?? '') || a.id.localeCompare(b.id)

/** A model without the sorted fact comes last, whichever way the sort runs. */
const byNumber =
  (of: (model: Model) => number | null, direction: 1 | -1) =>
  (a: Model, b: Model) => {
    const [x, y] = [of(a), of(b)]
    if (x === null || y === null)
      return Number(x === null) - Number(y === null) || byNewest(a, b)
    return (x - y) * direction || byNewest(a, b)
  }

const COMPARE: Record<Sort, (a: Model, b: Model) => number> = {
  newest: byNewest,
  price: byNumber((model) => tokenPrice(model, 'input'), 1),
  context: byNumber((model) => model.context, -1),
}

export interface ProviderGroup {
  provider: string | null
  models: Model[]
}

/** Providers by name, models without one last, each group in the asked order. */
export function groupsOf(
  models: readonly Model[],
  sort: Sort,
): ProviderGroup[] {
  const groups = new Map<string | null, Model[]>()
  for (const model of models)
    groups.set(model.provider, [...(groups.get(model.provider) ?? []), model])
  return [...groups]
    .sort(([a], [b]) =>
      a === null || b === null
        ? Number(a === null) - Number(b === null)
        : providerName(a).localeCompare(providerName(b)),
    )
    .map(([provider, list]) => ({
      provider,
      models: [...list].sort(COMPARE[sort]),
    }))
}

// ── the choices the list itself offers ──────────────────────────────────────

export interface Choice {
  value: string
  count: number
}

const countBy = (
  models: readonly Model[],
  values: readonly string[],
  has: (model: Model, value: string) => boolean,
): Choice[] =>
  values.map((value) => ({
    value,
    count: models.filter((model) => has(model, value)).length,
  }))

export const inputChoices = (models: readonly Model[]): Choice[] =>
  countBy(
    models,
    inOrder(
      models.flatMap((m) => m.inputs),
      MODALITY_ORDER,
    ),
    (model, value) => model.inputs.includes(value),
  )

export const providerChoices = (models: readonly Model[]): Choice[] =>
  groupsOf(models, 'newest').flatMap(({ provider, models: list }) =>
    provider === null ? [] : [{ value: provider, count: list.length }],
  )

/** Every type in the whole list, counted over the models that match. */
export function typeChoices(
  models: readonly Model[],
  matching: readonly Model[],
): Choice[] {
  const types = models.flatMap((m) => (m.type === null ? [] : [m.type]))
  return countBy(
    matching,
    inOrder(types, TYPE_ORDER),
    (model, value) => model.type === value,
  )
}
