'use client'

import { cn } from '@motir/design-system'
import { format } from '@/lib/copy'
import { tokenPrices } from './AllPrices'
import { isInputImage, type Model, type ProviderGroup } from './catalogue'
import { CopyId, FOCUS, InputsAndOutputs, MONO, SECONDARY } from './parts'
import { useSpeaker } from './words'

/*
 * The Table view of one provider's models (MOTIR-13671): every price in a
 * column, scheduled windows as rows under their model. Wider than its column,
 * it scrolls inside its own region and never the page.
 */

const HEAD = cn(
  'px-(--spacing-control-x-8) py-(--spacing-control-y-8) text-left align-bottom text-[12px] font-semibold',
  SECONDARY,
)
const CELL =
  'px-(--spacing-control-x-8) py-(--spacing-control-y-8) align-top text-[13px] text-(--el-text)'
const FIGURE = 'text-right tabular-nums'

function Heads() {
  const { words } = useSpeaker()
  const figures = [
    words.columnContext,
    words.input,
    words.output,
    words.cacheRead,
    words.cacheWrite,
  ]
  return (
    <tr>
      <th scope="col" className={cn(HEAD, 'w-[27%]')}>
        {words.columnModel}
      </th>
      <th scope="col" className={cn(HEAD, 'w-[18%]')}>
        {words.columnTypes}
      </th>
      <th scope="col" className={HEAD}>
        {words.columnReleased}
      </th>
      {figures.map((figure) => (
        <th key={figure} scope="col" className={cn(HEAD, 'text-right')}>
          {figure}
        </th>
      ))}
    </tr>
  )
}

function ModelName({ model }: Readonly<{ model: Model }>) {
  return (
    <th scope="row" className={cn(CELL, 'text-left font-normal')}>
      {model.name ? (
        <span className="block font-semibold text-(--el-text-strong)">
          {model.name}
        </span>
      ) : null}
      <span className="flex items-center gap-1">
        <code
          className={cn(
            'text-[12px]',
            MONO,
            model.name ? SECONDARY : 'font-semibold text-(--el-text-strong)',
          )}
        >
          {model.id}
        </code>
        <CopyId id={model.id} />
      </span>
    </th>
  )
}

function Prices({ model }: Readonly<{ model: Model }>) {
  const { money, unitPrice } = useSpeaker()
  if (model.token)
    return tokenPrices(model.token).map((price, i) => (
      <td key={i} className={cn(CELL, FIGURE)}>
        {money(price)}
      </td>
    ))
  return (
    <td colSpan={4} className={cn(CELL, FIGURE)}>
      {model.units.map((rate, i) => (
        <span key={i} className="block">
          {unitPrice(rate)}
          {rate.variant && !isInputImage(rate) ? ` · ${rate.variant}` : null}
        </span>
      ))}
    </td>
  )
}

function Rows({ model }: Readonly<{ model: Model }>) {
  const say = useSpeaker()
  return (
    <>
      <tr data-model={model.id} className="border-t border-(--el-border-soft)">
        <ModelName model={model} />
        <td className={CELL}>
          <InputsAndOutputs model={model} />
        </td>
        <td className={cn(CELL, 'whitespace-nowrap')}>
          {model.released ? (
            <time dateTime={model.released}>{say.date(model.released)}</time>
          ) : null}
        </td>
        <td className={cn(CELL, FIGURE)}>
          {model.context ? say.size(model.context) : null}
        </td>
        <Prices model={model} />
      </tr>
      {model.windows.map((window, i) => (
        <tr key={i}>
          <th
            scope="row"
            colSpan={4}
            className={cn(CELL, 'pt-0 text-right font-normal', SECONDARY)}
          >
            <span className="sr-only">{say.title(model)}, </span>
            {say.window(window)}
          </th>
          {tokenPrices(window.usdPerMillionTokens).map((price, j) => (
            <td key={j} className={cn(CELL, FIGURE, 'pt-0')}>
              {say.money(price)}
            </td>
          ))}
        </tr>
      ))}
    </>
  )
}

export function ModelTable({ group }: Readonly<{ group: ProviderGroup }>) {
  const { words, provider } = useSpeaker()
  const region = format(words.tableRegion, {
    provider: provider(group.provider),
  })
  return (
    <div
      role="region"
      aria-label={region}
      tabIndex={0}
      className={cn('relative overflow-x-auto', FOCUS)}
    >
      <table className="w-full min-w-[900px] border-collapse">
        <caption
          className={cn(
            'px-(--spacing-control-x-8) pt-2 text-left text-[12px]',
            SECONDARY,
          )}
        >
          <span className="sr-only">{region}. </span>
          {words.tableCaption}
        </caption>
        <thead>
          <Heads />
        </thead>
        <tbody>
          {group.models.map((model) => (
            <Rows key={model.id} model={model} />
          ))}
        </tbody>
      </table>
    </div>
  )
}
