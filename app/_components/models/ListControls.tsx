'use client'

import { useRef, useState, type Ref } from 'react'
import { LayoutList, ListFilter, Search, Table2, X } from 'lucide-react'
import {
  Button,
  cn,
  Combobox,
  Input,
  Modal,
  Segmented,
} from '@motir/design-system'
import { format } from '@/lib/copy'
import {
  filterCount,
  typeChoices,
  type Ask,
  type Filters,
  type Model,
} from './catalogue'
import { FilterRail } from './FilterRail'
import { FOCUS } from './parts'
import { useSpeaker, type Speaker } from './words'

/*
 * The controls above the list (MOTIR-13671): search, sort and view, the type
 * buttons, and the line that says how many models match and by which filters.
 */

export type Change = (part: Partial<Ask>) => void

interface ControlsProps {
  models: readonly Model[]
  ask: Ask
  onChange: Change
}

function SearchBox({ ask, onChange }: Readonly<ControlsProps>) {
  const { words } = useSpeaker()
  return (
    <Input
      type="search"
      aria-label={words.searchLabel}
      placeholder={words.searchPlaceholder}
      value={ask.q}
      onChange={(event) => onChange({ q: event.target.value })}
      addonStart={<Search aria-hidden="true" className="size-4" />}
    />
  )
}

function SortBox({
  ask,
  onChange,
  className,
}: Readonly<ControlsProps & { className: string }>) {
  const { words } = useSpeaker()
  return (
    <Combobox
      label={words.sortLabel}
      options={[
        { value: 'newest', label: words.sortNewest },
        { value: 'price', label: words.sortPrice },
        { value: 'context', label: words.sortContext },
      ]}
      value={ask.sort}
      onChange={(sort) => onChange({ sort })}
      className={className}
    />
  )
}

function ViewSwitch({ ask, onChange }: Readonly<ControlsProps>) {
  const { words } = useSpeaker()
  return (
    <Segmented
      label={words.viewLabel}
      value={ask.view}
      onChange={(view) => onChange({ view })}
      options={[
        {
          value: 'list',
          label: words.viewList,
          icon: <LayoutList className="size-4" />,
        },
        {
          value: 'table',
          label: words.viewTable,
          icon: <Table2 className="size-4" />,
        },
      ]}
    />
  )
}

function DialogActions({
  matching,
  onClear,
  onShow,
}: Readonly<{ matching: number; onClear: () => void; onShow: () => void }>) {
  const { words, showModels } = useSpeaker()
  return (
    <>
      <Button variant="ghost" onClick={onClear}>
        {words.clearFilters}
      </Button>
      <Button className="flex-1" onClick={onShow}>
        {showModels(matching)}
      </Button>
    </>
  )
}

function DialogOpener({
  ask,
  open,
  onOpen,
  ref,
}: Readonly<{
  ask: Ask
  open: boolean
  onOpen: () => void
  ref: Ref<HTMLButtonElement>
}>) {
  const { words } = useSpeaker()
  const count = filterCount(ask.filters)
  return (
    <Button
      ref={ref}
      variant="secondary"
      leftIcon={<ListFilter className="size-4" />}
      aria-haspopup="dialog"
      aria-expanded={open}
      onClick={onOpen}
    >
      {count > 0 ? format(words.filtersCount, { count }) : words.filters}
    </Button>
  )
}

/** The rail's groups in a dialog, for a screen too narrow to hold both. */
function FiltersDialog({
  models,
  ask,
  onChange,
  onClear,
  matching,
}: Readonly<ControlsProps & { onClear: () => void; matching: number }>) {
  const { words } = useSpeaker()
  const [open, setOpen] = useState(false)
  const opener = useRef<HTMLButtonElement>(null)
  return (
    <>
      <DialogOpener
        ref={opener}
        ask={ask}
        open={open}
        onOpen={() => setOpen(true)}
      />
      <Modal
        open={open}
        onOpenChange={setOpen}
        title={words.filters}
        closeLabel={words.closeFilters}
        // The dialog is opened by state, so Radix has no trigger to go back to.
        onCloseAutoFocus={(event) => {
          event.preventDefault()
          opener.current?.focus()
        }}
      >
        <Modal.Body>
          <FilterRail
            models={models}
            filters={ask.filters}
            onChange={(filters: Filters) => onChange({ filters })}
          />
        </Modal.Body>
        <Modal.Footer>
          <DialogActions
            matching={matching}
            onClear={onClear}
            onShow={() => setOpen(false)}
          />
        </Modal.Footer>
      </Modal>
    </>
  )
}

export function ListBar({
  wide,
  onClear,
  matching,
  ...controls
}: Readonly<
  ControlsProps & { wide: boolean; onClear: () => void; matching: number }
>) {
  if (wide)
    return (
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <SearchBox {...controls} />
        </div>
        <SortBox {...controls} className="w-[250px]" />
        <ViewSwitch {...controls} />
      </div>
    )
  return (
    <div className="grid gap-3">
      <SearchBox {...controls} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FiltersDialog {...controls} onClear={onClear} matching={matching} />
        <ViewSwitch {...controls} />
      </div>
      <SortBox {...controls} className="w-full" />
    </div>
  )
}

