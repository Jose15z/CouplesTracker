import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { CalendarHeart, Droplet, Gift, Heart, Plus } from 'lucide-react'
import { useDashboard } from '../../lib/queries'
import { PageLoader } from '../../components/ui/Spinner'
import { EmptyState } from '../../components/ui/EmptyState'
import { buttonClass } from '../../components/ui/buttonStyles'
import { formatFullDay } from '../../lib/dates'
import { useIsDesktop } from '../../lib/hooks/useMediaQuery'
import { useShell } from '../../app/shellContext'
import { LinksSection } from '../links/LinksSection'
import { OnboardingCard } from './OnboardingCard'
import { useUpcomingEvents } from './upcoming'
import type { UpcomingEvent, UpcomingKind } from './upcoming'
import { Countdown } from './UpcomingList'
import {
  AdviceWidget,
  CycleWidget,
  MiniCalendarWidget,
  PartnerSwitcher,
  QuickActionsWidget,
  RelationshipHero,
  StatsWidget,
  TodayWidget,
  UpcomingWidget,
} from './widgets'
import { QuestionCard } from '../question/QuestionCard'
import { useQuickActions } from './dashboardData'
import type { DashboardPartner } from '../../lib/types'

function greetingKey(): string {
  const hour = new Date().getHours()
  if (hour < 12) return 'dashboard.greetingMorning'
  if (hour < 20) return 'dashboard.greetingAfternoon'
  return 'dashboard.greetingEvening'
}

const KIND_STYLE: Record<UpcomingKind, { icon: typeof Heart; tone: string }> = {
  plan: { icon: CalendarHeart, tone: 'bg-lavender-soft text-lavender' },
  anniversary: { icon: Heart, tone: 'bg-plum-soft text-plum' },
  birthday: { icon: Gift, tone: 'bg-teal-soft text-teal' },
  period: { icon: Droplet, tone: 'bg-rose-soft text-rose' },
}

