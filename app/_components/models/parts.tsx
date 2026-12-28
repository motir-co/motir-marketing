'use client'

import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  AudioLines,
  Check,
  Copy,
  FileText,
  Image as ImageIcon,
  Type,
  Video,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@motir/design-system'
import { format } from '@/lib/copy'
import type { Model } from './catalogue'
import { useSpeaker } from './words'

/* The small parts the card, the table and the filters share (MOTIR-13671). */

export const SECONDARY = 'text-(--el-text-secondary)'
export const FOCUS =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--el-accent-on-surface)'
export const MONO = 'font-(family-name:--font-mono)'

/** A provider's first letter: decoration beside its name, so no logo is needed. */
export function ProviderMark({
  provider,
  className,
}: Readonly<{ provider: string | null; className?: string }>) {
  const name = useSpeaker().provider(provider)
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex size-8 flex-none items-center justify-center rounded-(--radius-control) border border-(--el-border) bg-(--el-surface) text-[13px] font-semibold text-(--el-text-strong)',
        className,
      )}
    >
      {[...name][0]?.toUpperCase()}
    </span>
  )
}

const MODALITY_ICON: Record<string, LucideIcon> = {
  text: Type,
  image: ImageIcon,
  file: FileText,
  audio: AudioLines,
  video: Video,
}

function Modalities({ names }: Readonly<{ names: readonly string[] }>) {
  const { modality } = useSpeaker()
  return names.map((name) => {
    const Icon = Object.hasOwn(MODALITY_ICON, name) ? MODALITY_ICON[name] : null
    return (
      <span key={name} className="inline-flex items-center gap-1">
        {Icon ? (
          <Icon aria-hidden="true" className="size-3.5 flex-none" />
        ) : null}
        {modality(name)}
      </span>
    )
  })
}

/** What a model takes in, an arrow, what it gives back; nothing when unknown. */
export function InputsAndOutputs({
  model: { inputs, outputs },
  className,
}: Readonly<{ model: Model; className?: string }>) {
  const { words } = useSpeaker()
  if (inputs.length === 0 && outputs.length === 0) return null
  return (
    <p
      className={cn(
        'm-0 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px]',
        SECONDARY,
        className,
      )}
    >
      {inputs.length > 0 ? (
        <>
          <span className="sr-only">{words.inputTypes}: </span>
          <Modalities names={inputs} />
        </>
      ) : null}
      {inputs.length > 0 && outputs.length > 0 ? (
        <ArrowRight aria-hidden="true" className="size-3.5 flex-none" />
      ) : null}
      {outputs.length > 0 ? (
        <>
          <span className="sr-only">{words.outputTypes}: </span>
          <Modalities names={outputs} />
        </>
      ) : null}
    </p>
  )
}

export const COPIED_MS = 2000

/**
 * Copies a model's ID. "Copied" goes after two seconds; "Copy failed" stays until
 * the next press or until the reader moves on, because a notice that is gone
 * when they look up leaves them pasting something else.
 */
export function CopyId({ id }: Readonly<{ id: string }>) {
  const { words } = useSpeaker()
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  async function copy() {
    clearTimeout(timer.current)
    try {
      // `navigator.clipboard` is absent in an insecure context.
      if (!navigator.clipboard) throw new Error('clipboard unavailable')
      await navigator.clipboard.writeText(id)
      setState('copied')
      timer.current = setTimeout(() => setState('idle'), COPIED_MS)
    } catch {
      setState('failed')
    }
  }

  return (
    <span className="inline-flex flex-none items-center gap-1 text-[12px]">
      <button
        type="button"
        aria-label={format(words.copyId, { id })}
        onClick={copy}
        onBlur={() => setState((now) => (now === 'failed' ? 'idle' : now))}
        className={cn(
          'inline-flex items-center rounded-(--radius-control) p-(--spacing-icon-btn) hover:bg-(--el-surface)',
          SECONDARY,
          FOCUS,
        )}
      >
        {state === 'copied' ? (
          <Check aria-hidden="true" className="size-3.5" />
        ) : (
          <Copy aria-hidden="true" className="size-3.5" />
        )}
      </button>
      <span role="status" className={SECONDARY}>
        {state === 'copied'
          ? words.copied
          : state === 'failed'
            ? words.copyFailed
            : null}
      </span>
    </span>
  )
}
