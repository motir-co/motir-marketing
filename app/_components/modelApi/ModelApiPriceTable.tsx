'use client'

import { useEffect, useState } from 'react'
import { Spinner } from '@motir/design-system'
import { useCopy, usePageLocale } from '@/lib/copy'
import {
  fetchModelPrices,
  type ModelPrice,
  type PriceWindow,
  type TokenPrice,
  type UnitPrice,
  type UsdPerMillionTokens,
} from './priceTableApi'

/*
 * THE PER-MODEL PRICE TABLE (MOTIR-13069): the island the /docs/model-api page
 * mounts in its `priceTable` slot. It reads the public prices answer in the
 * reader's browser on every page load and renders every model the answer lists
 * at the price the answer carries.
 *
 * Every label comes from the locale's `modelApiDocs` catalogue, and the island
 * adds no `lang="en"` region: the catalogue is translated into every locale.
 * The prices, model ids, providers, units and weekday names are single values
 * of the answer, shown exactly as it sends them.
 */

type State =
  | { kind: 'loading' }
  | { kind: 'ok'; models: ModelPrice[] }
  | { kind: 'unavailable' }

type Words = ReturnType<typeof useCopy>['modelApiDocs']

const CELL =
  'border border-(--el-border) px-2.5 py-2 align-top text-(--el-text-secondary)'
const HEAD =
  'border border-(--el-border) bg-(--el-surface-soft) px-2.5 py-2 text-left font-semibold text-(--el-text-strong)'

/** HH:MM (UTC) of a minute past midnight. */
function clock(minute: number): string {
  const h = String(Math.floor(minute / 60)).padStart(2, '0')
  const m = String(minute % 60).padStart(2, '0')
  return `${h}:${m}`
}

function windowRange(window: PriceWindow): string {
  const { startMinute, endMinute } = window
  if (startMinute === null || endMinute === null) return window.days.join(', ')
  return `${window.days.join(', ')} ${clock(startMinute)}–${clock(endMinute)} UTC`
}

export function ModelApiPriceTableIsland() {
  const words = useCopy().modelApiDocs
  const locale = usePageLocale()
  const [state, setState] = useState<State>({ kind: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    let current = true
    void fetchModelPrices(fetch, undefined, controller.signal).then(
      (result) => {
        if (!current) return
        setState(
          result.kind === 'ok'
            ? { kind: 'ok', models: result.value }
            : { kind: 'unavailable' },
        )
      },
    )
    return () => {
      current = false
      controller.abort()
    }
  }, [])

  if (state.kind === 'loading') {
    return (
      <p className="flex items-center gap-2 text-[13px] text-(--el-text-secondary)">
        <Spinner size="sm" />
        {words.loading}
      </p>
    )
  }
  if (state.kind === 'unavailable') {
    return (
      <p role="status" className="text-[13px] text-(--el-text-secondary)">
        {words.unavailable}
      </p>
    )
  }

  const usd = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 6,
  })
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-[13px]">
        <thead>
          <tr>
            <th className={HEAD}>{words.columnModel}</th>
            <th className={HEAD}>{words.columnInput}</th>
            <th className={HEAD}>{words.columnOutput}</th>
            <th className={HEAD}>{words.columnCacheRead}</th>
            <th className={HEAD}>{words.columnCacheWrite}</th>
            <th className={HEAD}>{words.columnHourlyWindow}</th>
            <th className={HEAD}>{words.columnPerUnit}</th>
          </tr>
        </thead>
        <tbody>
          {state.models.map((entry, index) =>
            entry.kind === 'token' ? (
              <TokenRows
                key={`${entry.model}-${index}`}
                entry={entry}
                words={words}
                money={usd.format}
              />
            ) : (
              <UnitRow
                key={`${entry.model}-${index}`}
                entry={entry}
                words={words}
                money={usd.format}
              />
            ),
          )}
        </tbody>
      </table>
    </div>
  )
}

function ModelCell({ entry }: { entry: ModelPrice }) {
  return (
    <td className={CELL}>
      <code>{entry.model}</code>
      {entry.provider !== null ? <> · {entry.provider}</> : null}
    </td>
  )
}

function TokenCells({
  prices,
  words,
  money,
}: {
  prices: UsdPerMillionTokens
  words: Words
  money: (n: number) => string
}) {
  return (
    <>
      {[prices.input, prices.output, prices.cacheRead, prices.cacheWrite].map(
        (figure, i) => (
          <td key={i} className={CELL}>
            {money(figure)} {words.unitPerMillionTokens}
          </td>
        ),
      )}
    </>
  )
}

function TokenRows({
  entry,
  words,
  money,
}: {
  entry: TokenPrice
  words: Words
  money: (n: number) => string
}) {
  return (
    <>
      <tr>
        <ModelCell entry={entry} />
        <TokenCells
          prices={entry.usdPerMillionTokens}
          words={words}
          money={money}
        />
        <td className={CELL} />
        <td className={CELL} />
      </tr>
      {entry.windows.map((window, i) => (
        <tr key={i}>
          <td className={CELL} />
          <TokenCells
            prices={window.usdPerMillionTokens}
            words={words}
            money={money}
          />
          <td className={CELL}>{windowRange(window)}</td>
          <td className={CELL} />
        </tr>
      ))}
    </>
  )
}

function UnitRow({
  entry,
  words,
  money,
}: {
  entry: UnitPrice
  words: Words
  money: (n: number) => string
}) {
  return (
    <tr>
      <ModelCell entry={entry} />
      <td className={CELL} colSpan={4} />
      <td className={CELL} />
      <td className={CELL}>
        {money(entry.usdPerUnit)} {words.unitPerUnit}
        {' · '}
        {entry.variant} {entry.unit}
      </td>
    </tr>
  )
}
