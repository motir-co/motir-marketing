'use client'

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import { ChevronDown, SearchX } from 'lucide-react'
import {
  Button,
  cn,
  EmptyState,
  ErrorState,
  Pill,
  Spinner,
} from '@motir/design-system'
import { usePageLocale } from '@/lib/copy'
import { fetchModelPrices } from '../modelApi/priceTableApi'
import { readAsk, writeAsk } from './address'
import {
  groupsOf,
  matchesOf,
  modelsOf,
  NO_FILTERS,
  type Ask,
  type Model,
  type ProviderGroup,
  type View,
} from './catalogue'
import { FilterRail } from './FilterRail'
import { ListBar, ResultLine, TypeButtons, type Change } from './ListControls'
import { ModelCard } from './ModelCard'
import { ModelTable } from './ModelTable'
import { FOCUS, ProviderMark, SECONDARY } from './parts'
import { ListWordsProvider, useSpeaker, type ListWords } from './words'

/*
 * EVERY MODEL MOTIR GATEWAY SERVES, AT ITS PRICE (MOTIR-13671): the island in the
 * last section of `/models`, built to `design/models/design-notes.md`.
 *
 * It reads the public price list in the visitor's browser on every load, as the
 * developer page's table does, so a model or a price changed upstream shows with
 * no rebuild. Until the list answers there is only a line saying so, and when it
 * cannot be read there is no model, no filter and no price.
 */

type State =
  | { kind: 'loading' }
  | { kind: 'ok'; models: Model[] }
  | { kind: 'unavailable' }

function useModels(): [State, () => void] {
  const [state, setState] = useState<State>({ kind: 'loading' })
  const [reads, setReads] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    let current = true
    void fetchModelPrices(fetch, undefined, controller.signal).then(
      (result) => {
        if (!current) return
        setState(
          result.kind === 'ok'
            ? { kind: 'ok', models: modelsOf(result.value) }
            : { kind: 'unavailable' },
        )
      },
    )
    return () => {
      current = false
      controller.abort()
    }
  }, [reads])
  const retry = useCallback(() => {
    setState({ kind: 'loading' })
    setReads((n) => n + 1)
  }, [])
  return [state, retry]
}

/** Browsers refuse an address rewritten at every keystroke. */
export const ADDRESS_MS = 150

/** What the visitor asked for, kept in the page's address. */
function useAsk(): [Ask, Change] {
  // Read as the state starts: this mounts only once the list has answered, so
  // there is no built markup it could disagree with.
  const [ask, setAsk] = useState<Ask>(() => readAsk(window.location.search))
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => {
    const read = () => {
      clearTimeout(timer.current)
      setAsk(readAsk(window.location.search))
    }
    window.addEventListener('popstate', read)
    return () => {
      clearTimeout(timer.current)
      window.removeEventListener('popstate', read)
    }
  }, [])
  const change = useCallback(
    (part: Partial<Ask>) => {
      const next = { ...ask, ...part }
      setAsk(next)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => {
        const { pathname, search, hash } = window.location
        window.history.replaceState(
          window.history.state,
          '',
          `${pathname}${writeAsk(search, next)}${hash}`,
        )
      }, ADDRESS_MS)
    },
    [ask],
  )
  return [ask, change]
}

/** Tailwind's `lg`, where the filters stand beside the list. */
const WIDE = '(min-width: 64rem)'

function useWide(): boolean {
  return useSyncExternalStore(
    (changed) => {
      const query = window.matchMedia(WIDE)
      query.addEventListener('change', changed)
      return () => query.removeEventListener('change', changed)
    },
    () => window.matchMedia(WIDE).matches,
    () => false,
  )
}

