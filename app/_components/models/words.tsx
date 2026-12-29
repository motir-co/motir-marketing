'use client'

import { createContext, useContext, useMemo, type ReactNode } from 'react'
import type { Locale } from '@/i18n/routing'
import { format, formatIcu, type Copy } from '@/lib/copy'
import type { PriceWindow } from '../modelApi/priceTableApi'
import {
  isInputImage,
  providerName,
  type Model,
  type UnitRate,
} from './catalogue'

/*
 * HOW THE MODEL LIST SAYS THINGS (MOTIR-13671), in the page's language.
 *
 * ⚠️ THE WORDS COME IN AS THE ISLAND'S OWN PROP, not through
 * `CLIENT_COPY_NAMESPACES`: that list goes into every page of the site, and
 * these are some eighty strings one page reads.
 *
 * The list's own names (model, id, provider, and a type or unit this page has no
 * word for) are never translated; dates and money follow the locale. A context
 * length reads "128K" or "1.05M" in every language, as model names spell it.
 */
export type ListWords = Copy['modelsPage']['list']

const WEEK = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
]
/** 2024-01-01 was a Monday. */
const dateOfDay = (index: number) => new Date(Date.UTC(2024, 0, 1 + index))

const clock = (minute: number) =>
  [Math.floor(minute / 60), minute % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':')

/** The word for a name the list sends, or the name itself. */
const wordFor = (words: Record<string, string>, name: string): string =>
  Object.hasOwn(words, name) ? words[name]! : name

function moneyIn(locale: Locale) {
  const whole = { style: 'currency', currency: 'USD' } as const
  const plain = new Intl.NumberFormat(locale, {
    ...whole,
    maximumFractionDigits: 0,
  })
  const exact = new Intl.NumberFormat(locale, {
    ...whole,
    minimumFractionDigits: 2,
    maximumFractionDigits: 7,
  })
  return (n: number) => (Number.isInteger(n) ? plain : exact).format(n)
}

/** "Mon–Fri" for days in a row, "Mon, Wed" for others, as sent for a stranger. */
function daysIn(locale: Locale) {
  const name = new Intl.DateTimeFormat(locale, {
    weekday: 'short',
    timeZone: 'UTC',
  })
  const label = (day: string) =>
    WEEK.includes(day) ? name.format(dateOfDay(WEEK.indexOf(day))) : day
  return (days: readonly string[]) => {
    const at = days.map((day) => WEEK.indexOf(day))
    const inARow =
      at.length > 2 && !at.includes(-1) && at.every((n, i) => n === at[0]! + i)
    return inARow
      ? `${label(days[0]!)}–${label(days.at(-1)!)}`
      : days.map(label).join(', ')
  }
}

function speakerFor(words: ListWords, locale: Locale) {
  const money = moneyIn(locale)
  const days = daysIn(locale)
  const compact = new Intl.NumberFormat('en', {
    notation: 'compact',
    maximumSignificantDigits: 3,
  })
  const date = new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeZone: 'UTC',
  })
  const count = (template: string, values: Record<string, number>) =>
    formatIcu(locale, template, values)
  const perUnit = (rate: UnitRate) => {
    if (isInputImage(rate)) return words.perInputImage
    const { unit } = rate
    return Object.hasOwn(words.units, unit)
      ? words.units[unit as keyof ListWords['units']]
      : format(words.units.other, { unit })
  }
  return {
    words,
    money,
    size: (tokens: number) => compact.format(tokens),
    date: (day: string) => date.format(new Date(day)),
    models: (n: number) => count(words.modelCount, { count: n }),
    modelsOf: (n: number, total: number) =>
      count(words.modelsOfTotal, { count: n, total }),
    showModels: (n: number) => count(words.showModels, { count: n }),
    provider: (provider: string | null) =>
      provider === null ? words.otherProvider : providerName(provider),
    type: (type: string) => wordFor(words.types, type),
    modality: (name: string) => wordFor(words.modalities, name),
    /** The sentence a unit's price goes in, still holding its `{price}`. */
    perUnit,
    unitPrice: (rate: UnitRate) =>
      rate.unit === 'free'
        ? words.free
        : format(perUnit(rate), { price: money(rate.usd) }),
    variant: (rate: UnitRate) =>
      isInputImage(rate) ? words.input : rate.variant,
    window: (window: PriceWindow) => {
      const { startMinute, endMinute } = window
      return startMinute === null || endMinute === null
        ? format(words.windowAllDay, { days: days(window.days) })
        : format(words.windowHours, {
            days: days(window.days),
            start: clock(startMinute),
            end: clock(endMinute),
          })
    },
    title: (model: Model) => model.name ?? model.id,
  }
}

export type Speaker = ReturnType<typeof speakerFor>

const SpeakerContext = createContext<Speaker | null>(null)

export function ListWordsProvider({
  words,
  locale,
  children,
}: Readonly<{ words: ListWords; locale: Locale; children: ReactNode }>) {
  const speaker = useMemo(() => speakerFor(words, locale), [words, locale])
  return (
    <SpeakerContext.Provider value={speaker}>
      {children}
    </SpeakerContext.Provider>
  )
}

export function useSpeaker(): Speaker {
  const speaker = useContext(SpeakerContext)
  if (speaker === null)
    throw new Error('The model list’s parts render inside a ListWordsProvider.')
  return speaker
}
