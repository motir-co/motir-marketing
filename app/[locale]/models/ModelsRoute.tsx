import { localizedPath } from '@/i18n/localizedPath'
import { ArrowDown, BookOpen, KeyRound } from 'lucide-react'
import { buttonVariants, cn } from '@motir/design-system'
import { enterLocale, type LocalePageProps } from '@/i18n/locale'
import type { Locale } from '@/i18n/routing'
import { formatRich, getCopy, type Copy } from '@/lib/copy'
import {
  DOCS_MODEL_API,
  GATEWAY_GET_KEY,
  MODELS,
  PRICE,
} from '@/lib/destinations'
import { localePageMetadata } from '@/lib/localeMetadata'
import type { Metadata } from '@/lib/metadata'
import { SITE_HOST } from '@/lib/publicHost'
import { ModelListIsland } from '../../_islands'
import { SiteShell } from '../../_components/SiteShell'
import { curlExample } from '../docs/(guides)/model-api/modelApiExamples'
import {
  Eyebrow,
  GUTTER,
  H2,
  PointGrid,
  ProductHero,
  ProductSection,
} from '../products/_components/ProductPage'

/*
 * motir.co/models — Motir Gateway's product page (MOTIR-13671), to
 * `design/models/design-notes.md`: what the gateway is, how to start, what it
 * costs, then every model with its price.
 *
 * Everything above the list is page text, built once per language. The list is
 * the page's one island: it reads the public price list in the browser, so no
 * model, count or price is written into the page.
 */

type Words = Copy['modelsPage']

/** The heading the hero's second link moves to. */
const LIST_HEADING = 'models-h'
const EXAMPLE = 'example-call'

const FOCUS =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--el-accent-on-surface)'
const LINK = cn(
  'inline-flex items-center gap-1.5 text-[15px] font-medium text-(--el-accent-on-surface) underline underline-offset-4',
  FOCUS,
)

export function generateMetadata({
  params,
}: LocalePageProps): Promise<Metadata> {
  return localePageMetadata(params, MODELS, (copy) => ({
    title: copy.modelsPage.metaTitle,
    description: copy.modelsPage.metaDescription,
  }))
}

function HeroActions({
  words,
  locale,
}: Readonly<{ words: Words; locale: Locale }>) {
  return (
    <div className="flex flex-col gap-x-5 gap-y-3 sm:flex-row sm:flex-wrap sm:items-center">
      <a href={GATEWAY_GET_KEY} className={buttonVariants({ size: 'lg' })}>
        <KeyRound aria-hidden="true" className="size-4" />
        {words.getKey}
      </a>
      <a href={`#${LIST_HEADING}`} className={LINK}>
        {words.seeModels}
        <ArrowDown aria-hidden="true" className="size-4" />
      </a>
      <a href={localizedPath(locale, DOCS_MODEL_API)} className={LINK}>
        {words.developerDocs}
        <BookOpen aria-hidden="true" className="size-4" />
      </a>
    </div>
  )
}

/** The developer page's own first call, in place of a picture. */
function ExampleCall({ words }: Readonly<{ words: Words }>) {
  return (
    <figure
      id={EXAMPLE}
      className="m-0 min-w-0 overflow-hidden rounded-(--radius-card) border border-(--el-border) bg-(--el-card) shadow-(--shadow-card)"
    >
      <figcaption className="border-b border-(--el-border) px-(--spacing-card-padding-16) py-(--spacing-card-padding-12) text-[13px] text-(--el-text-secondary)">
        {words.exampleCaption}
      </figcaption>
      <pre
        tabIndex={0}
        aria-label={words.exampleLabel}
        className={cn(
          'm-0 overflow-x-auto px-(--spacing-card-padding-16) py-(--spacing-card-padding-16) font-(family-name:--font-mono) text-[13px] leading-[1.7] text-(--el-text)',
          FOCUS,
        )}
      >
        <code>{curlExample()}</code>
      </pre>
    </figure>
  )
}

function ModelsSection({
  words,
  locale,
}: Readonly<{ words: Words; locale: Locale }>) {
  const { eyebrow, headline, body, credits } = words.models
  return (
    <section
      aria-labelledby={LIST_HEADING}
      className={cn('py-[clamp(48px,6vw,96px)]', GUTTER)}
    >
      <div className="mx-auto grid max-w-[1400px] grid-cols-[minmax(0,1fr)] gap-8">
        <div className="grid gap-5">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h2 id={LIST_HEADING} className={H2}>
            {headline}
          </h2>
          <p className="m-0 max-w-[70ch] text-[16px] text-(--el-text-secondary)">
            {formatRich(body, {
              credits: (
                <a
                  href={localizedPath(locale, PRICE)}
                  className={cn(
                    'text-(--el-link) underline underline-offset-4',
                    FOCUS,
                  )}
                >
                  {credits}
                </a>
              ),
            })}
          </p>
        </div>
        <ModelListIsland words={words.list} />
      </div>
    </section>
  )
}

export default async function ModelsRoute({ params }: LocalePageProps) {
  const locale = await enterLocale(params)
  const words = (await getCopy(locale)).modelsPage
  return (
    <SiteShell host={SITE_HOST} overlayHeader>
      <ProductHero
        slug="gateway"
        headline={words.headline}
        lede={words.lede}
        actions={<HeroActions words={words} locale={locale} />}
        focusId={EXAMPLE}
        art={<ExampleCall words={words} />}
      />
      <ProductSection
        id="how"
        eyebrow={words.how.eyebrow}
        headline={words.how.headline}
      >
        <PointGrid items={words.how.items} numbered />
      </ProductSection>
      <ProductSection
        id="costs"
        eyebrow={words.costs.eyebrow}
        headline={words.costs.headline}
      >
        <PointGrid items={words.costs.items} tint />
      </ProductSection>
      <ModelsSection words={words} locale={locale} />
    </SiteShell>
  )
}