function Group({
  group,
  view,
}: Readonly<{ group: ProviderGroup; view: View }>) {
  const say = useSpeaker()
  const [open, setOpen] = useState(true)
  const name = say.provider(group.provider)
  return (
    <section
      aria-label={name}
      data-provider={group.provider ?? ''}
      className="min-w-0"
    >
      <h3 className="sticky top-(--site-header-h) z-10 m-0 border-b border-(--el-border) bg-(--el-page-bg)">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className={cn(
            'flex w-full items-center gap-2.5 rounded-(--radius-control) py-(--spacing-control-y-8) text-left',
            FOCUS,
          )}
        >
          <ChevronDown
            aria-hidden="true"
            className={cn(
              'size-4 flex-none text-(--el-text-secondary)',
              !open && '-rotate-90',
            )}
          />
          <ProviderMark provider={group.provider} />
          <span className="text-[19px] font-semibold text-(--el-text-strong)">
            {name}
          </span>
          <Pill tone="neutral">{say.models(group.models.length)}</Pill>
        </button>
      </h3>
      {!open ? null : view === 'table' ? (
        <ModelTable group={group} />
      ) : (
        <ul className="m-0 list-none p-0">
          {group.models.map((model) => (
            <ModelCard key={model.id} model={model} />
          ))}
        </ul>
      )}
    </section>
  )
}

function NoMatch({ onClear }: Readonly<{ onClear: () => void }>) {
  const { words } = useSpeaker()
  return (
    <EmptyState
      icon={<SearchX />}
      title={words.noMatchTitle}
      description={words.noMatchBody}
      action={
        <Button variant="secondary" onClick={onClear}>
          {words.clearFilters}
        </Button>
      }
    />
  )
}

function Browse({ models }: Readonly<{ models: Model[] }>) {
  const { words } = useSpeaker()
  const [ask, change] = useAsk()
  const wide = useWide()
  const matches = matchesOf(models, ask)
  const controls = { models, ask, onChange: change }
  // The sort and the view are how the list is read, not what it leaves out.
  const clear = () => change({ q: '', type: null, filters: NO_FILTERS })
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-x-10 lg:grid-cols-[256px_minmax(0,1fr)]">
      {wide ? (
        <aside
          aria-label={words.filters}
          className="sticky top-(--site-header-h) max-h-[calc(100dvh-var(--site-header-h))] min-w-0 overflow-y-auto pb-4"
        >
          <FilterRail
            models={models}
            filters={ask.filters}
            onChange={(filters) => change({ filters })}
          />
        </aside>
      ) : null}
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5">
        <ListBar
          {...controls}
          wide={wide}
          onClear={clear}
          matching={matches.models.length}
        />
        <TypeButtons {...controls} matching={matches.ofAnyType} />
        <ResultLine
          ask={ask}
          shown={matches.models.length}
          total={models.length}
          onChange={change}
          onClear={clear}
        />
        {matches.models.length === 0 ? (
          <NoMatch onClear={clear} />
        ) : (
          groupsOf(matches.models, ask.sort).map((group) => (
            <Group key={group.provider ?? ''} group={group} view={ask.view} />
          ))
        )}
      </div>
    </div>
  )
}

function Body() {
  const { words } = useSpeaker()
  const [state, retry] = useModels()
  if (state.kind === 'loading')
    return (
      <p
        role="status"
        className={cn('m-0 flex items-center gap-2 py-10 text-sm', SECONDARY)}
      >
        {/* A status with English words of its own; this line says it. */}
        <span aria-hidden="true" className="inline-flex">
          <Spinner size="sm" />
        </span>
        {words.loading}
      </p>
    )
  if (state.kind === 'unavailable')
    return (
      <ErrorState
        title={words.unavailableTitle}
        description={words.unavailableBody}
        retry={retry}
        retryLabel={words.tryAgain}
      />
    )
  return <Browse models={state.models} />
}

export function ModelList({ words }: Readonly<{ words: ListWords }>) {
  return (
    <ListWordsProvider words={words} locale={usePageLocale()}>
      <Body />
    </ListWordsProvider>
  )
}
