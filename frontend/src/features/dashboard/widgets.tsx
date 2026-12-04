import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'motion/react'
import {
  ArrowUpRight,
  CalendarDays,
  CalendarPlus,
  Droplet,
  Eye,
  Flame,
  Heart,
  Lightbulb,
  LineChart as LineChartIcon,
  Milestone,
  Moon,
  SmilePlus,
  Sparkles,
} from 'lucide-react'
import {
  useDatePlans,
  useEncounters,
  usePredictions,
  useStats,
  useTrends,
  useXp,
} from '../../lib/queries'
import { Avatar } from '../../components/ui/Avatar'
import { Tag } from '../../components/ui/Tag'
import { Widget } from '../../components/ui/Widget'
import { AnimatedNumber } from '../../components/ui/AnimatedNumber'
import { ProgressRing } from '../../components/ui/ProgressRing'
import { SegmentedControl } from '../../components/ui/SegmentedControl'
import { moodEmoji, observationEmoji } from '../../lib/emoji'
import { adviceText } from '../../lib/advice'
import {
  formatDate,
  formatDayMonth,
  formatDuration,
  formatMonthYear,
  parseISODate,
  toISODate,
  todayISO,
  weekdayInitials,
} from '../../lib/dates'
import i18n from '../../i18n'
import { LineChart } from '../trends/charts'
import { BombMarker } from '../calendar/DayMarkers'
import { LogPeriodSheet } from '../calendar/LogPeriodSheet'
import { UpcomingList } from './UpcomingList'
import type { UpcomingEvent } from './upcoming'
import type { CyclePhase, DashboardPartner } from '../../lib/types'

const CASUAL = ['CASUAL', 'FRIENDS_WITH_BENEFITS', 'OTHER']

export const phaseTone: Record<CyclePhase, { color: string; soft: string; tag: 'rose' | 'teal' | 'lavender' | 'peach' }> = {
  MENSTRUATION: { color: 'var(--rose)', soft: 'var(--rose-soft)', tag: 'rose' },
  FOLLICULAR: { color: 'var(--lavender)', soft: 'var(--lavender-soft)', tag: 'lavender' },
  OVULATION: { color: 'var(--teal)', soft: 'var(--teal-soft)', tag: 'teal' },
  LUTEAL: { color: 'var(--peach)', soft: 'var(--peach-soft)', tag: 'peach' },
}

/* ------------------------------------------------------------------ hero */

function FloatingHearts() {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute right-10 top-10 hidden sm:block">
      {[0, 1, 2].map((i) => (
        <Heart
          key={i}
          size={12 + i * 3}
          className="animate-float-up absolute fill-current text-accent/50"
          style={{ left: i * 18, animationDelay: `${i * 0.9}s` }}
        />
      ))}
    </span>
  )
}

