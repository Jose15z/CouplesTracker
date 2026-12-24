import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Droplet, Heart } from 'lucide-react'
import { useEncounters, useMilestones, usePartner, usePredictions } from '../../lib/queries'
import { PageLoader } from '../../components/ui/Spinner'
import { Tag } from '../../components/ui/Tag'
import { Button } from '../../components/ui/Button'
import { PageHeader } from '../../components/ui/PageHeader'
import { CellChip, LegendItem, MonthGrid } from './MonthGrid'
import { useShell } from '../../app/shellContext'
import { phaseTone } from '../dashboard/dashboardData'
import { LogPeriodSheet } from './LogPeriodSheet'
import { EncounterMarker, OvulationMarker } from './DayMarkers'
import { formatFullDay, parseISODate, toISODate, todayISO } from '../../lib/dates'
import type { CycleDay, Encounter, Milestone } from '../../lib/types'

interface DayEvent {
  kind: 'milestone' | 'anniversary'
  label: string
}

export function PartnerCalendarPage() {
  const { id } = useParams<{ id: string }>()
  const { t } = useTranslation()
  const { panelVisible } = useShell()
  const { data: partner, isLoading } = usePartner(id)
  const { data: milestones } = useMilestones(id)

  const [month, setMonth] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })
  const [selected, setSelected] = useState<string>(todayISO())
  const [logOpen, setLogOpen] = useState(false)

  const monthStart = toISODate(month)
  const monthEnd = toISODate(new Date(month.getFullYear(), month.getMonth() + 1, 0))
  const { data: predictions } = usePredictions(id, monthStart, monthEnd)
  const { data: encounters } = useEncounters(monthStart, monthEnd)

  const encountersByDate = useMemo(() => {
    const map = new Map<string, Encounter[]>()
    encounters
      ?.filter((e) => e.partnerId === id)
      .forEach((e) => map.set(e.date, [...(map.get(e.date) ?? []), e]))
    return map
  }, [encounters, id])

  const dayInfo = useMemo(() => {
    const map = new Map<string, CycleDay>()
    predictions?.days.forEach((day) => map.set(day.date, day))
    return map
  }, [predictions])

  const eventsByDate = useMemo(() => {
    const map = new Map<string, DayEvent[]>()
    const push = (date: string, event: DayEvent) => {
      map.set(date, [...(map.get(date) ?? []), event])
    }
    milestones?.forEach((milestone: Milestone) => push(milestone.date, {
      kind: 'milestone',
      label: milestone.title,
    }))
    // Anniversary: same month/day as the reference date, any year after it.
    const rel = partner?.relationship
    const base = rel?.marriageDate ?? rel?.togetherSince
    if (base && rel?.status === 'ACTIVE') {
      const baseDate = parseISODate(base)
      if (
        baseDate.getMonth() === month.getMonth() &&
        month.getFullYear() > baseDate.getFullYear()
      ) {
        const years = month.getFullYear() - baseDate.getFullYear()
        push(toISODate(new Date(month.getFullYear(), month.getMonth(), baseDate.getDate())), {
          kind: 'anniversary',
          label: t('dashboard.anniversaryYears', { years }),
        })
      }
    }
    return map
  }, [milestones, partner, month, t])

  if (isLoading) return <PageLoader />
  if (!partner) return null

  const today = todayISO()
  const selectedInfo = dayInfo.get(selected)
  const selectedEvents = eventsByDate.get(selected) ?? []
  const selectedEncounters = encountersByDate.get(selected) ?? []
  const name = partner.nickname ?? partner.name

  const tint = (iso: string): string | undefined => {
    const info = dayInfo.get(iso)
    if (info?.actualPeriod) return 'bg-rose-soft text-rose font-semibold'
    if (info?.predictedPeriod) return 'bg-[repeating-linear-gradient(135deg,var(--rose-soft)_0_6px,transparent_6px_10px)] text-rose'
    if (info?.ovulation) return 'bg-teal-soft text-teal font-semibold ring-1 ring-inset ring-teal/50'
    if (info?.fertile) return 'bg-teal-soft/70 text-teal'
    return undefined
  }

  return (
    <div className="space-y-6 md:space-y-8">
      <PageHeader
        back={{ to: `/partners/${partner.id}`, label: partner.name }}
        eyebrow={t('cycle.title')}
        title={t('calendar.of', { name })}
        actions={
          <Button icon={<Droplet size={15} />} onClick={() => setLogOpen(true)}>
            {t('period.log')}
          </Button>
        }
      />

      <div className={`grid gap-6 ${panelVisible ? 'xl:grid-cols-[minmax(0,1fr)_300px] wide:grid-cols-1' : 'lg:grid-cols-[minmax(0,1fr)_320px]'}`}>
        <MonthGrid
          month={month}
          onMonthChange={setMonth}
          selected={selected}
          onSelect={(iso) => {
            setSelected(iso)
            const d = parseISODate(iso)
            if (d.getMonth() !== month.getMonth()) setMonth(new Date(d.getFullYear(), d.getMonth(), 1))
          }}
          cell={(iso) => {
            const info = dayInfo.get(iso)
            const events = eventsByDate.get(iso) ?? []
            const hasEncounter = encountersByDate.has(iso)
            return {
              className: tint(iso),
              corner: info?.ovulation ? <OvulationMarker /> : undefined,
              label: [
                info?.phase ? t(`phase.${info.phase}.name`) : '',
                info?.actualPeriod ? t('calendar.legend.period') : info?.predictedPeriod ? t('calendar.legend.predictedPeriod') : '',
                info?.fertile ? t('calendar.legend.fertile') : '',
                events.length ? t('calendar.legend.event') : '',
                hasEncounter ? t('calendar.legend.encounter') : '',
              ]
                .filter(Boolean)
                .join(', '),
              dots: (
                <>
                  {events.length > 0 && <span className="h-1.5 w-1.5 rounded-full bg-plum" />}
                  {hasEncounter && <EncounterMarker />}
                </>
              ),
              chips:
                events.length > 0 || hasEncounter ? (
                  <>
                    {events.slice(0, 1).map((event, i) => (
                      <CellChip key={i} tone="bg-plum-soft text-plum">
                        <Heart size={10} className="shrink-0" />
                        <span className="truncate">{event.label}</span>
                      </CellChip>
                    ))}
                    {hasEncounter && (
                      <CellChip tone="bg-peach-soft text-peach">
                        <EncounterMarker />
                      </CellChip>
                    )}
                  </>
                ) : undefined,
            }
          }}
          footer={
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              <LegendItem swatch={<span className="h-3 w-3 rounded-[4px] bg-rose-soft ring-1 ring-inset ring-rose/50" />} label={t('calendar.legend.period')} />
              <LegendItem
                swatch={<span className="h-3 w-3 rounded-[4px] bg-[repeating-linear-gradient(135deg,var(--rose-soft)_0_3px,transparent_3px_5px)] ring-1 ring-inset ring-rose/30" />}
                label={t('calendar.legend.predictedPeriod')}
              />
              <LegendItem swatch={<span className="h-3 w-3 rounded-[4px] bg-teal-soft" />} label={t('calendar.legend.fertile')} />
              <LegendItem swatch={<OvulationMarker />} label={t('calendar.legend.ovulation')} />
              <LegendItem swatch={<EncounterMarker />} label={t('calendar.legend.encounter')} />
              <LegendItem swatch={<span className="h-2 w-2 rounded-full bg-plum" />} label={t('calendar.legend.event')} />
            </div>
          }
        />

        <aside className="card h-fit p-5 lg:sticky lg:top-24">
          <p className="eyebrow">{t('ui.calendar.dayAgenda')}</p>
          <h2 className="mt-1 font-display text-[22px] font-semibold leading-tight text-ink">
            {formatFullDay(parseISODate(selected))}
          </h2>

          {selectedInfo?.phase ? (
            <div
              className="mt-4 rounded-[10px] p-4"
              style={{ background: phaseTone[selectedInfo.phase].soft }}
            >
              <div className="flex items-center justify-between gap-2">
                <Tag tone={phaseTone[selectedInfo.phase].tag}>{t(`phase.${selectedInfo.phase}.name`)}</Tag>
                {selectedInfo.cycleDay && (
                  <span className="text-[12.5px] font-medium text-ink-2">
                    {t('calendar.dayDetail.cycleDay', { day: selectedInfo.cycleDay })}
                  </span>
                )}
              </div>
              <p className="mt-2.5 text-[13.5px] leading-relaxed text-ink-2">{t(`phase.${selectedInfo.phase}.desc`)}</p>
              {(selectedInfo.fertile || selectedInfo.ovulation) && (
                <p className="mt-2 flex items-center gap-1.5 text-[13px] font-medium text-teal">
                  {selectedInfo.ovulation && <OvulationMarker size="md" />}
                  {selectedInfo.ovulation ? t('calendar.legend.ovulation') : t('calendar.legend.fertile')}
                </p>
              )}
            </div>
          ) : (
            <p className="mt-4 text-[13.5px] text-ink-3">{t('dashboard.noCycleData')}</p>
          )}

          <div className="mt-5">
            <h3 className="eyebrow">{t('calendar.dayDetail.events')}</h3>
            <ul className="mt-2 space-y-2">
              {selectedEvents.map((event, i) => (
                <li key={i} className="flex items-center gap-2.5 rounded-[14px] bg-plum-soft px-3 py-2.5 text-[13.5px] font-medium text-plum">
                  <Heart size={14} aria-hidden="true" />
                  {event.label}
                </li>
              ))}
              {selectedEncounters.map((encounter) => (
                <li key={encounter.id} className="flex items-start gap-2.5 rounded-[14px] bg-peach-soft px-3 py-2.5 text-[13.5px] text-ink">
                  <EncounterMarker size="md" />
                  <span>
                    {t('calendar.legend.encounter')}
                    {encounter.notes && <span className="block text-[12.5px] text-ink-3">{encounter.notes}</span>}
                  </span>
                </li>
              ))}
            </ul>
            {selectedEvents.length === 0 && selectedEncounters.length === 0 && (
              <p className="mt-2 text-[13.5px] text-ink-3">{t('calendar.dayDetail.noEvents')}</p>
            )}
          </div>

          {selected <= today && (
            <Button
              variant="soft"
              size="sm"
              className="mt-5 !bg-rose-soft !text-rose"
              icon={<Droplet size={14} />}
              onClick={() => setLogOpen(true)}
            >
              {t('calendar.dayDetail.logPeriodHere')}
            </Button>
          )}

          {predictions && (
            <p className="mt-5 border-t border-border pt-3 text-[11.5px] leading-snug text-ink-3">
              {t('cycle.disclaimer.estimate')} {t('cycle.disclaimer.notContraception')}
            </p>
          )}
        </aside>
      </div>

      <LogPeriodSheet
        open={logOpen}
        onClose={() => setLogOpen(false)}
        partnerId={partner.id}
        partnerName={partner.nickname ?? partner.name}
        initialDate={selected !== today ? selected : undefined}
      />
    </div>
  )
}
