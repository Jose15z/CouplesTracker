import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useDashboard, useUpcomingDatePlans } from '../../lib/queries'
import { parseISODate, todayISO } from '../../lib/dates'

export type UpcomingKind = 'plan' | 'anniversary' | 'birthday' | 'period'

export interface UpcomingEvent {
  key: string
  kind: UpcomingKind
  date: string
  daysUntil: number
  title: string
  subtitle?: string
  time?: string | null
  to: string
}

const CASUAL = ['CASUAL', 'FRIENDS_WITH_BENEFITS', 'OTHER']

function daysBetween(fromIso: string, toIso: string): number {
  const ms = parseISODate(toIso).getTime() - parseISODate(fromIso).getTime()
  return Math.round(ms / 86_400_000)
}

/**
 * Everything coming up, merged from real data only: scheduled plans,
 * anniversaries and birthdays from the dashboard, and the estimated next
 * period of partners whose cycle is tracked.
 */
export function useUpcomingEvents(limit = 8) {
  const { t } = useTranslation()
  const { data: dashboard, isLoading: l1 } = useDashboard()
  const { data: plans, isLoading: l2 } = useUpcomingDatePlans()

  const events = useMemo(() => {
    const today = todayISO()
    const out: UpcomingEvent[] = []
    plans?.forEach((plan) =>
      out.push({
        key: `plan-${plan.id}`,
        kind: 'plan',
        date: plan.date,
        daysUntil: daysBetween(today, plan.date),
        title: plan.title,
        subtitle: [plan.partnerName, plan.location].filter(Boolean).join(' · ') || undefined,
        time: plan.startTime ? plan.startTime.slice(0, 5) : null,
        to: `/calendar?date=${plan.date}`,
      }),
    )
    dashboard?.partners.forEach((p) => {
      const name = p.nickname ?? p.name
      if (p.nextAnniversary && !CASUAL.includes(p.relationshipType)) {
        out.push({
          key: `anniv-${p.partnerId}`,
          kind: 'anniversary',
          date: p.nextAnniversary.date,
          daysUntil: p.nextAnniversary.daysUntil,
          title: t('dashboard.anniversaryYears', { years: p.nextAnniversary.years }),
          subtitle: name,
          to: `/partners/${p.partnerId}/timeline`,
        })
      }
      if (p.nextBirthday) {
        out.push({
          key: `bday-${p.partnerId}`,
          kind: 'birthday',
          date: p.nextBirthday.date,
          daysUntil: p.nextBirthday.daysUntil,
          title: t('agenda.birthday', { name }),
          subtitle: t('dashboard.turns', { age: p.nextBirthday.years }),
          to: `/partners/${p.partnerId}`,
        })
      }
      const c = p.cycle
      if (c.trackingEnabled && !c.insufficientData && c.nextPeriodStart) {
        const d = daysBetween(today, c.nextPeriodStart)
        if (d >= 0) {
          out.push({
            key: `period-${p.partnerId}`,
            kind: 'period',
            date: c.nextPeriodStart,
            daysUntil: d,
            title: t('dashboard.nextPeriod'),
            subtitle: name,
            to: `/partners/${p.partnerId}/calendar`,
          })
        }
      }
    })
    return out
      .filter((e) => e.daysUntil >= 0)
      .sort((a, b) => a.date.localeCompare(b.date) || (a.time ?? '').localeCompare(b.time ?? ''))
      .slice(0, limit)
  }, [dashboard, plans, limit, t])

  return { events, isLoading: l1 || l2 }
}