/** Relationship duration: the emotional centre of the dashboard. */
export function RelationshipHero({ partner }: { partner: DashboardPartner }) {
  const { t } = useTranslation()
  const name = partner.nickname ?? partner.name
  const duration = partner.duration
  const anniversary =
    partner.nextAnniversary && !CASUAL.includes(partner.relationshipType) ? partner.nextAnniversary : null
  const anniversarySoon = anniversary !== null && anniversary.daysUntil <= 7
  const roundDays = duration !== null && duration.totalDays > 0 && duration.totalDays % 100 === 0

  return (
    <section className="hero-surface relative overflow-hidden p-6 md:p-8">
      {(anniversarySoon || roundDays) && <FloatingHearts />}
      <div className="flex items-center gap-3">
        <Avatar emoji={partner.avatarEmoji} name={partner.name} size="lg" ring />
        <div className="min-w-0">
          <p className="truncate font-display text-[22px] font-medium leading-tight">{name}</p>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            <Tag tone="accent">{t(`relationshipType.${partner.relationshipType}`)}</Tag>
            {partner.relationshipStatus !== 'ACTIVE' && (
              <Tag>{t(`relationshipStatus.${partner.relationshipStatus}`)}</Tag>
            )}
          </div>
        </div>
      </div>

      {duration && partner.togetherSince ? (
        <div className="mt-7 md:mt-9">
          <p className="eyebrow !text-hero-ink/60">{t('ui.hero.together')}</p>
          <p className="mt-2 font-display text-[40px] font-medium leading-[1.02] tracking-[-0.025em] md:text-[56px]">
            {formatDuration(duration)}
          </p>
          <p className="mt-3 text-[14px] text-hero-ink/75">
            <AnimatedNumber value={duration.totalDays} className="font-semibold text-hero-ink" />{' '}
            {t('ui.hero.days', { count: duration.totalDays })}
            {' · '}
            {t('partner.since', { date: formatDate(partner.togetherSince) })}
          </p>
        </div>
      ) : (
        <div className="mt-7">
          <p className="font-display text-[26px] font-medium leading-tight md:text-[32px]">
            {t('ui.hero.noDateTitle')}
          </p>
          <Link
            to={`/partners/${partner.partnerId}`}
            className="mt-3 inline-flex items-center gap-1 text-[13.5px] font-medium text-accent hover:underline"
          >
            {t('ui.hero.noDateAction')}
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>
      )}

      {(anniversarySoon || roundDays) && (
        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-surface/70 px-3.5 py-1.5 text-[13px] font-medium text-ink shadow-card backdrop-blur"
        >
          <Sparkles size={14} className="text-accent" aria-hidden="true" />
          {roundDays
            ? t('ui.hero.roundDays', { count: duration!.totalDays })
            : anniversary!.daysUntil === 0
              ? t('ui.hero.anniversaryToday', { years: anniversary!.years })
              : t('ui.hero.anniversarySoon', { count: anniversary!.daysUntil, years: anniversary!.years })}
        </motion.p>
      )}

      <div className="mt-7 flex flex-wrap gap-2">
        <Link
          to={`/partners/${partner.partnerId}`}
          className="inline-flex h-10 items-center gap-1.5 rounded-full bg-surface/80 px-4 text-[13.5px] font-medium text-ink shadow-card backdrop-blur transition-colors hover:bg-surface"
        >
          <Heart size={15} aria-hidden="true" />
          {t('dashboard.viewRelationship')}
        </Link>
        <Link
          to={`/partners/${partner.partnerId}/timeline`}
          className="inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-[13.5px] font-medium text-hero-ink/80 transition-colors hover:bg-surface/50"
        >
          <Milestone size={15} aria-hidden="true" />
          {t('partner.detail.timeline')}
        </Link>
      </div>
    </section>
  )
}

/* ----------------------------------------------------------------- today */

export function TodayWidget({ partner }: { partner: DashboardPartner }) {
  const { t } = useTranslation()
  const name = partner.nickname ?? partner.name
  const mine = partner.myCheckInToday
  const theirs = partner.partnerCheckInToday
  const observed = partner.latestObservation

  return (
    <Widget title={t('common.today')} icon={<SmilePlus size={15} />} className="h-full">
      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-[16px] bg-surface-2 p-3">
          <p className="text-[12px] text-ink-3">{t('ui.you')}</p>
          {mine ? (
            <p className="mt-1.5 flex items-center gap-1.5 text-[14px] font-medium text-ink">
              <span className="text-[22px] leading-none" aria-hidden="true">{moodEmoji[mine.mood]}</span>
              <span className="truncate">{t(`mood.${mine.mood}`)}</span>
            </p>
          ) : (
            <p className="mt-1.5 text-[13px] text-ink-3">{t('dashboard.noCheckInYet')}</p>
          )}
        </div>
        <div className="rounded-[16px] bg-surface-2 p-3">
          <p className="truncate text-[12px] text-ink-3">{name}</p>
          {theirs ? (
            <p className="mt-1.5 flex items-center gap-1.5 text-[14px] font-medium text-ink">
              <span className="text-[22px] leading-none" aria-hidden="true">{moodEmoji[theirs.mood]}</span>
              <span className="truncate">{t(`mood.${theirs.mood}`)}</span>
            </p>
          ) : (
            <p className="mt-1.5 text-[13px] text-ink-3">—</p>
          )}
        </div>
      </div>
      {observed && (
        <p className="mt-3 flex items-center gap-2 text-[13px] text-ink-2">
          <Eye size={14} className="shrink-0 text-plum" aria-hidden="true" />
          <span className="truncate">
            {t('dashboard.youObserved')}:{' '}
            <span aria-hidden="true">{observationEmoji[observed.observationType]} </span>
            {t(`observationType.${observed.observationType}`)}
          </span>
        </p>
      )}
      <Link
        to={`/check-in?partner=${partner.partnerId}`}
        className={`mt-4 flex h-10 items-center justify-center gap-2 rounded-full text-[13.5px] font-medium transition-colors ${
          mine ? 'border border-border-strong text-ink hover:bg-surface-2' : 'bg-accent text-on-accent hover:bg-accent-strong'
        }`}
      >
        <SmilePlus size={15} aria-hidden="true" />
        {mine ? t('ui.today.update') : t('dashboard.checkInNow')}
      </Link>
    </Widget>
  )
}

