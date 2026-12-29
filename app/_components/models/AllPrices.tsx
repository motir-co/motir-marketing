'use client'

import { cn } from '@motir/design-system'
import { format } from '@/lib/copy'
import type { UsdPerMillionTokens } from '../modelApi/priceTableApi'
import type { Model, UnitRate } from './catalogue'
import { FOCUS, SECONDARY } from './parts'
import { useSpeaker } from './words'

/*
 * Every price of one model, opened under its card (MOTIR-13671): the standard
 * token prices and one row per scheduled window, and one row per variant for a
 * model priced per unit.
 */

const TH = cn(
  'px-(--spacing-control-x-8) py-(--spacing-control-y-4) text-right text-[12px] font-medium first:text-left',
  SECONDARY,
)
const TD =
  'px-(--spacing-control-x-8) py-(--spacing-control-y-4) text-right text-[13px] tabular-nums text-(--el-text) first:text-left'
const NOTE = cn(
  'sticky left-0 m-0 px-(--spacing-control-x-8) pb-1 text-[12px]',
  SECONDARY,
)

/** The four token prices in the order every table of the page shows them. */
export const tokenPrices = (p: UsdPerMillionTokens) => [
  p.input,
  p.output,
  p.cacheRead,
  p.cacheWrite,
]

function TokenRow({
  when,
  prices,
}: Readonly<{ when: string; prices: UsdPerMillionTokens }>) {
  const { money } = useSpeaker()
  return (
    <tr className="border-t border-(--el-border)">
      <th scope="row" className={cn(TD, 'font-medium')}>
        {when}
      </th>
      {tokenPrices(prices).map((price, i) => (
        <td key={i} className={TD}>
          {money(price)}
        </td>
      ))}
    </tr>
  )
}

function TokenPrices({ model }: Readonly<{ model: Model }>) {
  const { words, window } = useSpeaker()
  const scheduled = model.windows.length > 0
  const heads = [
    words.when,
    words.input,
    words.output,
    words.cacheRead,
    words.cacheWrite,
  ]
  return (
    <>
      <p className={NOTE}>
        {words.perMillionUnit}
        {scheduled ? `. ${words.scheduledNote}` : null}
      </p>
      <table className="w-full min-w-[420px] border-collapse">
        <thead>
          <tr>
            {heads.map((head) => (
              <th key={head} scope="col" className={TH}>
                {head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <TokenRow
            when={scheduled ? words.standard : words.anyTime}
            prices={model.token!}
          />
          {model.windows.map((w, i) => (
            <TokenRow key={i} when={window(w)} prices={w.usdPerMillionTokens} />
          ))}
        </tbody>
      </table>
    </>
  )
}

function UnitPrices({ units }: Readonly<{ units: readonly UnitRate[] }>) {
  const { words, unitPrice, variant } = useSpeaker()
  return (
    <table className="w-full border-collapse">
      <thead>
        <tr>
          <th scope="col" className={TH}>
            {words.variant}
          </th>
          <th scope="col" className={TH}>
            {words.price}
          </th>
        </tr>
      </thead>
      <tbody>
        {units.map((rate, i) => (
          <tr key={i} className="border-t border-(--el-border)">
            <th scope="row" className={cn(TD, 'font-medium')}>
              {variant(rate)}
            </th>
            <td className={TD}>{unitPrice(rate)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** Whether the card's own line leaves a price out. */
export const hasMorePrices = (model: Model) =>
  model.token !== null || model.units.length > 1

export function AllPrices({
  model,
  id,
}: Readonly<{ model: Model; id: string }>) {
  const { words, title } = useSpeaker()
  return (
    <div
      id={id}
      role="region"
      aria-label={format(words.allPricesFor, { model: title(model) })}
      tabIndex={0}
      className={cn(
        'relative overflow-x-auto rounded-(--radius-control) bg-(--el-surface-soft) px-(--spacing-control-x-8) py-(--spacing-control-y-8)',
        FOCUS,
      )}
    >
      {model.token ? <TokenPrices model={model} /> : null}
      {model.units.length > 0 ? <UnitPrices units={model.units} /> : null}
    </div>
  )
}
