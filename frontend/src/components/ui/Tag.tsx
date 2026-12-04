import type { ReactNode } from 'react'

export type Tone =
  | 'neutral'
  | 'accent'
  | 'plum'
  | 'rose'
  | 'teal'
  | 'lavender'
  | 'peach'
  | 'coral'
  | 'danger'

export const toneClasses: Record<Tone, string> = {
  neutral: 'bg-surface-2 text-ink-2',
  accent: 'bg-accent-soft text-accent',
  plum: 'bg-plum-soft text-plum',
  rose: 'bg-rose-soft text-rose',
  teal: 'bg-teal-soft text-teal',
  lavender: 'bg-lavender-soft text-lavender',
  peach: 'bg-peach-soft text-peach',
  coral: 'bg-coral-soft text-coral',
  danger: 'bg-danger-soft text-danger',
}

export function Tag({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11.5px] font-medium ${toneClasses[tone]}`}
    >
      {children}
    </span>
  )
}
