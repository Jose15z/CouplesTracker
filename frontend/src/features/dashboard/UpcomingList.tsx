import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { CalendarHeart, Droplet, Gift, Heart } from 'lucide-react'
import { parseISODate } from '../../lib/dates'
import i18n from '../../i18n'
import type { UpcomingEvent, UpcomingKind } from './upcoming'

const KIND: Record<UpcomingKind, { icon: typeof Heart; tone: string }> = {
  plan: { icon: CalendarHeart, tone: 'bg-lavender-soft text-lavender' },
  anniversary: { icon: Heart, tone: 'bg-plum-soft text-plum' },
  birthday: { icon: Gift, tone: 'bg-teal-soft text-teal' },
  period: { icon: Droplet, tone: 'bg-rose-soft text-rose' },
}

function DateBadge({ iso }: { iso: string }) {
  const d = parseISODate(iso)
  const lang = i18n.language?.startsWith('en') ? 'en-US' : 'es-ES'
  return (
    <span className="flex w-11 shrink-0 flex-col items-center rounded-[12px] border border-border bg-surface py-1 leading-none">
      <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-3">
        {d.toLocaleDateString(lang, { month: 'short' }).replace('.', '')}
      </span>
      <span className="mt-0.5 font-display text-[19px] font-semibold text-ink">{d.getDate()}</span>
    </span>
  )
}

export function Countdown({ days }: { days: number }) {
  const { t } = useTranslation()
  if (days === 0) return <span className="font-semibold text-accent">{t('common.today')}</span>
  if (days === 1) return <span className="font-medium text-ink">{t('ui.tomorrow')}</span>
  return <span>{t('common.inDays', { count: days })}</span>
}

export function UpcomingList({ events, compact = false }: { events: UpcomingEvent[]; compact?: boolean }) {
  return (
    <ul className={compact ? 'space-y-1' : 'space-y-1.5'}>
      {events.map((event) => {
        const { icon: Icon, tone } = KIND[event.kind]
        return (
          <li key={event.key}>
            <Link
              to={event.to}
              className="-mx-2 flex items-center gap-3 rounded-[14px] px-2 py-2 transition-colors hover:bg-surface-2"
            >
              <DateBadge iso={event.date} />
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5">
                  <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${tone}`}>
                    <Icon size={11} aria-hidden="true" />
                  </span>
                  <span className="truncate text-[13.5px] font-medium text-ink">{event.title}</span>
                </span>
                {event.subtitle && (
                  <span className="mt-0.5 block truncate pl-[26px] text-[12px] text-ink-3">{event.subtitle}</span>
                )}
              </span>
              <span className="shrink-0 text-right text-[12px] text-ink-3">
                <Countdown days={event.daysUntil} />
                {event.time && <span className="block tabular-nums">{event.time}</span>}
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
