# Design notes — `design/models/` (Motir Gateway, motir.co/models)

## Design system — read first

- `package.json` depends on `@motir/design-system` `0.24.1`; `app/globals.css` imports
  `@motir/design-system/theme.css`. **Verdict: ON MOTIR DESIGN.**
- Axes, from `lib/siteDefaults.ts`: `data-style="hand-drawn-indie"`, `data-palette="motir"`,
  `data-type="grotesk"`, light by default.
- The mocks are built with `renderMock` from the package's parts. Theme tokens sit on `<html>`, so
  there are two documents with the same sixteen panels: `models.mock.html` (light) and
  `models--dark.mock.html` (dark).

Package parts: `Button`, `buttonVariants`, `Checkbox`, `Combobox`, `Segmented`,
`Input`, `Pill` (neutral), `EmptyState`, `ErrorState`, `Spinner`. The filter dialog on a narrow
screen is the package's `Modal` (drawn as static markup, because a mock has no portal).

From the product pages, the same parts: hero, eyebrow, section heading, numbered cards.

**New, local to this page:** filter group, range stops, type filter, active-filter chip, provider
group heading, provider mark, model card, prices panel, model table. None is proposed for the
package.

**Data in the mock** is a snapshot of the price list. The page reads model
names, counts and prices from the list each time it loads; none is copied from here. A dashed "Drawing cut here" line is board
chrome: the page shows every model of the group.

## The surface

**This is Motir Gateway's product page.** It says what the product is, how to start, what it costs,
and then lists every model with its price. The prices are what Motir Gateway charges. Work Motir
does itself (planning, agents and the rest) is counted in Motir credits, and the page says so twice:
in the cost cards and in the line above the list.

_Changed from the first version, on review:_ that version was a bare "Models" page, reached by a
"Models" row in the menu and the footer.

Signed out, in every locale, at `/models`. Same width and gutters as the other product pages. Order:

1. **Product hero.** The product-page hero: group and product name with its mark, `h1` "Every model,
   at the provider's price", the lede, and a first call in curl in place of the picture. The call is
   the developer page's own example, built from the configured origin. Actions: **Get an API key**
   (the gateway's keys page), **See models and prices** (moves to the list), **Developer docs** (the
   model API page). It has no idea box: that box starts a Motir project, which this product does not
   need. The build puts the product pages' wave field behind the hero; the mock leaves it out.
2. **How it works.** Four numbered cards: sign in, buy API balance, make a key, call a model.
3. **What it costs.** Three mint cards: no markup; purchase fee 5.5% with a $0.80 minimum; separate
   from Motir credits.
4. **Models and prices.** `h2` "What Motir Gateway charges", one line naming Motir credits with a link
   to the price page, then the filter rail (256px, left) and the list (right).

Parts 1 to 3 are page text. They never wait for the list, so they are the same while it is loading or
unavailable. Panels 3–8 and 14–16 draw part 4 only.

## How people reach it (panel 1)

**Motir Gateway is a product in the Products menu**, last in Infrastructure, after Motir Sandbox, with
its mark, its name and "Every model, at the provider's price". It opens in the same tab. On a narrow
screen it is in the same place in the Menu panel. The product's own address, on the pattern of the
other products, forwards to `/models`, so the page has one address. There is no separate "Models"
link in the header or the footer.

Its mark colour is a new token, `--el-product-gateway`, beside the other `--el-product-*` tokens:
`color-mix(in srgb, var(--color-accent-teal) 55%, var(--color-accent))`.

## Filter rail

Each group's title is a button that opens and closes it (`aria-expanded`); all five start open. A
closed group still shows its value beside the title.

| Group          | Control                                                          | Behaviour                                               |
| -------------- | ---------------------------------------------------------------- | ------------------------------------------------------- |
| Input types    | checkboxes with a count                                          | a model matches when it accepts **every** ticked type   |
| Providers      | checkboxes with a count                                          | a model matches when it is from **any** ticked provider |
| Context length | range, 7 stops: Any, 8K, 32K, 128K, 200K, 400K, 1M               | at least the chosen length                              |
| Input price    | range, 9 stops: Free, $0.10, $0.50, $1, $2.50, $5, $10, $25, Any | at most the chosen price per 1M tokens                  |
| Output price   | the same stops                                                   | the same                                                |

