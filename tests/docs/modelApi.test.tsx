import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { waitFor } from '@testing-library/react'
import { APP_ORIGIN } from '@/lib/appOrigin'
import { getCopy } from '@/lib/copy'
import { GATEWAY_SITE_ORIGIN, MODEL_API_ORIGIN } from '@/lib/gatewayOrigins'
import { generateMetadata } from '@/app/[locale]/docs/(guides)/model-api/ModelApiRoute'
import {
  MODEL_API_EXAMPLE_MODEL,
  anthropicSdkExample,
  curlExample,
  openAiSdkExample,
} from '@/app/[locale]/docs/(guides)/model-api/modelApiExamples'
import { DOCS_ROUTES } from '@/lib/docsSurfaces'
import {
  pageFileOf,
  renderDocsRoute,
  stubDocsFetch,
} from '@/tests/helpers/docsRoutes'

/*
 * /docs/model-api (MOTIR-13070): the route supplies four slots and five values
 * to the shipped document, and every address it shows comes from configuration.
 * The document's prose is checked by the docs guards; this asserts what the PAGE
 * adds.
 */

const FILE = pageFileOf('/docs/model-api')

beforeEach(() => {
  stubDocsFetch()
})
afterEach(() => {
  vi.unstubAllGlobals()
})

function hrefs(container: HTMLElement): string[] {
  return [...container.querySelectorAll('a')].map(
    (a) => a.getAttribute('href') ?? '',
  )
}

describe('the model API page', () => {
  it('is a docs route the rail and the index carry', () => {
    expect(DOCS_ROUTES).toContain('/docs/model-api')
  })

  it('shows the base URL and the four routes from configuration', async () => {
    const { text, unmount } = await renderDocsRoute(FILE, 'en')
    expect(text).toContain(`${MODEL_API_ORIGIN}/v1`)
    for (const route of [
      '/v1/chat/completions',
      '/v1/messages',
      '/v1/models',
      '/v1/models/:model',
    ])
      expect(text).toContain(route)
    unmount()
  })

  it('links the doors at the configured gateway and app origins', async () => {
    const { container, unmount } = await renderDocsRoute(FILE, 'en')
    const links = hrefs(container)
    expect(links).toContain(GATEWAY_SITE_ORIGIN)
    expect(links).toContain(`${GATEWAY_SITE_ORIGIN}/keys`)
    expect(links).toContain(`${GATEWAY_SITE_ORIGIN}/balance`)
    expect(links).toContain(`${APP_ORIGIN}/settings/organization/api-keys`)
    expect(links).toContain('/legal/api-terms')
    unmount()
  })

  it('renders the three examples as copyable panes on the configured origin', async () => {
    const { container, unmount } = await renderDocsRoute(FILE, 'en')
    const code = [...container.querySelectorAll('pre')].map(
      (pane) => pane.textContent ?? '',
    )
    expect(code).toContain(curlExample())
    expect(code).toContain(openAiSdkExample())
    expect(code).toContain(anthropicSdkExample())
    const copy = await getCopy('en')
    for (const label of [
      copy.modelApiDocs.copyExampleCurl,
      copy.modelApiDocs.copyExampleOpenAiSdk,
      copy.modelApiDocs.copyExampleAnthropicSdk,
    ])
      expect(container.querySelector(`[aria-label="${label}"]`)).not.toBeNull()
    unmount()
  })

  it('mounts the price table island, which reads the prices in the browser', async () => {
    // The prices read fails, whether or not this run's environment names a
    // motir-ai origin (CI does, a local run does not), so the island settles
    // into its plain unavailable note — it is mounted, and the page around it
    // still renders.
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject(new Error('offline'))),
    )
    const { container, unmount } = await renderDocsRoute(FILE, 'en')
    const copy = await getCopy('en')
    await waitFor(() =>
      expect(container.textContent).toContain(copy.modelApiDocs.unavailable),
    )
    unmount()
    vi.unstubAllGlobals()
  })

  it('renders in another locale from the same configuration', async () => {
    const { container, text, unmount } = await renderDocsRoute(FILE, 'de')
    const copy = await getCopy('de')
    expect(text).toContain(`${MODEL_API_ORIGIN}/v1`)
    expect(hrefs(container)).toContain(`${GATEWAY_SITE_ORIGIN}/keys`)
    expect(text).toContain(copy.modelApiDocs.captionExampleCurl)
    unmount()
  })
})

describe('the example payloads', () => {
  const origin = 'https://model-api.example.test'

  it('address each client the way it expects', () => {
    expect(curlExample(origin)).toContain(`${origin}/v1/chat/completions`)
    expect(curlExample(origin)).toContain(
      'Authorization: Bearer $MOTIR_API_KEY',
    )
    expect(openAiSdkExample(origin)).toContain(`base_url="${origin}/v1"`)
    expect(anthropicSdkExample(origin)).toContain(`base_url="${origin}"`)
    expect(anthropicSdkExample(origin)).not.toContain(`${origin}/v1`)
  })

  it('name one model in all three and a key placeholder', () => {
    for (const code of [
      curlExample(origin),
      openAiSdkExample(origin),
      anthropicSdkExample(origin),
    ]) {
      expect(code).toContain(MODEL_API_EXAMPLE_MODEL)
      expect(code).toContain('MOTIR_API_KEY')
    }
  })

  it('open both SDK panes with a pip install comment', () => {
    expect(openAiSdkExample(origin).startsWith('# pip install openai')).toBe(
      true,
    )
    expect(
      anthropicSdkExample(origin).startsWith('# pip install anthropic'),
    ).toBe(true)
  })
})

describe('the page metadata', () => {
  it('reads its own catalogue keys and canonicalises to its own path', async () => {
    const metadata = await generateMetadata({
      params: Promise.resolve({ locale: 'de' }),
    })
    const copy = await getCopy('de')
    expect(metadata.title).toBe(copy.docs.metaTitleModelApi)
    expect(metadata.description).toBe(copy.docs.metaDescriptionModelApi)
    expect(JSON.stringify(metadata)).toContain('/docs/model-api')
  })
})
