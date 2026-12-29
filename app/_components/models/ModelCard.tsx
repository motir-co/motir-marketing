'use client'

import { useId, useState, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@motir/design-system'
import { format, formatRich } from '@/lib/copy'
import { AllPrices, hasMorePrices } from './AllPrices'
import { isInputImage, type Model, type UnitRate } from './catalogue'
import {
  CopyId,
  FOCUS,
  InputsAndOutputs,
  MONO,
  ProviderMark,
  SECONDARY,
} from './parts'
import { useSpeaker, type Speaker } from './words'

/*
 * ONE MODEL (MOTIR-13671): its name, what it takes in and gives back, its ID to
 * copy, and one line of facts ending in its price. A fact the list does not
 * give is left out with its separator; there is never a dash or "unknown".
 */

const strong = (text: string) => (
  <b className="font-semibold text-(--el-text-strong)">{text}</b>
)

/**
 * "$0.02 per image", or "From $0.02 per image" when its variants differ. The
 * price of an image sent in is left to All prices.
 */
function unitPrice(all: readonly UnitRate[], say: Speaker): ReactNode {
  const made = all.filter((rate) => !isInputImage(rate))
  const units = made.length > 0 ? made : all
  const lowest = units.reduce((a, b) => (b.usd < a.usd ? b : a))
  if (lowest.unit === 'free') return strong(say.words.free)
  const price = formatRich(say.perUnit(lowest), {
    price: strong(say.money(lowest.usd)),
  })
  return units.every((u) => u.usd === lowest.usd)
    ? price
    : formatRich(say.words.fromPrice, { price })
}

function factsOf(model: Model, say: Speaker): ReactNode[] {
  const { words, money } = say
  const facts: ReactNode[] = []
  if (model.provider !== null)
    facts.push(format(words.by, { provider: say.provider(model.provider) }))
  if (model.released)
    facts.push(
      formatRich(words.released, {
        date: <time dateTime={model.released}>{say.date(model.released)}</time>,
      }),
    )
  if (model.context)
    facts.push(format(words.context, { size: say.size(model.context) }))
  if (model.token) {
    const { input, output } = model.token
    facts.push(formatRich(words.inputRate, { price: strong(money(input)) }))
    facts.push(formatRich(words.outputRate, { price: strong(money(output)) }))
  } else facts.push(unitPrice(model.units, say))
  if (model.windows.length > 0) facts.push(words.changesAtHours)
  return facts
}

function Facts({ model }: Readonly<{ model: Model }>) {
  const facts = factsOf(model, useSpeaker())
  return (
    <ul
      className={cn(
        'm-0 flex min-w-0 list-none flex-wrap gap-x-2 gap-y-1 p-0 text-[13px]',
        SECONDARY,
      )}
    >
      {facts.map((fact, i) => (
        <li key={i} className="flex gap-2">
          <span>{fact}</span>
          {i < facts.length - 1 ? <span aria-hidden="true">·</span> : null}
        </li>
      ))}
    </ul>
  )
}

/** The name with its ID under it, or the ID alone when the list has no name. */
function Title({ model }: Readonly<{ model: Model }>) {
  return (
    <h4 className="m-0 flex min-w-0 items-center gap-2.5 text-[16px] font-semibold text-(--el-text-strong)">
      <ProviderMark provider={model.provider} className="size-7" />
      {model.name ? (
        <span className="min-w-0 break-words">{model.name}</span>
      ) : (
        <code className={cn('min-w-0 text-[15px] break-all', MONO)}>
          {model.id}
        </code>
      )}
    </h4>
  )
}

export function ModelCard({ model }: Readonly<{ model: Model }>) {
  const { words, title } = useSpeaker()
  const [open, setOpen] = useState(false)
  const pricesId = useId()
  return (
    <li
      data-model={model.id}
      className="grid gap-1.5 border-t border-(--el-border-soft) py-4 first:border-t-0"
    >
      <div className="flex flex-col gap-x-4 gap-y-1 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-center gap-1">
          <Title model={model} />
          {model.name ? null : <CopyId id={model.id} />}
        </div>
        <InputsAndOutputs model={model} className="lg:flex-none" />
      </div>
      {model.name ? (
        <div className="flex min-w-0 items-center gap-1">
          <code className={cn('min-w-0 truncate text-[13px]', MONO, SECONDARY)}>
            {model.id}
          </code>
          <CopyId id={model.id} />
        </div>
      ) : null}
      <div className="flex flex-col items-start gap-x-4 gap-y-2 lg:flex-row lg:items-center lg:justify-between">
        <Facts model={model} />
        {hasMorePrices(model) ? (
          <button
            type="button"
            aria-expanded={open}
            aria-controls={open ? pricesId : undefined}
            aria-label={format(words.allPricesFor, { model: title(model) })}
            onClick={() => setOpen(!open)}
            className={cn(
              'inline-flex flex-none items-center gap-1 rounded-(--radius-control) px-(--spacing-control-x-6) py-(--spacing-control-y-2) text-[13px] font-medium text-(--el-link) hover:bg-(--el-surface) max-lg:-ml-1.5',
              FOCUS,
            )}
          >
            {words.allPrices}
            <ChevronDown
              aria-hidden="true"
              className={cn('size-3.5', open && 'rotate-180')}
            />
          </button>
        ) : null}
      </div>
      {open ? <AllPrices model={model} id={pricesId} /> : null}
    </li>
  )
}
