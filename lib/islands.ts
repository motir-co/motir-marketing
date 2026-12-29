import { createElement, type ComponentType, type ReactNode } from 'react'

/*
 * THE ISLAND REGISTRY (MOTIR-10643) — every client component a built page
 * hydrates, by name, and the only list the browser bundle reads.
 *
 * A static page ships no JavaScript of its own. The components below are the
 * exceptions: the parts of a page that are interactive today (the header's
 * menus and switcher, a copy button, a calculator), each rendered at build
 * inside the page and hydrated in place in the browser (`lib/island.tsx`
 * renders them; `lib/hydrateIslands.tsx` hydrates them).
 *
 * ⚠️ EACH ENTRY IS A DYNAMIC `import()`, SO A PAGE LOADS ONLY ITS OWN ISLANDS.
 * The bundler splits every entry into its own chunk; the hydration script
 * imports the entries the page's markup names and nothing else.
 *
 * ⚠️ A NAME AND ITS COMPONENT ARE DECLARED TWICE — here for the browser, and
 * at the `island()` call that renders it — and `tests/islands.test.ts` holds
 * every pair to the same component, so the markup cannot name one component
 * and hydrate another.
 */
export const ISLANDS = {
  SiteHeader: () =>
    import('@/app/_components/SiteHeader').then((m) => m.SiteHeader),
  HeroBrief: () =>
    import('@/app/_components/landing/HeroBrief').then((m) => m.HeroBrief),
  HeroBackground: () =>
    import('@/app/_components/landing/HeroBackground').then(
      (m) => m.HeroBackground,
    ),
  Calculator: () =>
    import('@/app/_components/price/Calculator').then((m) => m.Calculator),
  PriceCadence: () =>
    import('@/app/_components/price/PriceCadence').then((m) => m.PriceCadence),
  PlansUnavailable: () =>
    import('@/app/_components/price/PriceCadence').then(
      (m) => m.PlansUnavailable,
    ),
  RackStage: () =>
    import('@/app/[locale]/how-it-works/_components/RackStage').then(
      (m) => m.RackStage,
    ),
  StackArt: () =>
    import('@/app/[locale]/how-to-use/_components/StackArt').then(
      (m) => m.StackArt,
    ),
  DesignShowcase: () =>
    import('@/app/_components/DesignShowcase').then((m) => m.DesignShowcase),
  SetupPromptButton: () =>
    import('@/app/_components/SetupPromptButton').then(
      (m) => m.SetupPromptButton,
    ),
  DocsRail: () =>
    import('@/app/[locale]/docs/_components/DocsRail').then((m) => m.DocsRail),
  CopyControls: () =>
    import('@/app/[locale]/docs/_components/CopyControls').then(
      (m) => m.CopyControls,
    ),
  SetupSteps: () =>
    import('@/app/[locale]/docs/(guides)/sandbox/SetupSteps').then(
      (m) => m.SetupSteps,
    ),
  // MOTIR-10753 — the project pages' one client piece; the Worker renders
  // those pages, and the build bundles the island the browser hydrates.
  SubscribeForm: () =>
    import('@/app/[locale]/p/[identifier]/_components/SubscribeForm').then(
      (m) => m.SubscribeForm,
    ),
  // MOTIR-10755 — `/ideas`' two client pieces: the pending state and search
  // address of its filters, and the sheet an idea opens in.
  IdeasNavigator: () =>
    import('@/app/[locale]/ideas/_components/IdeasNavigator').then(
      (m) => m.IdeasNavigator,
    ),
  IdeaSheet: () =>
    import('@/app/[locale]/ideas/_components/IdeaSheet').then(
      (m) => m.IdeaSheet,
    ),
  // MOTIR-13069 — the /docs/model-api page's per-model price table.
  ModelApiPriceTableIsland: () =>
    import('@/app/_components/modelApi/ModelApiPriceTable').then(
      (m) => m.ModelApiPriceTableIsland,
    ),
  // MOTIR-13671 — /models' list of every model, with its filters.
  ModelList: () =>
    import('@/app/_components/models/ModelList').then((m) => m.ModelList),
} satisfies Record<string, () => Promise<ComponentType<never>>>

export type IslandName = keyof typeof ISLANDS

/** The markup an island is rendered into. A custom element, styled away. */
export const ISLAND_TAG = 'motir-island'

/**
 * Set on an island once its component is live in the browser: before it, the
 * island is built markup and a click on it does nothing. The browser lane waits
 * on it before it acts (`e2e/support/hydration.ts`).
 */
export const HYDRATED_ATTR = 'data-hydrated'

/** The element an island's server-rendered children are written into. */
export const ISLAND_SLOT_TAG = 'motir-slot'

/** The id of the JSON block that carries the page's island context. */
export const PAGE_CONTEXT_ID = 'motir-page'

/**
 * An island's server-rendered children, handed back to it as markup: at build
 * from the slot just rendered (`lib/island.tsx`), in the browser from the
 * slot the build wrote (`lib/hydrateIslands.tsx`). Here, beside the tag, so
 * the browser bundle never imports the build's renderer.
 */
export function IslandSlot({ html }: { html: string }) {
  return createElement(ISLAND_SLOT_TAG, {
    style: { display: 'contents' },
    dangerouslySetInnerHTML: { __html: html },
  })
}

/**
 * The key a rendered-node prop travels under in `data-props`: its markup,
 * written at build (`lib/island.tsx`).
 */
export const ISLAND_NODE_KEY = '$motirNode'

/**
 * An island's props as the component receives them: every node a prop held,
 * at any depth, back as its build-time markup in an `IslandSlot`. The build's
 * render and the browser's hydration both read the props through this, so the
 * two cannot render a node differently.
 */
export function decodeIslandProps(
  props: Record<string, unknown>,
): Record<string, unknown> {
  const decode = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(decode)
    if (value === null || typeof value !== 'object') return value
    const html = (value as Record<string, unknown>)[ISLAND_NODE_KEY]
    if (typeof html === 'string')
      return createElement(IslandSlot, { html }) as ReactNode
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, decode(item)]),
    )
  }
  return decode(props) as Record<string, unknown>
}
