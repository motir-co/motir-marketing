import { AI_ORIGIN } from '@/lib/aiOrigin'

/*
 * THE ONE PLACE THE MODEL API DOCS PAGE READS THE PUBLIC PRICES FROM THE BROWSER
 * (MOTIR-13069): motir-ai's `GET /v1/public/selfserve/prices`, sent with no
 * credential and never cached, so a price changed upstream shows on the next
 * page load with no rebuild.
 *
 * It computes nothing and types no price. Every answer folds into a closed
 * union the island switches on: anything the page does not understand — a
 * version it does not know, a currency other than USD, an empty list, one
 * malformed entry — is `unavailable`, never a partial or guessed table.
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

export interface TokenPrice {
  kind: 'token'
  model: string
  provider: string | null
  usdPerMillionTokens: UsdPerMillionTokens
  windows: PriceWindow[]
}

export interface UnitPrice {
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

function parseEntry(v: unknown): ModelPrice | null {
  if (!isRecord(v) || typeof v.model !== 'string' || v.model === '') return null
  const provider = typeof v.provider === 'string' ? v.provider : null
  // The unit set lives in motir-ai: only `token` is told apart from the rest.
  if (v.unit === 'token') {
    const prices = parseTokenPrices(v.usdPerMillionTokens)
    if (prices === null || !Array.isArray(v.windows)) return null
    const windows: PriceWindow[] = []
    for (const raw of v.windows) {
      const window = parseWindow(raw)
      if (window === null) return null
      windows.push(window)
    }
    return {
      kind: 'token',
      model: v.model,
      provider,
      usdPerMillionTokens: prices,
      windows,
    }
  }
  if (
    typeof v.unit !== 'string' ||
    v.unit === '' ||
    typeof v.variant !== 'string' ||
    !isPrice(v.usdPerUnit)
  ) {
    return null
  }
  return {
    kind: 'unit',
    model: v.model,
    provider,
    unit: v.unit,
    variant: v.variant,
    usdPerUnit: v.usdPerUnit,
  }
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
