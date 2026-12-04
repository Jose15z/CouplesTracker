import { useTranslation } from 'react-i18next'
import { CalendarPlus, Flame, Milestone, SmilePlus } from 'lucide-react'
import type { CyclePhase, DashboardPartner } from '../../lib/types'

/** Colour of each cycle phase, shared by the dashboard and the cycle calendar. */
export const phaseTone: Record<CyclePhase, { color: string; soft: string; tag: 'rose' | 'teal' | 'lavender' | 'peach' }> = {
  MENSTRUATION: { color: 'var(--rose)', soft: 'var(--rose-soft)', tag: 'rose' },
  FOLLICULAR: { color: 'var(--lavender)', soft: 'var(--lavender-soft)', tag: 'lavender' },
  OVULATION: { color: 'var(--teal)', soft: 'var(--teal-soft)', tag: 'teal' },
  LUTEAL: { color: 'var(--peach)', soft: 'var(--peach-soft)', tag: 'peach' },
}

/** Shortcuts shown as tiles (desktop) or chips (phone). */
export function useQuickActions(partner: DashboardPartner | undefined) {
  const { t } = useTranslation()
  return [
    { to: partner ? `/check-in?partner=${partner.partnerId}` : '/check-in', icon: SmilePlus, label: t('nav.checkin'), tone: 'bg-accent-soft text-accent' },
    { to: '/calendar?new=plan', icon: CalendarPlus, label: t('agenda.schedulePlan'), tone: 'bg-lavender-soft text-lavender' },
    { to: '/calendar?new=encounter', icon: Flame, label: t('agenda.logEncounter'), tone: 'bg-peach-soft text-peach' },
    ...(partner
      ? [{ to: `/partners/${partner.partnerId}/timeline?new=1`, icon: Milestone, label: t('milestone.add'), tone: 'bg-plum-soft text-plum' }]
      : []),
  ]
}