/** Mobile: upcoming dates as a swipeable row of cards. */
function UpcomingCarousel({ events }: { events: UpcomingEvent[] }) {
  const { t } = useTranslation()
  return (
    <section>
      <div className="mb-2.5 flex items-center justify-between">
        <h2 className="text-[15px] font-semibold text-ink">{t('ui.panel.upcoming')}</h2>
        <Link to="/calendar" className="text-[13px] font-medium text-accent">
          {t('nav.calendar')}
        </Link>
      </div>
      {events.length === 0 ? (
        <p className="card px-4 py-5 text-center text-[13.5px] text-ink-3">{t('ui.panel.nothingUpcoming')}</p>
      ) : (
        <ul className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1">
          {events.map((event) => {
            const { icon: Icon, tone } = KIND_STYLE[event.kind]
            return (
              <li key={event.key} className="w-[68%] max-w-[260px] shrink-0 snap-start">
                <Link to={event.to} className="card flex h-full flex-col gap-3 p-4 active:scale-[0.98]">
                  <span className={`flex h-9 w-9 items-center justify-center rounded-[11px] ${tone}`}>
                    <Icon size={17} aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[14.5px] font-medium text-ink">{event.title}</span>
                    {event.subtitle && <span className="block truncate text-[12.5px] text-ink-3">{event.subtitle}</span>}
                  </span>
                  <span className="mt-auto text-[12.5px] text-ink-2">
                    <Countdown days={event.daysUntil} />
                    {event.time && <span className="tabular-nums"> · {event.time}</span>}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

function QuickActionsCarousel({ partner }: { partner: DashboardPartner }) {
  const actions = useQuickActions(partner)
  return (
    <ul className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
      {actions.map(({ to, icon: Icon, label, tone }) => (
        <li key={to} className="shrink-0">
          <Link
            to={to}
            className="flex h-11 items-center gap-2 rounded-[9px] border border-border bg-surface pl-1.5 pr-4 text-[13.5px] font-medium text-ink shadow-card active:scale-[0.97]"
          >
            <span className={`flex h-8 w-8 items-center justify-center rounded-[9px] ${tone}`}>
              <Icon size={15} aria-hidden="true" />
            </span>
            {label}
          </Link>
        </li>
      ))}
    </ul>
  )
}

function DesktopDashboard({ partner, events }: { partner: DashboardPartner; events: UpcomingEvent[] }) {
  // The right panel already lists what's coming, so the grid drops that tile.
  const { panelVisible } = useShell()
  return (
    <div className="grid grid-cols-2 gap-5 xl:grid-cols-6">
      <div className={`col-span-2 ${panelVisible ? 'xl:col-span-6' : 'xl:col-span-4'}`}>
        <RelationshipHero partner={partner} />
      </div>
      {!panelVisible && (
        <div className="col-span-2 xl:col-span-2 xl:row-span-2">
          <UpcomingWidget events={events} />
        </div>
      )}
      <div className={panelVisible ? 'xl:col-span-3' : 'xl:col-span-2'}>
        <TodayWidget partner={partner} />
      </div>
      <div className={panelVisible ? 'xl:col-span-3' : 'xl:col-span-2'}>
        <CycleWidget partner={partner} />
      </div>
      <div className="col-span-2 xl:col-span-6">
        <QuestionCard key={partner.partnerId} partnerId={partner.partnerId} name={partner.nickname ?? partner.name} />
      </div>
      <div className="col-span-2 xl:col-span-4">
        <StatsWidget />
      </div>
      <div className="col-span-2 xl:col-span-2">
        <AdviceWidget partner={partner} />
      </div>
      <div className="xl:col-span-3">
        <MiniCalendarWidget />
      </div>
      <div className="xl:col-span-3">
        <QuickActionsWidget partner={partner} />
      </div>
    </div>
  )
}

function MobileDashboard({ partner, events }: { partner: DashboardPartner; events: UpcomingEvent[] }) {
  return (
    <div className="space-y-6">
      <RelationshipHero partner={partner} />
      <QuickActionsCarousel partner={partner} />
      <QuestionCard key={partner.partnerId} partnerId={partner.partnerId} name={partner.nickname ?? partner.name} />
      <UpcomingCarousel events={events} />
      <div className="grid gap-4 md:grid-cols-2">
        <TodayWidget partner={partner} />
        <CycleWidget partner={partner} />
        <div className="md:col-span-2">
          <AdviceWidget partner={partner} />
        </div>
        <div className="md:col-span-2">
          <StatsWidget />
        </div>
        <div className="hidden md:block">
          <MiniCalendarWidget />
        </div>
        <div className="hidden md:block">
          <QuickActionsWidget partner={partner} />
        </div>
      </div>
    </div>
  )
}

export function DashboardPage() {
  const { t } = useTranslation()
  const { data, isLoading } = useDashboard()
  const { events } = useUpcomingEvents(8)
  const desktop = useIsDesktop()
  const [focusId, setFocusId] = useState<string | null>(null)

  if (isLoading) return <PageLoader />
  if (!data) return null

  const partner = data.partners.find((p) => p.partnerId === focusId) ?? data.partners[0]

  return (
    <div className="space-y-6 md:space-y-8">
      <header>
        <p className="eyebrow">{formatFullDay(new Date())}</p>
        <h1 className="mt-1.5 font-display text-[30px] font-semibold leading-[1.08] tracking-[-0.01em] text-ink md:text-[40px]">
          {t(greetingKey(), { name: data.user.displayName.split(' ')[0] })}
        </h1>
      </header>

      {data.partners.length === 0 ? (
        <div className="space-y-5">
          <LinksSection />
          <div className="card">
            <EmptyState
              icon={<Heart size={26} strokeWidth={1.6} />}
              title={t('dashboard.empty.title')}
              body={t('dashboard.empty.body')}
              action={
                <Link to="/partners?new=1" className={buttonClass('primary', 'md')}>
                  <Plus size={16} aria-hidden="true" />
                  {t('dashboard.empty.action')}
                </Link>
              }
            />
          </div>
        </div>
      ) : (
        <>
          <PartnerSwitcher partners={data.partners} value={partner.partnerId} onChange={setFocusId} />
          <OnboardingCard dashboard={data} />
          <LinksSection />
          {desktop ? (
            <DesktopDashboard partner={partner} events={events} />
          ) : (
            <MobileDashboard partner={partner} events={events} />
          )}
        </>
      )}
    </div>
  )
}
