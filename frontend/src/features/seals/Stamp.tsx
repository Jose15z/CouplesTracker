import { useId } from 'react'
import { CalendarHeart, Flame, HeartHandshake, Link2, MessageCircleQuestion, Milestone, SmilePlus } from 'lucide-react'
import type { Seal } from '../../lib/dex'

const ICON: Record<Seal['metric'], typeof Flame> = {
  checkInDays: SmilePlus,
  longestStreak: Flame,
  currentStreak: Flame,
  longestTogetherDays: HeartHandshake,
  linkedPartners: Link2,
  answers: MessageCircleQuestion,
  plans: CalendarHeart,
  milestones: Milestone,
  encounters: Flame,
}
const COLOR: Record<Seal['group'], string> = {
  checkins: 'var(--accent)',
  streak: 'var(--peach)',
  together: 'var(--plum)',
  question: 'var(--lavender)',
  moments: 'var(--teal)',
}

/** Scalloped stamp; locked ones are an outline that fills up with progress. */
export function Stamp({ seal, progress, size = 76 }: { seal: Seal; progress: number; size?: number }) {
  const id = useId().replace(/:/g, '')
  const Icon = ICON[seal.metric]
  const unlocked = progress >= 1
  const color = COLOR[seal.group]
  const lobes = 14
  const d =
    Array.from({ length: lobes }, (_, i) => {
      const at = (k: number) => {
        const a = (Math.PI * 2 * k) / lobes
        return `${(50 + Math.cos(a) * 42).toFixed(2)} ${(50 + Math.sin(a) * 42).toFixed(2)}`
      }
      return `${i === 0 ? `M${at(0)}` : ''}A9.6 9.6 0 0 1 ${at(i + 1)}`
    }).join(' ') + 'Z'
  return (
    <span className="relative inline-flex items-center justify-center" style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 100 100" width={size} height={size} className="absolute inset-0">
        <clipPath id={id}>
          <rect x="0" y={100 - progress * 100} width="100" height="100" />
        </clipPath>
        <path d={d} fill={unlocked ? color : 'var(--surface-2)'} stroke={unlocked ? color : 'var(--border-strong)'} strokeWidth="2" />
        {!unlocked && progress > 0 && <path d={d} clipPath={`url(#${id})`} fill={`color-mix(in srgb, ${color} 30%, transparent)`} />}
        {unlocked && <circle cx="50" cy="50" r="34" fill="none" stroke="var(--on-accent)" strokeWidth="1.5" strokeDasharray="3 4" opacity="0.7" />}
      </svg>
      <Icon size={size * 0.34} strokeWidth={2.1} className={`relative ${unlocked ? 'text-on-accent' : 'text-ink-3'}`} />
    </span>
  )
}