- Options are built from the list, so a provider or a type the site has never seen gets its own row.
- Counts in the rail are of the whole list and do not move as filters change.
- The range is a native `input type="range"`; `aria-valuetext` reads the words shown beside the title.
- A model priced per image, second or character has no token price, so it does not match a price
  filter set below Any. "Free" matches free models. A model that lacks a filtered fact does not match.
- On desktop the rail sticks under the site header and scrolls on its own when taller than the window.

## List column

- **Search** matches name, ID and provider name, as the person types.
- **Sort:** Newest (default), Input price: low to high, Context length: high to low. It orders the
  models inside each group. Groups stay in alphabetical order, with "Other" last. A model without the
  sorted fact goes last in its group.
- **Type filter:** All, Text, Image, Audio, Video, Embeddings, then any other type in the list
  (Moderation and Realtime today). A type with no model in the list has no entry. It is a group of
  buttons with `aria-pressed`. Its counts follow the search and the other filters, and may read 0.
- **Result line** (`role="status"`): "162 models", or "4 of 162 models". Then one chip per active
  filter; pressing a chip removes that filter. **Clear filters** drops the filters, the type and the
  search together, and keeps the sort and the view.

## Provider group (panels 2, 3)

An `h3` holding a button: chevron, provider mark, name, count of the models shown. Pressing it folds
the group. While a group's models scroll, its heading sticks under the site header on
`--el-page-bg`, so a group of 81 still says whose models these are; the next group's heading pushes
it out. A group with no match is not shown. A model without a provider goes in "Other".

The **provider mark** is the first letter of the name on `--el-surface`. No third-party logo is used,
and a new provider needs no artwork. It is decoration: the name is always beside it in words.

## Model card (panels 9–12)

- Line 1: mark, name, and on the right the input types, an arrow, the output types. Every type is an
  icon **and** its word.
- Line 2: the ID in the mono face with a copy button, "Copy model ID …". After a press it reads
  "Copied" for two seconds.
- Line 3: by provider · release date · context length · input price · output price · "Price changes
  at set hours" when the model has scheduled hours. On the right, **All prices**.
- **All prices** opens a panel in the card: one row for the standard price and one per scheduled
  window (days and UTC hours), with input, output, cache read and cache write.
- **No name:** the ID takes the name's place, with its copy button, and line 2 is dropped.
- **Any other missing fact** is left out with its separator. There is never a dash or "unknown".
- **Priced per unit:** "$0.024754 per image", or "From …" when the variants differ. All prices lists
  every variant. One unit price and no variant: no All prices button. A free model reads "Free".

## Table view (panel 4)

One table per provider group, under the same heading. Columns: Model (name over ID, copy button),
Input and output types, Released, Context, Input, Output, Cache read, Cache write. Scheduled windows
are extra rows under the model. A per-unit price spans the four price columns and names its unit and
variant. A missing fact is an empty cell. When the table is wider than its column it scrolls inside
its own focusable region, never the page.

## States

| Panel | State                                                                                           |
| ----- | ----------------------------------------------------------------------------------------------- |
| 2, 4  | list and table with no filter                                                                   |
| 5     | filtered and searched, chips and Clear filters                                                  |
| 6     | no model matches: says so, offers Clear filters; rail and search stay                           |
| 7     | loading: only the list waits                                                                    |
| 8     | unavailable: says so, with Try again, in place of the rail and list; no model or price is drawn |
| 13–16 | narrow                                                                                          |

## Narrow (panels 13–16)

One column: hero, example call, step cards, cost cards, then the list. Search, then **Filters** and List/Table, then sort. The Filters button carries the number
of active filters and opens a dialog with the same groups, **Clear filters** and **Show N models**.
Focus moves into the dialog and returns to the button; Escape closes it. The type filter scrolls
sideways. The card stacks its types under the name.

