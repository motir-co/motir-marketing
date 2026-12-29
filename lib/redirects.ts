import { localizedPath } from '../i18n/localizedPath'
import { LOCALES } from '../i18n/routing'
import { PRODUCT_DOCS, PRODUCT_PAGES, PRODUCT_SLUGS } from './productAddresses'

/*
 * EVERY REDIRECT THE BUILT SITE ANSWERS, WITH NO WORKER (MOTIR-10643 ·
 * MOTIR-10644).
 *
 * Workers static assets read a `_redirects` file at the root of the output
 * directory and answer each rule before looking for a file
 * (https://developers.cloudflare.com/workers/static-assets/redirects/). The
 * build writes that file from these rules (`astro.config.mjs`), so every
 * address a rule names is computed from the lists the pages use, never typed
 * out a second time:
 *
 *  • `/en` and `/en/…` → the unprefixed English address. English is
 *    unprefixed (`i18n/routing.ts`, `as-needed`), and the prefixed spelling is
 *    the permanent redirect the locale middleware answered under Next.
 *  • `/<locale>/products/<slug>` → `/<locale>/docs/<slug>` for each product
 *    whose page is its documentation (`PRODUCT_DOCS`), in every locale — the
 *    `permanentRedirect` the Next product route answered (MOTIR-7971). A
 *    static page cannot answer 308, so these are rules, and no page is built
 *    at those addresses.
 *  • the same, to the product's own page, for each product whose page is not
 *    under `/products/` (`PRODUCT_PAGES`, MOTIR-13671).
 *
 * All are 308: permanent, and the method is kept.
 */

/** One `_redirects` line. */
export interface RedirectRule {
  from: string
  to: string
  status: 308
}

/** The `/en` rules: the prefixed English spelling, to the unprefixed one. */
export const ENGLISH_PREFIX_RULES: readonly RedirectRule[] = [
  { from: '/en', to: '/', status: 308 },
  { from: '/en/*', to: '/:splat', status: 308 },
]

/** Each product slug whose page is at another address, in every locale. */
export function productForwardRules(): RedirectRule[] {
  return LOCALES.flatMap((locale) =>
    PRODUCT_SLUGS.flatMap((slug) => {
      const page = PRODUCT_DOCS[slug] ?? PRODUCT_PAGES[slug]
      return page === undefined
        ? []
        : [
            {
              from: localizedPath(locale, `/products/${slug}`),
              to: localizedPath(locale, page),
              status: 308 as const,
            },
          ]
    }),
  )
}

/** Every rule, in the order the file lists them. */
export function redirectRules(): RedirectRule[] {
  return [...ENGLISH_PREFIX_RULES, ...productForwardRules()]
}

/** The `_redirects` file itself. */
export function redirectsFile(
  rules: readonly RedirectRule[] = redirectRules(),
): string {
  return [
    '# Written by the build from lib/redirects.ts. Edit that, not this.',
    ...rules.map(({ from, to, status }) => `${from} ${to} ${status}`),
    '',
  ].join('\n')
}
