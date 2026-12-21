import { readFileSync } from 'node:fs'
import path from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  KNOWN_PRICES_VERSION,
  SELF_SERVE_PRICES_PATH,
  fetchModelPrices,
  parseModelPrices,
} from '@/app/_components/modelApi/priceTableApi'
import {
  anthropicSdkExample,
  curlExample,
  openAiSdkExample,
} from '@/app/[locale]/docs/(guides)/model-api/modelApiExamples'
import { APP_ORIGIN } from '@/lib/appOrigin'
import { checkDocsTree } from '@/lib/docsDocuments'
import { DOCS_ROUTES, docsSurfacesFor } from '@/lib/docsSurfaces'
import { getCopy } from '@/lib/copy'
import {
  GATEWAY_ORIGIN_ENV_VAR,
  GATEWAY_SITE_ORIGIN,
  MODEL_API_ORIGIN,
  MODEL_API_ORIGIN_ENV_VAR,
} from '@/lib/gatewayOrigins'
import { listLegalDocuments } from '@/lib/legal/documents'
import {
  pageFileOf,
  renderDocsRoute,
  stubDocsFetch,
} from '@/tests/helpers/docsRoutes'

/*
 * MOTIR-13071 — the assembled /docs/model-api surface, in one process with no
 * network and no browser: the prices seam, the merged page at test origins, the
 * build's inlining contract and the docs and legal checks over the merged tree.
 */

const ROOT = process.cwd()
const read = (file: string) => readFileSync(path.join(ROOT, file), 'utf8')

/*
 * THE SEAM FIXTURE. A copy, written to the shape of `PublicSelfServePricesDto`
 * version 1 in motir-ai's `src/services/publicSelfServePricesService.ts` at
 * commit 8b42d607a2780d8b07d1acd8b06aeb9066bcd6ba. It is deliberately NOT
 * derived from motir-ai at run time: a renamed or dropped field over there is
 * meant to fail here.
 */
const SEAM = {
  version: 1,
  currency: 'USD',
  models: [
    {
      model: 'zq-token-model',
      provider: 'zq-provider',
      unit: 'token',
      usdPerMillionTokens: {
        input: 3,
        output: 15,
        cacheRead: 0.3,
        cacheWrite: 3.75,
      },
      windows: [
        {
          days: ['monday', 'tuesday'],
          startMinute: 60,
          endMinute: 120,
          usdPerMillionTokens: {
            input: 1.5,
            output: 7.5,
            cacheRead: 0.15,
            cacheWrite: 1.9,
          },
        },
      ],
    },
    {
      model: 'zq-flat-model',
      provider: 'zq-provider',
      unit: 'token',
      usdPerMillionTokens: {
        input: 1,
        output: 2,
        cacheRead: 0.1,
        cacheWrite: 1.2,
      },
      windows: [],
    },
    {
      model: 'zq-unit-model',
      provider: null,
      unit: 'image',
      variant: 'standard',
      usdPerUnit: 0.04,
    },
  ],
}

const answer = (status: number, body: unknown): typeof fetch =>
  (async () =>
    new Response(typeof body === 'string' ? body : JSON.stringify(body), {
      status,
    })) as typeof fetch
const ORIGIN = 'https://ai.test.motir.co'
const unavailable = { kind: 'unavailable' }

describe('the prices seam', () => {
  it('pins the route and the version it reads', () => {
    expect(SELF_SERVE_PRICES_PATH).toBe('/v1/public/selfserve/prices')
    expect(KNOWN_PRICES_VERSION).toBe(1)
  })

  it('returns every model of the shipped shape with its prices', async () => {
    const result = await fetchModelPrices(answer(200, SEAM), ORIGIN)
    if (result.kind !== 'ok') throw new Error('expected an ok answer')
    expect(result.value.map((m) => m.model)).toEqual([
      'zq-token-model',
      'zq-flat-model',
      'zq-unit-model',
    ])
    const [token, flat, unit] = result.value
    expect(token).toMatchObject({
      kind: 'token',
      provider: 'zq-provider',
      usdPerMillionTokens: {
        input: 3,
        output: 15,
        cacheRead: 0.3,
        cacheWrite: 3.75,
      },
    })
    if (token!.kind !== 'token') throw new Error('token row expected')
    expect(token.windows).toEqual([
      {
        days: ['monday', 'tuesday'],
        startMinute: 60,
        endMinute: 120,
        usdPerMillionTokens: {
          input: 1.5,
          output: 7.5,
          cacheRead: 0.15,
          cacheWrite: 1.9,
        },
      },
    ])
    expect(flat).toMatchObject({ kind: 'token', windows: [] })
    expect(unit).toMatchObject({
      kind: 'unit',
      provider: null,
      unit: 'image',
      variant: 'standard',
      usdPerUnit: 0.04,
    })
  })

  it('keeps a model whose provider is null', () => {
    const result = parseModelPrices(SEAM)
    if (result.kind !== 'ok') throw new Error('expected an ok answer')
    expect(result.value.at(-1)!.provider).toBeNull()
  })

  it.each([
    ['a 429', answer(429, SEAM)],
    ['a 500', answer(500, SEAM)],
    ['an unknown version', answer(200, { ...SEAM, version: 2 })],
    ['a non-USD currency', answer(200, { ...SEAM, currency: 'EUR' })],
    ['an empty models array', answer(200, { ...SEAM, models: [] })],
    ['a body without models', answer(200, { version: 1, currency: 'USD' })],
    ['models that is not an array', answer(200, { ...SEAM, models: {} })],
    ['a non-JSON body', answer(200, 'not json')],
    [
      'a rejected fetch',
      (async () => {
        throw new TypeError('network down')
      }) as typeof fetch,
    ],
  ])('folds %s into the one unavailable result', async (_name, fetcher) => {
    await expect(fetchModelPrices(fetcher, ORIGIN)).resolves.toEqual(
      unavailable,
    )
  })
})