/* ----------------------------------------------------------------- cycle */

export function CycleWidget({ partner }: { partner: DashboardPartner }) {
  const { t } = useTranslation()
  const [logOpen, setLogOpen] = useState(false)
  const name = partner.nickname ?? partner.name
  const cycle = partner.cycle
  const ready = cycle.trackingEnabled && !cycle.insufficientData && cycle.currentPhase
  const from = todayISO()
  const to = useMemo(() => {
    const d = new Date()
    d.setDate(d.getDate() + 27)
    return toISODate(d)
  }, [])
  const { data: predictions } = usePredictions(ready ? partner.partnerId : undefined, from, to)
  const length = predictions?.cycleLength ?? null
  const phase = cycle.currentPhase
  const tone = phase ? phaseTone[phase] : phaseTone.FOLLICULAR

  return (
    <Widget
      title={t('cycle.title')}
      icon={<Moon size={15} />}
      link={{ to: `/partners/${partner.partnerId}/calendar`, label: t('nav.calendar') }}
      className="h-full"
    >
      {ready && phase ? (
        <>
          <div className="flex items-center gap-4">
            <ProgressRing
              value={length && cycle.currentCycleDay ? cycle.currentCycleDay / length : 0}
              color={tone.color}
              track={tone.soft}
              size={92}
              label={t('dashboard.cycleDay', { day: cycle.currentCycleDay })}
            >
              <span className="text-[10.5px] font-medium uppercase tracking-wider text-ink-3">{t('ui.cycle.day')}</span>
              <span className="font-display text-[26px] font-medium leading-none text-ink">
                {cycle.currentCycleDay ?? '—'}
              </span>
            </ProgressRing>
            <div className="min-w-0 space-y-1.5 text-[13px]">
              <Tag tone={tone.tag}>{t(`phase.${phase}.name`)}</Tag>
              {cycle.nextPeriodStart && (
                <p className="text-ink-2">
                  {t('dashboard.nextPeriod')}:{' '}
                  <span className="font-medium text-ink">{formatDayMonth(cycle.nextPeriodStart)}</span>
                </p>
              )}
              {cycle.ovulationDate && (
                <p className="text-ink-2">
                  {t('dashboard.ovulation')}: <span className="font-medium text-ink">{formatDayMonth(cycle.ovulationDate)}</span>
                </p>
              )}
            </div>
          </div>
          {predictions && predictions.days.length > 0 && (
            <div className="mt-4">
              <div className="flex gap-[3px]" aria-hidden="true">
                {predictions.days.map((day, i) => (
                  <motion.span
                    key={day.date}
                    initial={{ opacity: 0, scaleY: 0.3 }}
                    animate={{ opacity: 1, scaleY: 1 }}
                    transition={{ delay: i * 0.015, duration: 0.3 }}
                    className={`h-6 flex-1 rounded-full ${i === 0 ? 'ring-2 ring-ink/70 ring-offset-1 ring-offset-surface' : ''}`}
                    style={{
                      background: day.actualPeriod || day.predictedPeriod
                        ? 'var(--rose)'
                        : day.ovulation
                          ? 'var(--teal)'
                          : day.fertile
                            ? 'color-mix(in srgb, var(--teal) 45%, var(--surface))'
                            : 'var(--surface-3)',
                    }}
                  />
                ))}
              </div>
              <p className="mt-1.5 flex justify-between text-[11px] text-ink-3">
                <span>{t('common.today')}</span>
                <span>{t('ui.cycle.next4Weeks')}</span>
              </p>
            </div>
          )}
          <p className="mt-3 text-[11.5px] leading-snug text-ink-3">{t('cycle.disclaimer.estimate')}</p>
        </>
      ) : (
        <p className="text-[13.5px] leading-relaxed text-ink-3">
          {cycle.trackingEnabled ? t('dashboard.noCycleData') : t('dashboard.noTracking')}
        </p>
      )}
      <button
        type="button"
        onClick={() => setLogOpen(true)}
        className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-full bg-rose-soft text-[13.5px] font-medium text-rose transition-opacity hover:opacity-85"
      >
        <Droplet size={15} aria-hidden="true" />
        {t('dashboard.logPeriod')}
      </button>
      <LogPeriodSheet
        open={logOpen}
        onClose={() => setLogOpen(false)}
        partnerId={partner.partnerId}
        partnerName={name}
      />
    </Widget>
  )
}

