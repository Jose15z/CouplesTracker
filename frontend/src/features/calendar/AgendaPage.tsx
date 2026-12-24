import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion } from 'motion/react'
import {
  CalendarDays,
  CalendarHeart,
  CalendarPlus,
  ChevronRight,
  Clock3,
  Flame,
  Gift,
  MapPin,
  Plus,
  Trash2,
} from 'lucide-react'
import {
  useDatePlans,
  useDeleteDatePlan,
  useDeleteEncounter,
  useEncounters,
  usePartners,
  usePartnersPredictions,
  useUpcomingDatePlans,
} from '../../lib/queries'
import { PageLoader } from '../../components/ui/Spinner'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { buttonClass } from '../../components/ui/buttonStyles'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { Sheet } from '../../components/ui/Sheet'
import { useToast } from '../../components/ui/Toast'
import { SchedulePlanSheet, LogEncounterSheet } from './AgendaSheets'
import { EncounterMarker, OvulationMarker } from './DayMarkers'
import { CellChip, LegendItem, MonthGrid } from './MonthGrid'
import { useShell } from '../../app/shellContext'
import { formatDate, formatFullDay, parseISODate, toISODate, todayISO } from '../../lib/dates'
import { UpcomingList } from '../dashboard/UpcomingList'
import type { DatePlan, Encounter } from '../../lib/types'

/** "20:30:00" → "20:30" */
function shortTime(time: string | null): string | null {
  return time ? time.slice(0, 5) : null
}

const ISO = /^\d{4}-\d{2}-\d{2}$/

interface DayAgendaProps {
  iso: string
  plans: DatePlan[]
  encounters: Encounter[]
  birthdays: string[]
  ovulations: string[]
  onPlan: () => void
  onLog: () => void
  onDeletePlan: (id: string) => void
  onDeleteEncounter: (id: string) => void
}