export function TypeButtons({
  models,
  matching,
  ask,
  onChange,
}: Readonly<ControlsProps & { matching: readonly Model[] }>) {
  const { words, type } = useSpeaker()
  const choices = [
    { value: null, label: words.typeAll, count: matching.length },
    ...typeChoices(models, matching).map(({ value, count }) => ({
      value,
      label: type(value),
      count,
    })),
  ]
  // `relative`, so the hidden words of a tab out of view are clipped with it
  // rather than widening the page.
  return (
    <div
      role="group"
      aria-label={words.typeLabel}
      className="relative flex gap-1 overflow-x-auto border-b border-(--el-border)"
    >
      {choices.map(({ value, label, count }) => (
        <button
          key={value ?? ''}
          type="button"
          aria-pressed={value === ask.type}
          onClick={() => onChange({ type: value })}
          className={cn(
            'inline-flex flex-none items-center gap-1.5 border-b-2 px-(--spacing-control-x-12) py-(--spacing-control-y-8) text-[14px]',
            FOCUS,
            'focus-visible:-outline-offset-2',
            value === ask.type
              ? 'border-(--el-accent) font-semibold text-(--el-text-strong)'
              : 'border-transparent text-(--el-text-secondary) hover:text-(--el-text)',
          )}
        >
          {label}
          <span className="text-[12px] tabular-nums">
            {count}
            <span className="sr-only"> {words.modelsWord}</span>
          </span>
        </button>
      ))}
    </div>
  )
}

interface Chip {
  text: string
  without: Partial<Ask>
}

/** One chip per active filter, each with the ask it leaves when removed. */
function chipsOf({ q, filters }: Ask, say: Speaker): Chip[] {
  const { words, money, size, modality, provider } = say
  const chip = (text: string, part: Partial<Filters>): Chip => ({
    text,
    without: { filters: { ...filters, ...part } },
  })
  const { context, inputPrice, outputPrice } = filters
  const price = (limit: number, free: string, upTo: string) =>
    limit === 0 ? free : format(upTo, { price: money(limit) })
  const but = (list: readonly string[], value: string) =>
    list.filter((item) => item !== value)
  const chips = [
    ...filters.inputs.map((type) =>
      chip(format(words.chipInputType, { type: modality(type) }), {
        inputs: but(filters.inputs, type),
      }),
    ),
    ...filters.providers.map((name) =>
      chip(provider(name), { providers: but(filters.providers, name) }),
    ),
  ]
  if (context !== null)
    chips.push(
      chip(format(words.chipContext, { size: size(context) }), {
        context: null,
      }),
    )
  if (inputPrice !== null) {
    const text = price(inputPrice, words.chipInputFree, words.chipInputPrice)
    chips.push(chip(text, { inputPrice: null }))
  }
  if (outputPrice !== null) {
    const text = price(outputPrice, words.chipOutputFree, words.chipOutputPrice)
    chips.push(chip(text, { outputPrice: null }))
  }
  const query = q.trim()
  if (query !== '')
    chips.push({
      text: format(words.searchChip, { query }),
      without: { q: '' },
    })
  return chips
}

function ChipButton({
  text,
  onRemove,
}: Readonly<{ text: string; onRemove: () => void }>) {
  const { words } = useSpeaker()
  return (
    <button
      type="button"
      aria-label={format(words.removeFilter, { filter: text })}
      onClick={onRemove}
      className={cn(
        'inline-flex items-center gap-1 rounded-(--radius-badge) border border-(--el-border) bg-(--el-tint-lavender) px-(--spacing-chip-x-8) py-(--spacing-chip-y) text-[13px] text-(--el-text-strong)',
        FOCUS,
      )}
    >
      {text}
      <X aria-hidden="true" className="size-3.5" />
    </button>
  )
}

export function ResultLine({
  ask,
  shown,
  total,
  onChange,
  onClear,
}: Readonly<{
  ask: Ask
  shown: number
  total: number
  onChange: Change
  onClear: () => void
}>) {
  const say = useSpeaker()
  const { words } = say
  const line = useRef<HTMLParagraphElement>(null)
  const chips = chipsOf(ask, say)
  // A pressed chip is gone, so the reader is put on the line that says what it
  // changed rather than at the top of the page.
  const andStay = (act: () => void) => () => {
    act()
    line.current?.focus()
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <p
        ref={line}
        role="status"
        tabIndex={-1}
        className="m-0 mr-1 text-[13px] text-(--el-text) focus:outline-none"
      >
        {shown === total ? say.models(total) : say.modelsOf(shown, total)}
      </p>
      {chips.map(({ text, without }) => (
        <ChipButton
          key={text}
          text={text}
          onRemove={andStay(() => onChange(without))}
        />
      ))}
      {chips.length > 0 || ask.type !== null ? (
        <Button variant="ghost" size="sm" onClick={andStay(onClear)}>
          {words.clearFilters}
        </Button>
      ) : null}
    </div>
  )
}
