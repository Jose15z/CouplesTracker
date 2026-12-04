import { Flame, Sparkle } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

type MarkerProps = {
  /** "sm" fits a day cell; "md" is for legends and day details. */
  size?: 'sm' | 'md'
  /** With a title the marker is announced; without one it is decorative. */
  title?: string
}

function a11y(title?: string) {
  return title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true as const }
}

function Marker({ icon: Icon, tone, size = 'sm', title }: MarkerProps & { icon: LucideIcon; tone: string }) {
  const md = size === 'md'
  return (
    <span
      {...a11y(title)}
      className={`inline-flex shrink-0 items-center justify-center rounded-full ${tone} ${md ? 'h-6 w-6' : 'h-3.5 w-3.5'}`}
    >
      <Icon size={md ? 14 : 9} strokeWidth={md ? 2 : 2.6} aria-hidden="true" />
    </span>
  )
}

/** A day with a logged encounter. */
export function EncounterMarker(props: MarkerProps) {
  return <Marker icon={Flame} tone="bg-peach-soft text-peach" {...props} />
}

/** Estimated ovulation, in the fertile-window colour. */
export function OvulationMarker(props: MarkerProps) {
  return <Marker icon={Sparkle} tone="bg-teal text-on-accent" {...props} />
}