## Keyboard and names

Tab order is reading order: hero links, example call, rail, search, sort, view, types, chips, then each group's
heading and its cards. Every control is a native button, input or link, or a package part. Focus uses
a 2px `--el-accent-on-surface` outline. Nothing is told by colour or by an icon alone.

## Colour and shape

| Element                              | Tokens                                                                           |
| ------------------------------------ | -------------------------------------------------------------------------------- |
| Names, headings, prices              | `--el-text-strong`                                                               |
| Every secondary line, count and type | `--el-text-secondary`                                                            |
| All prices                           | `--el-link`                                                                      |
| Cost cards                           | `--el-tint-mint` with `--el-text`                                                |
| Step cards, example call             | `--el-card`, `--el-border`, `--radius-card`, `--shadow-card`                     |
| Product mark                         | `--el-product-gateway`                                                           |
| Active-filter chip                   | `--el-tint-lavender`, `--el-text-strong`, `--radius-badge`, `--spacing-chip-x-8` |
| Provider mark                        | `--el-surface`, `--el-border`, `--radius-control`                                |
| Prices panel                         | `--el-surface-soft`, `--radius-control`                                          |
| Selected type                        | `--el-accent` underline and heavier weight                                       |
| Dividers                             | `--el-border` for a group, `--el-border-soft` for a card                         |
| Dialog                               | `--radius-modal`, `--shadow-modal`, `--el-overlay-scrim`                         |

## Copy

| Where             | Words                                                                                                                                                                                                                                                                                                                                                                                                 |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Menu              | Motir Gateway · Every model, at the provider's price                                                                                                                                                                                                                                                                                                                                                  |
| Hero              | Every model, at the provider's price · Motir Gateway is one address for the models you already use. Call them from your own code, and pay in US dollars for what you use. You don't need a Motir plan or a project.                                                                                                                                                                                   |
| Hero links        | Get an API key · See models and prices · Developer docs                                                                                                                                                                                                                                                                                                                                               |
| Example call      | A first call. OpenAI and Anthropic clients work too.                                                                                                                                                                                                                                                                                                                                                  |
| How it works      | From sign-in to a first call · Sign in with Motir: Use your Motir account, or create one on the way in. · Buy API balance: Pay in US dollars. The smallest purchase is $5. · Make an API key: Give it a dollar limit, an end date or a list of models if you like. · Call any model below: Use the OpenAI or the Anthropic format, from any machine.                                                  |
| What it costs     | The provider's price, in dollars · No markup: You pay the provider's price for every call. Motir adds nothing to it. · Purchase fee: Purchases carry a 5.5% fee, with a $0.80 minimum. You see it before you pay. · Separate from Motir credits: Planning, agents and Motir's other features use Motir credits. API balance pays only for calls through Motir Gateway. Neither can pay for the other. |
| Models and prices | What Motir Gateway charges · The price of each model when you call it with a Motir Gateway key. Work Motir does for you is counted in Motir credits instead.                                                                                                                                                                                                                                          |
| Search            | Search by name, ID or provider                                                                                                                                                                                                                                                                                                                                                                        |
| Sort              | Newest · Input price: low to high · Context length: high to low                                                                                                                                                                                                                                                                                                                                       |
| No match          | No model matches · Nothing matches your search and filters together. Clear them to see every model.                                                                                                                                                                                                                                                                                                   |
| Loading           | Loading models and prices…                                                                                                                                                                                                                                                                                                                                                                            |
| Unavailable       | Models and prices can't be shown right now · The price list could not be loaded. Try again in a moment. · Try again                                                                                                                                                                                                                                                                                   |
| Scheduled         | Price changes at set hours · A scheduled price replaces the standard one during its hours.                                                                                                                                                                                                                                                                                                            |

## Left out on purpose

Token usage, ranks, discounts, distillable, ZDR, in-region routing, Compare, Pinned, Discover, a
promo banner and model descriptions. The price list has none of them.
