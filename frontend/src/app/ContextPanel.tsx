import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'motion/react'
import { CalendarRange, SmilePlus, X } from 'lucide-react'
import { useDashboard } from '../lib/queries'
import { formatFullDay } from '../lib/dates'
import { moodEmoji } from '../lib/emoji'
import { Avatar } from '../components/ui/Avatar'
import { useUpcomingEvents } from '../features/dashboard/upcoming'
import { UpcomingList } from '../features/dashboard/UpcomingList'

/** Right-hand panel from 1440px: today at a glance and what's coming. */
export function ContextPanel({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation()
  const { data: dashboard } = useDashboard()
  const { events } = useUpcomingEvents(6)

  return (
    <motion.aside
      aria-label={t('ui.panel.label')}
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="bezel fixed bottom-3 right-3 top-3 z-20 hidden w-[328px] rounded-[10px] p-2.5 wide:block"
    >
      <div className="no-scrollbar h-full overflow-y-auto rounded-[12px] bg-bg px-5 pb-8 pt-5">
      <div className="flex h-6 items-center justify-between">
        <p className="eyebrow">{t('ui.panel.today')}</p>
        <button
          type="button"
          onClick={onClose}
          aria-label={t('ui.panel.hide')}
          className="-mr-2 flex h-8 w-8 items-center justify-center rounded-[9px] text-ink-3 hover:bg-surface-2 hover:text-ink"
        >
          <X size={15} />
        </button>
      </div>
      <p className="mt-2 font-display text-[22px] font-semibold leading-tight text-ink">
        {formatFullDay(new Date())}
      </p>

      {/* Check-ins of today, per partner */}
      {dashboard && dashboard.partners.length > 0 && (
        <section className="mt-6 space-y-2.5">
          {dashboard.partners.map((p) => {
            const name = p.nickname ?? p.name
            return (
              <div key={p.partnerId} className="card p-3.5">
                <div className="flex items-center gap-2.5">
                  <Avatar emoji={p.avatarEmoji} name={p.name} size="sm" />
                  <p className="min-w-0 flex-1 truncate text-[13.5px] font-medium text-ink">{name}</p>
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-2 text-[12px]">
                  <div className="rounded-[12px] bg-surface-2 px-2.5 py-2">
                    <dt className="text-ink-3">{t('ui.you')}</dt>
                    <dd className="mt-0.5 truncate font-medium text-ink">
                      {p.myCheckInToday ? (
                        <>
                          <span aria-hidden="true">{moodEmoji[p.myCheckInToday.mood]} </span>
                          {t(`mood.${p.myCheckInToday.mood}`)}
                        </>
                      ) : (
                        '—'
                      )}
                    </dd>
                  </div>
                  <div className="rounded-[12px] bg-surface-2 px-2.5 py-2">
                    <dt className="truncate text-ink-3">{name}</dt>
                    <dd className="mt-0.5 truncate font-medium text-ink">
                      {p.partnerCheckInToday ? (
                        <>
                          <span aria-hidden="true">{moodEmoji[p.partnerCheckInToday.mood]} </span>
                          {t(`mood.${p.partnerCheckInToday.mood}`)}
                        </>
                      ) : (
                        '—'
                      )}
                    </dd>
                  </div>
                </dl>
                {!p.myCheckInToday && (
                  <Link
                    to={`/check-in?partner=${p.partnerId}`}
                    className="mt-2.5 flex h-9 items-center justify-center gap-1.5 rounded-[9px] bg-accent-soft text-[12.5px] font-medium text-accent transition-colors hover:bg-blush"
                  >
                    <SmilePlus size={14} aria-hidden="true" />
                    {t('dashboard.checkInNow')}
                  </Link>
                )}
              </div>
            )
          })}
        </section>
      )}

      <section className="mt-8">
        <div className="mb-2 flex items-center justify-between">
          <p className="eyebrow">{t('ui.panel.upcoming')}</p>
          <Link
            to="/calendar"
            className="flex items-center gap-1 text-[12px] font-medium text-ink-3 hover:text-ink"
          >
            <CalendarRange size={13} aria-hidden="true" />
            {t('nav.calendar')}
          </Link>
        </div>
        {events.length > 0 ? (
          <UpcomingList events={events} compact />
        ) : (
          <p className="text-[13px] text-ink-3">{t('ui.panel.nothingUpcoming')}</p>
        )}
      </section>
      </div>
    </motion.aside>
  )
}
