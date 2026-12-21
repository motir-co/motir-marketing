import { localePageMetadata } from '@/lib/localeMetadata'
import type { Metadata } from '@/lib/metadata'
import { getCopy } from '@/lib/copy'
import {
  APP_API_KEYS,
  GATEWAY_BUY_BALANCE,
  GATEWAY_GET_KEY,
} from '@/lib/destinations'
import { GATEWAY_SITE_ORIGIN, MODEL_API_ORIGIN } from '@/lib/gatewayOrigins'
import { ModelApiPriceTableIsland } from '@/app/_islands'
import { enterLocale, type LocalePageProps } from '@/i18n/locale'
import { CodeBlock } from '../../_components/DocSchema'
import { DocsDocument } from '../../_components/DocsDocument'
import {
  anthropicSdkExample,
  curlExample,
  openAiSdkExample,
} from './modelApiExamples'

/*
 * The model API developer page (MOTIR-13070): quickstart, base URL, routes, the
 * three copyable examples, the refusals, and each model's provider price.
 *
 * The prose is `content/docs/model-api/<locale>.md`; this module supplies what
 * the document names and nothing else — four slots and five values. Every
 * address comes from configuration (`lib/gatewayOrigins.ts`,
 * `lib/destinations.ts`), so a non-production build points at its own hosts and
 * no production host is typed here. The module performs no fetch: the page is
 * built ahead of time and only the price table island reads the prices route,
 * in the reader's browser.
 */
export function generateMetadata({
  params,
}: LocalePageProps): Promise<Metadata> {
  return localePageMetadata(params, '/docs/model-api', (copy) => ({
    title: copy.docs.metaTitleModelApi,
    description: copy.docs.metaDescriptionModelApi,
  }))
}

export default async function ModelApiDocsPage({ params }: LocalePageProps) {
  const locale = await enterLocale(params)
  const copy = await getCopy(locale)
  const words = copy.modelApiDocs

  const pane = (caption: string, code: string, copyLabel: string) => (
    <div className="mt-3">
      <CodeBlock caption={caption} code={code} copyLabel={copyLabel} />
    </div>
  )

  return (
    <>
      <h1 className="font-(family-name:--font-serif) text-[30px] leading-[1.2] font-bold tracking-[-0.01em] text-(--el-text)">
        {copy.docs.modelApi}
      </h1>
      <DocsDocument
        slug="model-api"
        locale={locale}
        slots={{
          exampleCurl: pane(
            words.captionExampleCurl,
            curlExample(),
            words.copyExampleCurl,
          ),
          exampleOpenAiSdk: pane(
            words.captionExampleOpenAiSdk,
            openAiSdkExample(),
            words.copyExampleOpenAiSdk,
          ),
          exampleAnthropicSdk: pane(
            words.captionExampleAnthropicSdk,
            anthropicSdkExample(),
            words.copyExampleAnthropicSdk,
          ),
          priceTable: <ModelApiPriceTableIsland />,
        }}
        values={{
          gatewaySite: GATEWAY_SITE_ORIGIN,
          modelApiBaseUrl: `${MODEL_API_ORIGIN}/v1`,
          gatewayKeysUrl: GATEWAY_GET_KEY,
          gatewayBalanceUrl: GATEWAY_BUY_BALANCE,
          appApiKeysUrl: APP_API_KEYS,
        }}
      />
    </>
  )
}