describe('the merged /docs/model-api page at test origins', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  async function page() {
    stubDocsFetch()
    return renderDocsRoute(pageFileOf('/docs/model-api'), 'en')
  }

  it('links the doors on the configured origins', async () => {
    const { container, unmount } = await page()
    const links = [...container.querySelectorAll('a')].map((a) =>
      a.getAttribute('href'),
    )
    expect(links).toContain(`${GATEWAY_SITE_ORIGIN}/keys`)
    expect(links).toContain(`${GATEWAY_SITE_ORIGIN}/balance`)
    expect(links).toContain(`${APP_ORIGIN}/settings/organization/api-keys`)
    unmount()
  })

  it('shows each payload on the origin its client expects', async () => {
    const { container, unmount } = await page()
    const code = [...container.querySelectorAll('pre')].map(
      (pane) => pane.textContent ?? '',
    )
    expect(code).toContain(curlExample())
    expect(code.join('\n')).toContain(`${MODEL_API_ORIGIN}/v1/chat/completions`)
    expect(code).toContain(openAiSdkExample())
    expect(openAiSdkExample()).toContain(`base_url="${MODEL_API_ORIGIN}/v1"`)
    expect(code).toContain(anthropicSdkExample())
    expect(anthropicSdkExample()).toContain(`base_url="${MODEL_API_ORIGIN}",`)
    unmount()
  })

  it('carries no production host and no per-million price, but the fee figures', async () => {
    const { text, container, unmount } = await page()
    const everything = text + container.innerHTML
    for (const host of [
      'gateway.motir.co',
      'gateway-selfserve.motir.co',
      'app.motir.co',
    ])
      expect(everything).not.toContain(host)
    expect(text).not.toMatch(/\$\s?\d+(\.\d+)?\s*(\/|per)\s*(M\b|million)/i)
    for (const figure of ['5.5%', '$0.80', '$5']) expect(text).toContain(figure)
    unmount()
  })
})

describe('the English document', () => {
  const doc = read('content/docs/model-api/en.md')
  it('types no absolute URL and no model price', () => {
    expect(doc).not.toMatch(/https?:\/\//)
    expect(doc).not.toMatch(/\$\s?\d+(\.\d+)?\s*(\/|per)\s*(M\b|million)/i)
  })
})

describe('the build contract for the two addresses', () => {
  const VARIABLES = [GATEWAY_ORIGIN_ENV_VAR, MODEL_API_ORIGIN_ENV_VAR]

  it.each(VARIABLES)('inlines and sets %s', (variable) => {
    const config = read('astro.config.mjs')
    const list = /const PUBLIC_ENV = \[([\s\S]*?)\]/.exec(config)?.[1] ?? ''
    expect(list).toContain(`'${variable}'`)
    expect(read('lib/gatewayOrigins.ts')).toContain(`process.env.${variable}`)
    const head = read('.github/workflows/ci.yml').split(/^jobs:\s*$/m)[0]!
    expect(head).toMatch(new RegExp(`^ {2}${variable}:`, 'm'))
  })

  describe.each(VARIABLES)('with %s removed', (variable) => {
    afterEach(() => {
      vi.unstubAllEnvs()
      vi.resetModules()
    })
    it('the address module fails at import, naming it', async () => {
      vi.resetModules()
      vi.stubEnv(variable, '')
      await expect(import('@/lib/gatewayOrigins')).rejects.toThrowError(
        new RegExp(variable),
      )
    })
  })
})

describe('the docs and legal checks over the merged tree', () => {
  it('has a clean docs ledger and the page in the routes and the index', async () => {
    expect(checkDocsTree()).toEqual([])
    expect(DOCS_ROUTES).toContain('/docs/model-api')
    const surfaces = docsSurfacesFor(await getCopy('en'))
    expect(surfaces.map((s) => s.href)).toContain('/docs/model-api')
  })

  it('publishes the terms and the corrected documents with versions and summaries', () => {
    const documents = new Map(listLegalDocuments().map((d) => [d.slug, d]))
    const terms = documents.get('api-terms')
    expect(terms).toBeDefined()
    expect(terms!.title).toBeTruthy()
    expect(terms!.version).toMatch(/^\d+\.\d+\.\d+$/)
    expect(terms!.effectiveDate).not.toBeNull()
    expect(terms!.effectiveDate).not.toMatch(/tbd/i)
    expect(terms!.status).toBe('approved')
    expect(terms!.changeSummary).toBeTruthy()
    for (const slug of [
      'privacy',
      'cookies',
      'model-providers',
      'subprocessors',
    ]) {
      const document = documents.get(slug)
      expect(document, slug).toBeDefined()
      expect(document!.version, slug).toMatch(/^\d+\.\d+\.\d+$/)
      expect(document!.changeSummary, slug).toBeTruthy()
    }
  })
})
