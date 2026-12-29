'use client'

import { useState, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { Checkbox, cn } from '@motir/design-system'
import { format } from '@/lib/copy'
import {
  CONTEXT_STOPS,
  inputChoices,
  PRICE_STOPS,
  providerChoices,
  type Choice,
  type Filters,
  type Model,
} from './catalogue'
import { FOCUS, SECONDARY } from './parts'
import { useSpeaker } from './words'

/*
 * THE FILTERS (MOTIR-13671): the rail beside the list, and the same groups in
 * the dialog of a narrow screen. Every choice is built from the list the page
 * just read, and its count is of the whole list, so it does not move as filters
 * change.
 */

function Group({
  title,
  value,
  children,
}: Readonly<{ title: string; value?: string; children: ReactNode }>) {
  const [open, setOpen] = useState(true)
  return (
    <div className="border-b border-(--el-border-soft) py-2 last:border-b-0">
      <h3 className="m-0">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className={cn(
            'flex w-full items-center justify-between gap-2 rounded-(--radius-control) px-(--spacing-control-x-8) py-(--spacing-control-y-8) text-left text-[14px] font-semibold text-(--el-text-strong) hover:bg-(--el-surface)',
            FOCUS,
          )}
        >
          <span>
            {title}
            {value ? (
              <span className={cn('ml-2 text-[13px] font-normal', SECONDARY)}>
                {value}
              </span>
            ) : null}
          </span>
          <ChevronDown
            aria-hidden="true"
            className={cn('size-4 flex-none', !open && '-rotate-90')}
          />
        </button>
      </h3>
      {open ? (
        <div className="px-(--spacing-control-x-8) pt-1 pb-2">{children}</div>
      ) : null}
    </div>
  )
}

function Checks({
  choices,
  chosen,
  label,
  onChange,
}: Readonly<{
  choices: readonly Choice[]
  chosen: readonly string[]
  label: (value: string) => string
  onChange: (chosen: string[]) => void
}>) {
  const { words } = useSpeaker()
  return (
    <div className="grid gap-2">
      {choices.map(({ value, count }) => (
        <div
          key={value}
          className="flex items-center justify-between gap-2 text-[14px]"
        >
          <Checkbox
            labelVisible
            label={label(value)}
            checked={chosen.includes(value)}
            onChange={(on) =>
              onChange(
                on ? [...chosen, value] : chosen.filter((v) => v !== value),
              )
            }
            stateLabels={{
              checked: words.selected,
              unchecked: words.notSelected,
            }}
          />
          <span className={cn('text-[12px] tabular-nums', SECONDARY)}>
            {count}
            <span className="sr-only"> {words.modelsWord}</span>
          </span>
        </div>
      ))}
    </div>
  )
}

/** One stop of a range: the value it filters by, and the words that say it. */
interface Stop {
  value: number | null
  text: string
}

function Range({
  label,
  stops,
  value,
  ends,
  onChange,
}: Readonly<{
  label: string
  stops: readonly Stop[]
  value: number | null
  ends: readonly [string, string]
  onChange: (value: number | null) => void
}>) {
  const at = Math.max(
    0,
    stops.findIndex((stop) => stop.value === value),
  )
  return (
    <div className="grid gap-1">
      <input
        type="range"
        min={0}
        max={stops.length - 1}
        step={1}
        value={at}
        aria-label={label}
        aria-valuetext={stops[at]!.text}
        onChange={(event) => onChange(stops[Number(event.target.value)]!.value)}
        className={cn('w-full accent-(--el-accent)', FOCUS)}
      />
      <div className={cn('flex justify-between text-[12px]', SECONDARY)}>
        <span>{ends[0]}</span>
        <span>{ends[1]}</span>
      </div>
    </div>
  )
}

const textAt = (stops: readonly Stop[], value: number | null) =>
  stops.find((stop) => stop.value === value)?.text

function ContextGroup({ value, onChange }: Readonly<RangeGroupProps>) {
  const { words, size } = useSpeaker()
  const stops: Stop[] = [
    { value: null, text: words.any },
    ...CONTEXT_STOPS.map((stop) => ({
      value: stop,
      text: format(words.atLeast, { size: size(stop) }),
    })),
  ]
  return (
    <Group title={words.contextLength} value={textAt(stops, value)}>
      <Range
        label={words.contextLength}
        stops={stops}
        value={value}
        ends={[words.any, size(CONTEXT_STOPS.at(-1)!)]}
        onChange={onChange}
      />
    </Group>
  )
}

interface RangeGroupProps {
  value: number | null
  onChange: (value: number | null) => void
}

function PriceGroup({
  title,
  label,
  value,
  onChange,
}: Readonly<RangeGroupProps & { title: string; label: string }>) {
  const { words, money } = useSpeaker()
  const stops: Stop[] = [
    ...PRICE_STOPS.map((stop) => ({
      value: stop,
      text:
        stop === 0 ? words.free : format(words.upTo, { price: money(stop) }),
    })),
    { value: null, text: words.any },
  ]
  return (
    <Group title={title} value={textAt(stops, value)}>
      <Range
        label={label}
        stops={stops}
        value={value}
        ends={[words.free, words.any]}
        onChange={onChange}
      />
      <p className={cn('m-0 mt-1 text-[12px]', SECONDARY)}>
        {words.perMillionUnit}
      </p>
    </Group>
  )
}

export function FilterRail({
  models,
  filters,
  onChange,
}: Readonly<{
  /** The whole list, whatever is filtered. */
  models: readonly Model[]
  filters: Filters
  onChange: (filters: Filters) => void
}>) {
  const { words, modality, provider } = useSpeaker()
  const set = (part: Partial<Filters>) => onChange({ ...filters, ...part })
  return (
    <>
      <Group title={words.inputTypes}>
        <Checks
          choices={inputChoices(models)}
          chosen={filters.inputs}
          label={modality}
          onChange={(inputs) => set({ inputs })}
        />
      </Group>
      <Group title={words.providers}>
        <Checks
          choices={providerChoices(models)}
          chosen={filters.providers}
          label={provider}
          onChange={(providers) => set({ providers })}
        />
      </Group>
      <ContextGroup
        value={filters.context}
        onChange={(context) => set({ context })}
      />
      <PriceGroup
        title={words.inputPrice}
        label={words.inputPriceLabel}
        value={filters.inputPrice}
        onChange={(inputPrice) => set({ inputPrice })}
      />
      <PriceGroup
        title={words.outputPrice}
        label={words.outputPriceLabel}
        value={filters.outputPrice}
        onChange={(outputPrice) => set({ outputPrice })}
      />
    </>
  )
}