/* ---------------------------------------------------------------- advice */

export function AdviceWidget({ partner }: { partner: DashboardPartner }) {
  const { t } = useTranslation()
  const advice = partner.adviceOfTheDay
  return (
    <section className="card relative flex h-full flex-col overflow-hidden p-5">
      <span
        aria-hidden="true"
        className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[radial-gradient(circle,var(--hero-c),transparent_70%)]"
      />
      <h2 className="relative flex items-center gap-2 text-[13px] font-semibold text-ink">
        <Lightbulb size={15} className="text-ink-3" aria-hidden="true" />
        {t('dashboard.adviceToday')}
      </h2>
      {advice ? (
        <>
          <p className="relative mt-4 flex-1 font-display text-[18px] font-normal leading-[1.45] text-ink">
            {adviceText(advice)}
          </p>
          <p className="relative mt-4 text-[12px] text-ink-3">{t(`adviceSource.${advice.source}`)}</p>
        </>
      ) : (
        <p className="relative mt-4 text-[13.5px] text-ink-3">{t('ui.advice.none')}</p>
      )}
    </section>
  )
}

/* ------------------------------------------------------------- upcoming */

export function UpcomingWidget({ events }: { events: UpcomingEvent[] }) {
  const { t } = useTranslation()
  return (
    <Widget
      title={t('ui.panel.upcoming')}
      icon={<CalendarDays size={15} />}
      link={{ to: '/calendar', label: t('nav.calendar') }}
      className="h-full"
    >
      {events.length > 0 ? (
        <UpcomingList events={events} />
      ) : (
        <div className="py-4 text-center">
          <p className="text-[13.5px] text-ink-3">{t('ui.panel.nothingUpcoming')}</p>
          <Link
            to="/calendar?new=plan"
            className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-full bg-lavender-soft px-3.5 text-[13px] font-medium text-lavender"
          >
            <CalendarPlus size={14} aria-hidden="true" />
            {t('agenda.schedulePlan')}
          </Link>
        </div>
      )}
    </Widget>
  )
}

/* ------------------------------------------------------- quick actions */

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

