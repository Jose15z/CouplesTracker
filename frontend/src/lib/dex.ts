import type { CheckIn, Partner, Progress, RelationshipType } from './types'

/** Colour of each relationship type on entries, like the type chip of a field guide. */
export const typeColor: Record<RelationshipType, string> = {
  CASUAL: 'var(--peach)',
  DATING: 'var(--coral)',
  SERIOUS_RELATIONSHIP: 'var(--rose)',
  MONOGAMOUS: 'var(--accent)',
  POLYAMOROUS: 'var(--lavender)',
  ENGAGED: 'var(--plum)',
  MARRIED: 'var(--plum)',
  FRIENDS_WITH_BENEFITS: 'var(--teal)',
  OTHER: 'var(--ink-3)',
}

/** Entries are numbered in the order they were registered. */
export function dexOrder<T extends { id: string; createdAt: string }>(partners: T[]): T[] {
  return [...partners].sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id))
}

export function dexNumber(index: number): string {
  return String(index + 1).padStart(3, '0')
}

export const ENTRY_FIELDS = ['avatar', 'nickname', 'birthDate', 'startDate', 'notes', 'linked'] as const
export type EntryField = (typeof ENTRY_FIELDS)[number]

/** Which parts of an entry are still blank. */
export function missingFields(partner: Partner): EntryField[] {
  const filled: Record<EntryField, boolean> = {
    avatar: !!partner.avatarEmoji,
    nickname: !!partner.nickname,
    birthDate: !!partner.birthDate,
    startDate: !!partner.relationship?.togetherSince,
    notes: !!partner.notes,
    linked: partner.linked,
  }
  return ENTRY_FIELDS.filter((f) => !filled[f])
}

export const completeness = (partner: Partner) =>
  Math.round(((ENTRY_FIELDS.length - missingFields(partner).length) / ENTRY_FIELDS.length) * 100)

export type StatKey = 'energy' | 'calm' | 'affection' | 'satisfaction' | 'constancy'
export interface EntryStat {
  key: StatKey
  /** 0..5, or null when nothing has been recorded. */
  value: number | null
}

const mean = (values: (number | null)[]) => {
  const real = values.filter((v): v is number => v !== null)
  return real.length === 0 ? null : real.reduce((a, b) => a + b, 0) / real.length
}

/** Averages of the viewer's own latest check-ins (up to 30) for one relationship. */
export function entryStats(checkIns: CheckIn[], today: Date): EntryStat[] {
  const mine = checkIns.filter((c) => c.mine)
  const since = new Date(today)
  since.setDate(since.getDate() - 30)
  const floor = since.getTime()
  const recent = mine.filter((c) => {
    const [y, m, d] = c.date.split('-').map(Number)
    return new Date(y, m - 1, d).getTime() > floor
  })
  return [
    { key: 'energy', value: mean(mine.map((c) => c.energyLevel)) },
    { key: 'calm', value: mean(mine.map((c) => 6 - c.stressLevel)) },
    { key: 'affection', value: mean(mine.map((c) => c.affectionLevel)) },
    { key: 'satisfaction', value: mean(mine.map((c) => c.relationshipSatisfaction)) },
    { key: 'constancy', value: mine.length === 0 ? null : Math.min(5, (recent.length / 30) * 5) },
  ]
}

/* ------------------------------------------------------------------ seals */

export type SealGroup = 'checkins' | 'streak' | 'together' | 'question' | 'moments'
type Metric = Exclude<keyof Progress, 'recentDays' | 'checkedInToday'>

export interface Seal {
  id: string
  group: SealGroup
  metric: Metric
  target: number
}

const seal = (group: SealGroup, metric: Metric, target: number): Seal => ({
  id: `${metric}-${target}`,
  group,
  metric,
  target,
})

export const SEALS: Seal[] = [
  seal('checkins', 'checkInDays', 1),
  seal('checkins', 'checkInDays', 10),
  seal('checkins', 'checkInDays', 50),
  seal('checkins', 'checkInDays', 100),
  seal('streak', 'longestStreak', 3),
  seal('streak', 'longestStreak', 7),
  seal('streak', 'longestStreak', 30),
  seal('streak', 'longestStreak', 100),
  seal('together', 'longestTogetherDays', 100),
  seal('together', 'longestTogetherDays', 365),
  seal('together', 'longestTogetherDays', 1000),
  seal('together', 'linkedPartners', 1),
  seal('question', 'answers', 1),
  seal('question', 'answers', 10),
  seal('question', 'answers', 50),
  seal('moments', 'plans', 1),
  seal('moments', 'plans', 10),
  seal('moments', 'milestones', 1),
  seal('moments', 'milestones', 5),
  seal('moments', 'encounters', 10),
]

export const sealUnlocked = (s: Seal, p: Progress) => p[s.metric] >= s.target
export const sealProgress = (s: Seal, p: Progress) => Math.min(1, p[s.metric] / s.target)
