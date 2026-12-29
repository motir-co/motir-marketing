import { AI_ORIGIN } from '@/lib/aiOrigin'

/*
 * THE ONE PLACE THE SITE READS THE PUBLIC PRICES FROM THE BROWSER (MOTIR-13069;
 * `/models` reads it too, MOTIR-13671): motir-ai's `GET /v1/public/selfserve/prices`, sent with no
 * credential and never cached, so a price changed upstream shows on the next
 * page load with no rebuild.
 *
 * It computes nothing and types no price. Every answer folds into a closed
 * union the island switches on: anything the page does not understand — a
 * version it does not know, a currency other than USD, an empty list, one
 * malformed entry — is `unavailable`, never a partial or guessed table.
 *
 * ⚠️ A FACT IS NOT A PRICE. The six facts beside a price (`ModelFacts`) may each
 * be unknown: null, an empty list, or absent from an answer older than they
 * are. One this module cannot read is therefore unknown too, and the model is
 * still listed at its price.
 */

export const SELF_SERVE_PRICES_PATH = '/v1/public/selfserve/prices'

/** The prices answer version this page reads. */
export const KNOWN_PRICES_VERSION = 1

export interface UsdPerMillionTokens {
  input: number
  output: number
  cacheRead: number
  cacheWrite: number
}

export interface PriceWindow {
  days: string[]
  /** Minutes past midnight UTC; both null for an all-day window. */
  startMinute: number | null
  endMinute: number | null
  usdPerMillionTokens: UsdPerMillionTokens
}

/** What the list says about a model beside its price; each may be unknown. */
export interface ModelFacts {
  displayName: string | null
  /** The kind of model, as the answer sends it (`chat`, `image-generation`, …). */
  capability: string | null
  inputModalities: string[]
  outputModalities: string[]
  /** In tokens. */
  contextWindow: number | null
  /** `YYYY-MM-DD`. */
  releasedOn: string | null
}

export interface TokenPrice extends ModelFacts {
  kind: 'token'
  model: string
  provider: string | null
  usdPerMillionTokens: UsdPerMillionTokens
  windows: PriceWindow[]
}

export interface UnitPrice extends ModelFacts {
  kind: 'unit'
  model: string
  provider: string | null
  /** The unit and variant exactly as the answer sends them. */
  unit: string
  variant: string
  usdPerUnit: number
}

export type ModelPrice = TokenPrice | UnitPrice

export type ModelPricesResult =
  { kind: 'ok'; value: ModelPrice[] } | { kind: 'unavailable' }

const UNAVAILABLE: ModelPricesResult = { kind: 'unavailable' }

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

const isPrice = (v: unknown): v is number =>
  typeof v === 'number' && Number.isFinite(v) && v >= 0

const isMinute = (v: unknown): v is number | null =>
  v === null || (typeof v === 'number' && Number.isInteger(v) && v >= 0)

function parseTokenPrices(v: unknown): UsdPerMillionTokens | null {
  if (!isRecord(v)) return null
  const { input, output, cacheRead, cacheWrite } = v
  if (
    !isPrice(input) ||
    !isPrice(output) ||
    !isPrice(cacheRead) ||
    !isPrice(cacheWrite)
  ) {
    return null
  }
  return { input, output, cacheRead, cacheWrite }
}

function parseWindow(v: unknown): PriceWindow | null {
  if (!isRecord(v)) return null
  const { days, startMinute, endMinute } = v
  const prices = parseTokenPrices(v.usdPerMillionTokens)
  if (
    !Array.isArray(days) ||
    !days.every((d): d is string => typeof d === 'string') ||
    !isMinute(startMinute) ||
    !isMinute(endMinute) ||
    prices === null
  ) {
    return null
  }
  return { days, startMinute, endMinute, usdPerMillionTokens: prices }
}

const textOrNull = (v: unknown): string | null =>
  typeof v === 'string' && v !== '' ? v : null

const texts = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((s): s is string => textOrNull(s) !== null) : []

/** A calendar date the answer sends, or null when it is not one. */
const dateOrNull = (v: unknown): string | null =>
  typeof v === 'string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(v) &&
  !Number.isNaN(Date.parse(v))
    ? v
    : null

function parseFacts(v: Record<string, unknown>): ModelFacts {
  const { contextWindow } = v
  return {
    displayName: textOrNull(v.displayName),
    capability: textOrNull(v.capability),
    inputModalities: texts(v.inputModalities),
    outputModalities: texts(v.outputModalities),
    contextWindow:
      typeof contextWindow === 'number' &&
      Number.isFinite(contextWindow) &&
      contextWindow > 0
        ? contextWindow
        : null,
    releasedOn: dateOrNull(v.releasedOn),
  }
}

type EntryBase = Pick<TokenPrice, 'model' | 'provider'> & ModelFacts

function parseTokenEntry(
  base: EntryBase,
  v: Record<string, unknown>,
): TokenPrice | null {
  const prices = parseTokenPrices(v.usdPerMillionTokens)
  if (prices === null || !Array.isArray(v.windows)) return null
  const windows: PriceWindow[] = []
  for (const raw of v.windows) {
    const window = parseWindow(raw)
    if (window === null) return null
    windows.push(window)
  }
  return { kind: 'token', ...base, usdPerMillionTokens: prices, windows }
}

function parseUnitEntry(
  base: EntryBase,
  { unit, variant, usdPerUnit }: Record<string, unknown>,
): UnitPrice | null {
  if (
    typeof unit !== 'string' ||
    unit === '' ||
    typeof variant !== 'string' ||
    !isPrice(usdPerUnit)
  ) {
    return null
  }
  return { kind: 'unit', ...base, unit, variant, usdPerUnit }
}

function parseEntry(v: unknown): ModelPrice | null {
  if (!isRecord(v) || typeof v.model !== 'string' || v.model === '') return null
  const base = {
    model: v.model,
    provider: typeof v.provider === 'string' ? v.provider : null,
    ...parseFacts(v),
  }
  // The unit set lives in motir-ai: only `token` is told apart from the rest.
  return v.unit === 'token' ? parseTokenEntry(base, v) : parseUnitEntry(base, v)
}

/** Fold a prices answer body; pure, so a test drives it over a fixture. */
export function parseModelPrices(body: unknown): ModelPricesResult {
  if (
    !isRecord(body) ||
    body.version !== KNOWN_PRICES_VERSION ||
    body.currency !== 'USD' ||
    !Array.isArray(body.models) ||
    body.models.length === 0
  ) {
    return UNAVAILABLE
  }
  const models: ModelPrice[] = []
  for (const raw of body.models) {
    const entry = parseEntry(raw)
    if (entry === null) return UNAVAILABLE
    models.push(entry)
  }
  return { kind: 'ok', value: models }
}

/** Read the route from the browser; every failure is the same `unavailable`. */
export async function fetchModelPrices(
  fetcher: typeof fetch = fetch,
  origin: string | null = AI_ORIGIN,
  signal?: AbortSignal,
): Promise<ModelPricesResult> {
  if (origin === null) return UNAVAILABLE
  try {
    const res = await fetcher(`${origin}${SELF_SERVE_PRICES_PATH}`, {
      method: 'GET',
      headers: { accept: 'application/json' },
      credentials: 'omit',
      cache: 'no-store',
      signal,
    })
    if (res.status !== 200) return UNAVAILABLE
    return parseModelPrices(await res.json().catch(() => null))
  } catch {
    return UNAVAILABLE
  }
}