export function QuickActionsWidget({ partner }: { partner: DashboardPartner | undefined }) {
  const { t } = useTranslation()
  const actions = useQuickActions(partner)
  return (
    <Widget title={t('ui.quick.title')} icon={<Sparkles size={15} />} className="h-full">
      <div className="grid grid-cols-2 gap-2.5">
        {actions.map(({ to, icon: Icon, label, tone }) => (
          <Link
            key={to}
            to={to}
            className="group flex min-h-[92px] flex-col justify-between rounded-[16px] border border-border p-3 transition-[background-color,transform] duration-200 hover:-translate-y-0.5 hover:bg-surface-2"
          >
            <span className={`flex h-9 w-9 items-center justify-center rounded-[11px] ${tone}`}>
              <Icon size={17} aria-hidden="true" />
            </span>
            <span className="text-[13px] font-medium leading-snug text-ink">{label}</span>
          </Link>
        ))}
      </div>
    </Widget>
  )
}

/* ---------------------------------------------------------------- stats */

type Metric = 'mood' | 'satisfaction' | 'energy'

export function StatsWidget() {
  const { t } = useTranslation()
  const { data: xp } = useXp()
  const { data: stats } = useStats()
  const { data: trends } = useTrends(4)
  const [metric, setMetric] = useState<Metric>('mood')
  const now = new Date()
  const { data: encounters } = useEncounters(
    toISODate(new Date(now.getFullYear(), now.getMonth(), 1)),
    toISODate(new Date(now.getFullYear(), now.getMonth() + 1, 0)),
  )

  const pick = (d: NonNullable<typeof trends>['days'][number]) =>
    metric === 'mood' ? d.myMood : metric === 'satisfaction' ? d.mySatisfaction : d.myEnergy
  const hasTrend = trends && trends.days.some((d) => pick(d) !== null)
  const lang = i18n.language?.startsWith('en') ? 'en-US' : 'es-ES'

  return (
    <Widget
      title={t('ui.stats.title')}
      icon={<LineChartIcon size={15} />}
      link={{ to: '/trends', label: t('nav.trends') }}
      className="h-full"
    >
      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-[16px] bg-surface-2 p-3">
          <p className="text-[11.5px] text-ink-3">{t('dashboard.kpi.level')}</p>
          <p className="mt-1 font-display text-[26px] font-medium leading-none text-ink">
            {xp ? <AnimatedNumber value={xp.level} /> : '—'}
          </p>
          {xp && (
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-surface-3">
              <motion.div
                className="h-full rounded-full bg-peach"
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, (xp.xpIntoLevel / Math.max(1, xp.xpForNextLevel)) * 100)}%` }}
                transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          )}
        </div>
        <div className="rounded-[16px] bg-surface-2 p-3">
          <p className="truncate text-[11.5px] text-ink-3">{t('dashboard.kpi.encountersMonth')}</p>
          <p className="mt-1 font-display text-[26px] font-medium leading-none text-ink">
            {encounters ? <AnimatedNumber value={encounters.length} /> : '—'}
          </p>
        </div>
        <div className="rounded-[16px] bg-surface-2 p-3">
          <p className="truncate text-[11.5px] text-ink-3">{t('dashboard.kpi.partners')}</p>
          <p className="mt-1 font-display text-[26px] font-medium leading-none text-ink">
            {stats ? <AnimatedNumber value={stats.activeRelationships} /> : '—'}
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[12.5px] font-medium text-ink-2">{t('ui.stats.last4Weeks')}</p>
        <SegmentedControl
          ariaLabel={t('ui.stats.title')}
          value={metric}
          onChange={setMetric}
          options={[
            { value: 'mood', label: t('trends.mood') },
            { value: 'satisfaction', label: t('trends.satisfaction') },
            { value: 'energy', label: t('trends.energy') },
          ]}
        />
      </div>
      <div className="mt-2">
        {trends && hasTrend ? (
          <LineChart
            dates={trends.days.map((d) => d.date)}
            series={[{ key: metric, label: t('trends.me'), color: 'var(--chart-me)', values: trends.days.map(pick) }]}
            height={150}
            formatDate={(iso) => parseISODate(iso).toLocaleDateString(lang, { day: 'numeric', month: 'short' })}
            ariaLabel={t(`trends.${metric}`)}
          />
        ) : (
          <p className="rounded-[16px] bg-surface-2 px-4 py-6 text-center text-[13px] text-ink-3">
            {t('ui.stats.noTrend')}
          </p>
        )}
      </div>
    </Widget>
  )
}

/* ---------------------------------------------------- mini calendar */

export function MiniCalendarWidget() {
  const { t } = useTranslation()
  const now = new Date()
  const month = new Date(now.getFullYear(), now.getMonth(), 1)
  const start = toISODate(month)
  const end = toISODate(new Date(month.getFullYear(), month.getMonth() + 1, 0))
  const { data: plans } = useDatePlans(start, end)
  const { data: encounters } = useEncounters(start, end)
  const planDays = new Set(plans?.map((p) => p.date))
  const encounterDays = new Set(encounters?.map((e) => e.date))
  const today = todayISO()
  const firstWeekday = (month.getDay() + 6) % 7
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()

  return (
    <Widget
      title={formatMonthYear(month)}
      icon={<CalendarDays size={15} />}
      link={{ to: '/calendar', label: t('ui.open') }}
      className="h-full"
    >
      <div className="grid grid-cols-7 text-center text-[10.5px] font-semibold uppercase text-ink-3">
        {weekdayInitials().map((d, i) => (
          <span key={i} className="py-1">
            {d}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-y-1">
        {Array.from({ length: firstWeekday }, (_, i) => (
          <span key={`b${i}`} />
        ))}
        {Array.from({ length: daysInMonth }, (_, i) => {
          const iso = toISODate(new Date(month.getFullYear(), month.getMonth(), i + 1))
          const isToday = iso === today
          return (
            <Link
              key={iso}
              to={`/calendar?date=${iso}`}
              aria-label={formatDate(iso)}
              className={`relative mx-auto flex h-9 w-9 items-center justify-center rounded-full text-[12.5px] tabular-nums transition-colors ${
                isToday ? 'bg-accent font-semibold text-on-accent' : 'text-ink hover:bg-surface-2'
              }`}
            >
              {i + 1}
              <span aria-hidden="true" className="absolute bottom-0.5 flex gap-0.5">
                {planDays.has(iso) && <span className={`h-1 w-1 rounded-full ${isToday ? 'bg-on-accent' : 'bg-lavender'}`} />}
                {encounterDays.has(iso) && <BombMarker />}
              </span>
            </Link>
          )
        })}
      </div>
      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11.5px] text-ink-3">
        <span className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-lavender" />
          {t('agenda.legend.plan')}
        </span>
        <span className="flex items-center gap-1.5">
          <BombMarker />
          {t('agenda.legend.encounter')}
        </span>
      </p>
    </Widget>
  )
}

/* ----------------------------------------------------- partner picker */

export function PartnerSwitcher({
  partners,
  value,
  onChange,
}: {
  partners: DashboardPartner[]
  value: string
  onChange: (id: string) => void
}) {
  const { t } = useTranslation()
  if (partners.length < 2) return null
  return (
    <div role="tablist" aria-label={t('ui.focusPartner')} className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
      {partners.map((p) => {
        const active = p.partnerId === value
        return (
          <button
            type="button"
            key={p.partnerId}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(p.partnerId)}
            className={`relative flex h-11 shrink-0 items-center gap-2 rounded-full border pl-1.5 pr-4 text-[13.5px] font-medium transition-colors ${
              active ? 'border-transparent text-ink' : 'border-border text-ink-2 hover:bg-surface-2'
            }`}
          >
            {active && (
              <motion.span
                layoutId="partner-switch"
                className="absolute inset-0 rounded-full border border-border bg-surface shadow-raised"
                transition={{ type: 'spring', stiffness: 480, damping: 38 }}
              />
            )}
            <span className="relative">
              <Avatar emoji={p.avatarEmoji} name={p.name} size="sm" />
            </span>
            <span className="relative">{p.nickname ?? p.name}</span>
          </button>
        )
      })}
    </div>
  )
}