/** Everything on the selected day, as a vertical agenda. */
function DayAgenda({
  iso,
  plans,
  encounters,
  birthdays,
  ovulations,
  onPlan,
  onLog,
  onDeletePlan,
  onDeleteEncounter,
}: DayAgendaProps) {
  const { t } = useTranslation()
  const empty = plans.length + encounters.length + birthdays.length + ovulations.length === 0
  const canLog = iso <= todayISO()

  return (
    <section aria-label={formatFullDay(parseISODate(iso))}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={iso}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.2 }}
        >
          <p className="eyebrow">{t('ui.calendar.dayAgenda')}</p>
          <h2 className="mt-1 font-display text-[22px] font-semibold leading-tight text-ink">
            {formatFullDay(parseISODate(iso))}
          </h2>

          <ul className="mt-4 space-y-2">
            {ovulations.map((name) => (
              <li key={`ov-${name}`} className="flex items-center gap-3 rounded-[10px] bg-teal-soft px-3.5 py-3 text-[13.5px] font-medium text-teal">
                <OvulationMarker size="md" />
                {t('agenda.ovulationOf', { name })}
              </li>
            ))}
            {birthdays.map((name) => (
              <li key={`bd-${name}`} className="flex items-center gap-3 rounded-[10px] bg-teal-soft px-3.5 py-3 text-[13.5px] font-medium text-teal">
                <Gift size={16} aria-hidden="true" />
                {t('agenda.birthday', { name })}
              </li>
            ))}
            {plans.map((plan) => (
              <li key={plan.id} className="flex gap-3 rounded-[10px] border border-border bg-surface p-3.5">
                <span className="w-1 shrink-0 rounded-full bg-lavender" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="text-[14.5px] font-medium text-ink">{plan.title}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-ink-2">
                    {shortTime(plan.startTime) && (
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock3 size={12} aria-hidden="true" />
                        {shortTime(plan.startTime)}
                      </span>
                    )}
                    {plan.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin size={12} aria-hidden="true" />
                        {plan.location}
                      </span>
                    )}
                    {plan.partnerName && <span>{plan.partnerName}</span>}
                  </p>
                  {plan.notes && <p className="mt-1 text-[12.5px] text-ink-3">{plan.notes}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => onDeletePlan(plan.id)}
                  aria-label={`${t('common.delete')}: ${plan.title}`}
                  className="-mr-1 -mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] text-ink-3 transition-colors hover:bg-danger-soft hover:text-danger"
                >
                  <Trash2 size={15} />
                </button>
              </li>
            ))}
            {encounters.map((encounter) => (
              <li key={encounter.id} className="flex items-start gap-3 rounded-[10px] border border-border bg-surface p-3.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-peach-soft">
                  <EncounterMarker size="md" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-medium text-ink">
                    {t('agenda.encounterWith', { name: encounter.partnerName ?? t('agenda.unknownPartner') })}
                  </p>
                  {encounter.notes && <p className="mt-0.5 text-[12.5px] text-ink-3">{encounter.notes}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteEncounter(encounter.id)}
                  aria-label={t('common.delete')}
                  className="-mr-1 -mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] text-ink-3 transition-colors hover:bg-danger-soft hover:text-danger"
                >
                  <Trash2 size={15} />
                </button>
              </li>
            ))}
          </ul>
          {empty && (
            <p className="mt-3 rounded-[10px] border border-dashed border-border-strong px-4 py-5 text-center text-[13.5px] text-ink-3">
              {t('agenda.nothingThatDay')}
            </p>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            <Button size="sm" variant="soft" icon={<CalendarPlus size={14} />} onClick={onPlan}>
              {t('agenda.scheduleHere')}
            </Button>
            {canLog && (
              <Button size="sm" variant="secondary" icon={<Flame size={14} />} onClick={onLog}>
                {t('agenda.logHere')}
              </Button>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </section>
  )
}

export function AgendaPage() {
  const { t } = useTranslation()
  const { panelVisible } = useShell()
  const toast = useToast()
  const [searchParams, setSearchParams] = useSearchParams()
  const { data: partners, isLoading } = usePartners()

  const dateParam = searchParams.get('date')
  const initialDate = dateParam && ISO.test(dateParam) ? dateParam : todayISO()
  const [selected, setSelected] = useState<string>(initialDate)
  const [month, setMonth] = useState(() => {
    const d = parseISODate(initialDate)
    return new Date(d.getFullYear(), d.getMonth(), 1)
  })
  // A new ?date= while already here (e.g. from "upcoming") moves the selection.
  const [seenDateParam, setSeenDateParam] = useState(dateParam)
  if (dateParam !== seenDateParam) {
    setSeenDateParam(dateParam)
    if (dateParam && ISO.test(dateParam)) {
      const d = parseISODate(dateParam)
      setSelected(dateParam)
      setMonth(new Date(d.getFullYear(), d.getMonth(), 1))
    }
  }
  // Deep links from quick actions: /calendar?new=plan|encounter
  const action = searchParams.get('new')
  const [localPlan, setPlanOpen] = useState(false)
  const [localLog, setLogOpen] = useState(false)
  const planOpen = localPlan || action === 'plan'
  const logOpen = localLog || action === 'encounter'
  const clearAction = () => {
    if (!searchParams.has('new')) return
    const next = new URLSearchParams(searchParams)
    next.delete('new')
    setSearchParams(next, { replace: true })
  }
  const [addOpen, setAddOpen] = useState(false)
  const [deletePlanId, setDeletePlanId] = useState<string | null>(null)
  const [deleteEncounterId, setDeleteEncounterId] = useState<string | null>(null)


  const monthStart = toISODate(month)
  const monthEnd = toISODate(new Date(month.getFullYear(), month.getMonth() + 1, 0))
  const { data: plans } = useDatePlans(monthStart, monthEnd)
  const { data: encounters } = useEncounters(monthStart, monthEnd)
  const { data: upcoming } = useUpcomingDatePlans()
  const cyclePartnerIds = useMemo(
    () => (partners ?? []).filter((p) => p.relationship?.status !== 'ENDED').map((p) => p.id),
    [partners],
  )
  const cyclePredictions = usePartnersPredictions(cyclePartnerIds, monthStart, monthEnd)
  const deletePlan = useDeleteDatePlan()
  const deleteEncounter = useDeleteEncounter()

  const plansByDate = useMemo(() => {
    const map = new Map<string, DatePlan[]>()
    plans?.forEach((plan) => map.set(plan.date, [...(map.get(plan.date) ?? []), plan]))
    return map
  }, [plans])

  const encountersByDate = useMemo(() => {
    const map = new Map<string, Encounter[]>()
    encounters?.forEach((e) => map.set(e.date, [...(map.get(e.date) ?? []), e]))
    return map
  }, [encounters])

  // Birthdays falling in this month, from the partners' birth dates.
  const birthdaysByDate = useMemo(() => {
    const map = new Map<string, string[]>()
    ;(partners ?? [])
      .filter((p) => p.birthDate && p.relationship?.status !== 'ENDED')
      .forEach((p) => {
        const birth = parseISODate(p.birthDate!)
        if (birth.getMonth() !== month.getMonth()) return
        const iso = toISODate(new Date(month.getFullYear(), month.getMonth(), birth.getDate()))
        map.set(iso, [...(map.get(iso) ?? []), p.nickname ?? p.name])
      })
    return map
  }, [partners, month])

  // Estimated ovulation days of every active partner this month (cheap: ≤31 days each).
  const ovulationByDate = new Map<string, string[]>()
  cyclePredictions.forEach((result, i) => {
    const partner = partners?.find((p) => p.id === cyclePartnerIds[i])
    if (!partner) return
    result.data?.days.forEach((day) => {
      if (!day.ovulation) return
      ovulationByDate.set(day.date, [...(ovulationByDate.get(day.date) ?? []), partner.nickname ?? partner.name])
    })
  })

  if (isLoading) return <PageLoader />

  const active = (partners ?? []).filter((p) => p.relationship?.status !== 'ENDED')

  if (active.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader title={t('agenda.title')} description={t('agenda.subtitle')} />
        <div className="card">
          <EmptyState
            icon={<CalendarDays size={26} strokeWidth={1.6} />}
            title={t('agenda.title')}
            body={t('agenda.form.noPartners')}
            action={
              <Link to="/partners?new=1" className={buttonClass('primary')}>
                <Plus size={16} aria-hidden="true" />
                {t('partner.add')}
              </Link>
            }
          />
        </div>
      </div>
    )
  }

  const selectedPlans = plansByDate.get(selected) ?? []
  const selectedEncounters = encountersByDate.get(selected) ?? []
  const upcomingEvents = (upcoming ?? []).map((plan) => ({
    key: plan.id,
    kind: 'plan' as const,
    date: plan.date,
    daysUntil: Math.round((parseISODate(plan.date).getTime() - parseISODate(todayISO()).getTime()) / 86_400_000),
    title: plan.title,
    subtitle: plan.partnerName ?? undefined,
    time: shortTime(plan.startTime),
    to: `/calendar?date=${plan.date}`,
  }))

  const selectDay = (iso: string) => {
    setSelected(iso)
    const d = parseISODate(iso)
    if (d.getMonth() !== month.getMonth() || d.getFullYear() !== month.getFullYear()) {
      setMonth(new Date(d.getFullYear(), d.getMonth(), 1))
    }
  }

  return (
    <div className="space-y-6 md:space-y-8">
      <PageHeader
        title={t('agenda.title')}
        description={t('agenda.subtitle')}
        actions={
          <div className="hidden gap-2 md:flex">
            <Button variant="secondary" icon={<Flame size={15} />} onClick={() => setLogOpen(true)}>
              {t('agenda.logEncounter')}
            </Button>
            <Button icon={<CalendarPlus size={15} />} onClick={() => setPlanOpen(true)}>
              {t('agenda.schedulePlan')}
            </Button>
          </div>
        }
      />

      <div className={`grid gap-6 ${panelVisible ? 'xl:grid-cols-[minmax(0,1fr)_300px] wide:grid-cols-1' : 'lg:grid-cols-[minmax(0,1fr)_320px]'}`}>
        <MonthGrid
          month={month}
          onMonthChange={setMonth}
          selected={selected}
          onSelect={selectDay}
          cell={(iso) => {
            const dayPlans = plansByDate.get(iso) ?? []
            const dayEncounters = encountersByDate.get(iso) ?? []
            const dayBirthdays = birthdaysByDate.get(iso) ?? []
            const extras = dayPlans.length + dayBirthdays.length + (dayEncounters.length ? 1 : 0) - 2
            return {
              corner: ovulationByDate.has(iso) ? <OvulationMarker /> : undefined,
              label: [
                dayPlans.length ? `${dayPlans.length} ${t('agenda.plans').toLowerCase()}` : '',
                dayEncounters.length ? t('agenda.legend.encounter') : '',
                dayBirthdays.length ? t('agenda.legend.birthday') : '',
                ovulationByDate.has(iso) ? t('agenda.legend.ovulation') : '',
              ]
                .filter(Boolean)
                .join(', '),
              dots: (
                <>
                  {dayPlans.length > 0 && <span className="h-1.5 w-1.5 rounded-full bg-lavender" />}
                  {dayEncounters.length > 0 && <EncounterMarker />}
                  {dayBirthdays.length > 0 && <span className="h-1.5 w-1.5 rounded-full bg-teal" />}
                </>
              ),
              chips:
                dayPlans.length + dayEncounters.length + dayBirthdays.length > 0 ? (
                  <>
                    {dayBirthdays.slice(0, 1).map((name) => (
                      <CellChip key={name} tone="bg-teal-soft text-teal">
                        <Gift size={10} className="shrink-0" />
                        <span className="truncate">{name}</span>
                      </CellChip>
                    ))}
                    {dayPlans.slice(0, dayBirthdays.length ? 1 : 2).map((plan) => (
                      <CellChip key={plan.id} tone="bg-lavender-soft text-lavender">
                        <span className="truncate">
                          {shortTime(plan.startTime) && <span className="tabular-nums">{shortTime(plan.startTime)} </span>}
                          {plan.title}
                        </span>
                      </CellChip>
                    ))}
                    {dayEncounters.length > 0 && (
                      <CellChip tone="bg-peach-soft text-peach">
                        <EncounterMarker />
                        {dayEncounters.length > 1 && <span>×{dayEncounters.length}</span>}
                      </CellChip>
                    )}
                    {extras > 0 && <span className="px-1.5 text-[10.5px] font-medium text-ink-3">+{extras}</span>}
                  </>
                ) : undefined,
            }
          }}
          footer={
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              <LegendItem swatch={<span className="h-2 w-2 rounded-full bg-lavender" />} label={t('agenda.legend.plan')} />
              <LegendItem swatch={<EncounterMarker />} label={t('agenda.legend.encounter')} />
              <LegendItem swatch={<OvulationMarker />} label={t('agenda.legend.ovulation')} />
              <LegendItem swatch={<span className="h-2 w-2 rounded-full bg-teal" />} label={t('agenda.legend.birthday')} />
            </div>
          }
        />

        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <div className="card p-5">
            <DayAgenda
              iso={selected}
              plans={selectedPlans}
              encounters={selectedEncounters}
              birthdays={birthdaysByDate.get(selected) ?? []}
              ovulations={ovulationByDate.get(selected) ?? []}
              onPlan={() => setPlanOpen(true)}
              onLog={() => setLogOpen(true)}
              onDeletePlan={setDeletePlanId}
              onDeleteEncounter={setDeleteEncounterId}
            />
          </div>
        </aside>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="flex items-center gap-2 text-[13px] font-semibold text-ink">
            <CalendarHeart size={15} className="text-ink-3" aria-hidden="true" />
            {t('agenda.upcoming')}
          </h2>
          <div className="mt-3">
            {upcomingEvents.length > 0 ? (
              <UpcomingList events={upcomingEvents} />
            ) : (
              <p className="text-[13.5px] text-ink-3">{t('agenda.noUpcoming')}</p>
            )}
          </div>
        </section>

        <section className="card p-5">
          <h2 className="text-[13px] font-semibold text-ink">{t('agenda.cycleCalendars')}</h2>
          <ul className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0">
            {active.map((partner) => (
              <li key={partner.id} className="shrink-0">
                <Link
                  to={`/partners/${partner.id}/calendar`}
                  className="flex h-12 items-center gap-2.5 rounded-[9px] border border-border pl-1.5 pr-3 text-[13.5px] font-medium text-ink transition-colors hover:bg-surface-2"
                >
                  <Avatar emoji={partner.avatarEmoji} name={partner.name} size="sm" />
                  {partner.nickname ?? partner.name}
                  <ChevronRight size={15} className="text-ink-3" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Phones: floating add button above the tab bar */}
      <button
        type="button"
        onClick={() => setAddOpen(true)}
        aria-label={t('ui.quick.add')}
        className="fixed bottom-[calc(84px+env(safe-area-inset-bottom))] right-4 z-20 flex h-14 w-14 items-center justify-center rounded-[9px] bg-accent text-on-accent shadow-[0_12px_28px_-10px_var(--accent)] active:scale-95 md:hidden"
      >
        <Plus size={24} />
      </button>
      <Sheet open={addOpen} onClose={() => setAddOpen(false)} title={formatDate(selected)}>
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => {
              setAddOpen(false)
              setPlanOpen(true)
            }}
            className="flex min-h-14 w-full items-center gap-3 rounded-[10px] px-2 text-left hover:bg-surface-2"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-lavender-soft text-lavender">
              <CalendarPlus size={18} aria-hidden="true" />
            </span>
            <span className="text-[15px] font-medium text-ink">{t('agenda.schedulePlan')}</span>
          </button>
          {selected <= todayISO() && (
            <button
              type="button"
              onClick={() => {
                setAddOpen(false)
                setLogOpen(true)
              }}
              className="flex min-h-14 w-full items-center gap-3 rounded-[10px] px-2 text-left hover:bg-surface-2"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-peach-soft text-peach">
                <Flame size={18} aria-hidden="true" />
              </span>
              <span className="text-[15px] font-medium text-ink">{t('agenda.logEncounter')}</span>
            </button>
          )}
        </div>
      </Sheet>

      <SchedulePlanSheet open={planOpen} onClose={() => { setPlanOpen(false); clearAction() }} partners={active} initialDate={selected} />
      <LogEncounterSheet open={logOpen} onClose={() => { setLogOpen(false); clearAction() }} partners={active} initialDate={selected} />

      <ConfirmDialog
        open={deletePlanId !== null}
        title={t('agenda.deletePlanConfirm')}
        body={t('common.irreversible')}
        danger
        busy={deletePlan.isPending}
        onConfirm={() =>
          deletePlan.mutate(deletePlanId!, {
            onSuccess: () => {
              toast(t('common.saved'))
              setDeletePlanId(null)
            },
          })
        }
        onClose={() => setDeletePlanId(null)}
      />
      <ConfirmDialog
        open={deleteEncounterId !== null}
        title={t('agenda.deleteEncounterConfirm')}
        body={t('common.irreversible')}
        danger
        busy={deleteEncounter.isPending}
        onConfirm={() =>
          deleteEncounter.mutate(deleteEncounterId!, {
            onSuccess: () => {
              toast(t('common.saved'))
              setDeleteEncounterId(null)
            },
          })
        }
        onClose={() => setDeleteEncounterId(null)}
      />
    </div>
  )
}
