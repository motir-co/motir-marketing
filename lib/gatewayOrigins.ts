/**
 * The two configured Motir gateway origins the developer page is built from
 * (MOTIR-13064): the gateway's website, where a developer gets a key and buys
 * balance, and the model API's host, whose `/v1` base URL the page prints.
 *
 * Same rule as `lib/appOrigin.ts`, and for the same reason: a host typed into a
 * door works in production and silently points a preview build at production
 * data. Each origin is read once, here, and this module THROWS AT IMPORT TIME
 * when it is unset or malformed — `PUBLIC_*` is inlined by `astro build`, so an
 * unset variable cannot be seen at runtime, and the build is the only moment the
 * mistake is cheap.
 *
 * Both values are BARE ORIGINS. The `/v1` suffix belongs to the page that prints
 * the base URL, and the door paths are literals in `lib/destinations.ts`.
 *
 * The Worker evaluates this module too (the site chrome imports
 * `lib/destinations.ts`), where the build's inlined values do not exist:
 * `worker/processEnv.ts` copies the Worker's `MOTIR_GATEWAY_ORIGIN` and
 * `MOTIR_MODEL_API_ORIGIN` into these names before any site module runs.
 */

export const GATEWAY_ORIGIN_ENV_VAR = 'PUBLIC_MOTIR_GATEWAY_ORIGIN'
export const MODEL_API_ORIGIN_ENV_VAR = 'PUBLIC_MOTIR_MODEL_API_ORIGIN'

/** Thrown when an origin is missing or is not an absolute http(s) origin; names the variable. */
export class MotirGatewayOriginError extends Error {
  override readonly name = 'MotirGatewayOriginError'

  constructor(variable: string, reason: string) {
    super(
      `${variable} ${reason}. Set it to the bare origin this build should ` +
        `point at, e.g. https://gateway.motir.co. See .env.example.`,
    )
  }
}

/**
 * Validate and normalise a candidate origin for the variable `variable`. Pure:
 * it reads no environment of its own, so one validator serves both variables
 * and every message names the right one.
 */
export function parseGatewayOrigin(
  variable: string,
  raw: string | undefined,
): string {
  const value = (raw ?? '').trim()
  if (value === '') throw new MotirGatewayOriginError(variable, 'is not set')

  let url: URL
  try {
    url = new URL(value)
  } catch {
    throw new MotirGatewayOriginError(
      variable,
      `is not a valid URL (got ${JSON.stringify(value)})`,
    )
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new MotirGatewayOriginError(
      variable,
      `must be http or https (got ${url.protocol})`,
    )
  }
  if (url.pathname !== '/' || url.search !== '' || url.hash !== '') {
    throw new MotirGatewayOriginError(
      variable,
      `must be a bare origin with no path, query or fragment (got ${JSON.stringify(value)})`,
    )
  }
  return url.origin
}

/**
 * ⚠️ EACH VARIABLE IS READ BY ITS FULL LITERAL NAME: the build inlines
 * `process.env.X` only where `X` is written out.
 */
export const GATEWAY_SITE_ORIGIN: string = parseGatewayOrigin(
  GATEWAY_ORIGIN_ENV_VAR,
  process.env.PUBLIC_MOTIR_GATEWAY_ORIGIN,
)

export const MODEL_API_ORIGIN: string = parseGatewayOrigin(
  MODEL_API_ORIGIN_ENV_VAR,
  process.env.PUBLIC_MOTIR_MODEL_API_ORIGIN,
)
