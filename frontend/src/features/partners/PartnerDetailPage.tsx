import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { CalendarDays, ChevronLeft, ChevronRight, CircleDashed, Heart, Link2, Milestone, Pencil, Share2, SmilePlus, Trash2 } from 'lucide-react'
import { BackLink } from '../../components/ui/PageHeader'

import { useCheckIns, usePartner, usePartners, useDeletePartner, useUpdateRelationship, useObservations } from '../../lib/queries'
import { PageLoader } from '../../components/ui/Spinner'
import { SegmentedControl } from '../../components/ui/SegmentedControl'
import { buttonClass } from '../../components/ui/buttonStyles'
import { completeness, dexNumber, dexOrder, entryStats, missingFields, typeColor } from '../../lib/dex'
import { Portrait } from '../dex/Portrait'
import { StatRadar } from '../dex/StatRadar'
import { ShareCardSheet } from '../dex/ShareCardSheet'
import { QuestionCard } from '../question/QuestionCard'
import { Tag } from '../../components/ui/Tag'
import { Button } from '../../components/ui/Button'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { useToast } from '../../components/ui/Toast'
import { PartnerFormSheet } from './PartnerFormSheet'
import { RelationshipSheet } from './RelationshipSheet'
import { CycleSection } from './CycleSection'
import { LinkedAccountSection } from '../links/LinkedAccountSection'
import { WishlistSection } from './WishlistSection'
import { observationEmoji } from '../../lib/emoji'
import { errorMessage } from '../../lib/errors'
import { formatDate, formatDayMonth, formatDuration } from '../../lib/dates'

const TABS = ['info', 'cycle', 'link', 'gifts', 'notes'] as const
type Tab = (typeof TABS)[number]

export function PartnerDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const toast = useToast()
  const { data: partner, isLoading } = usePartner(id)
  const { data: observations } = useObservations(id)
  const deletePartner = useDeletePartner()
  const updateRelationship = useUpdateRelationship(id ?? '')

  const { data: checkIns } = useCheckIns(id)
  const { data: partners } = usePartners()
  const [params, setParams] = useSearchParams()
  const tab: Tab = TABS.find((x) => x === params.get('tab')) ?? 'info'
  const [shareOpen, setShareOpen] = useState(false)

  const entries = dexOrder(partners ?? [])
  const index = entries.findIndex((p) => p.id === id)
  const prev = entries.length > 1 ? entries[(index - 1 + entries.length) % entries.length] : undefined
  const next = entries.length > 1 ? entries[(index + 1) % entries.length] : undefined
  const prevId = prev?.id
  const nextId = next?.id
  // Left / right arrows turn entries, like the device's pad.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return
      const el = e.target as HTMLElement
      if (el.closest('input, textarea, select, [role="tablist"], [role="radiogroup"]') || document.querySelector('[role="dialog"]')) return
      if (e.key === 'ArrowLeft' && prevId) navigate(`/partners/${prevId}`)
      if (e.key === 'ArrowRight' && nextId) navigate(`/partners/${nextId}`)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [prevId, nextId, navigate])

  const [editOpen, setEditOpen] = useState(false)
  const [relationshipOpen, setRelationshipOpen] = useState(false)
  const [confirm, setConfirm] = useState<'delete' | 'end' | null>(null)

  if (isLoading) return <PageLoader />
  if (!partner) return null
  const rel = partner.relationship
  const number = dexNumber(Math.max(index, 0))
  const missing = missingFields(partner)
  const percent = completeness(partner)
  const stats = entryStats(checkIns ?? [], new Date())
  const displayName = partner.nickname ?? partner.name

  const dateRows = rel
    ? ([
        ['datingStart', rel.datingStartDate],
        ['relationshipStart', rel.relationshipStartDate],
        ['engagement', rel.engagementDate],
        ['marriage', rel.marriageDate],
        ['end', rel.relationshipEndDate],
      ] as const).filter(([, value]) => value)
    : []

  const endRelationship = () => {
    updateRelationship.mutate(
      { status: 'ENDED' },
      {
        onSuccess: () => {
          toast(t('common.saved'))
          setConfirm(null)
        },
        onError: (err) => {
          toast(errorMessage(err), 'error')
          setConfirm(null)
        },
      },
    )
  }

  const reactivate = () => {
    updateRelationship.mutate(
      { status: 'ACTIVE' },
      {
        onSuccess: () => toast(t('common.saved')),
        onError: (err) => toast(errorMessage(err), 'error'),
      },
    )
  }

  return (
    <div className="space-y-6 md:space-y-8">
      <section>
        <div className="flex items-center justify-between gap-3">
          <BackLink to="/partners" label={t('dex.nav')} />
          {prev && next && (
            <div className="mb-3 flex gap-2 md:hidden">
              <Link to={`/partners/${prev.id}`} aria-label={t('dex.prevEntry')} className={buttonClass('secondary', 'md', '!px-2.5')}>
                <ChevronLeft size={18} />
              </Link>
              <Link to={`/partners/${next.id}`} aria-label={t('dex.nextEntry')} className={buttonClass('secondary', 'md', '!px-2.5')}>
                <ChevronRight size={18} />
              </Link>
            </div>
          )}
        </div>
        <div className="card grid overflow-hidden md:grid-cols-[minmax(260px,5fr)_7fr]">
          <div className="p-2.5">
            <Portrait key={partner.id} emoji={partner.avatarEmoji} name={partner.name} size="lg" scan dimmed={rel?.status === 'ENDED'} />
          </div>
          <div className="flex min-w-0 flex-col px-5 pb-5 pt-3 md:py-6 md:pl-4 md:pr-7">
            <p className="font-mono text-[14px] font-semibold text-ink-3">Nº {number}</p>
            <h1 className="mt-0.5 break-words font-display text-[32px] font-bold leading-[1.05] text-ink md:text-[42px]">
              {partner.name}
            </h1>
            {partner.nickname && <p className="mt-0.5 text-[15px] text-ink-2">«{partner.nickname}»</p>}
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {rel && (
                <span className="rounded-[6px] px-2 py-0.5 text-[12px] font-semibold text-on-accent" style={{ background: typeColor[rel.type] }}>
                  {t(`relationshipType.${rel.type}`)}
                </span>
              )}
              {rel && rel.status !== 'ACTIVE' && (
                <Tag tone={rel.status === 'ENDED' ? 'danger' : 'neutral'}>{t(`relationshipStatus.${rel.status}`)}</Tag>
              )}
              {partner.linked && (
                <Tag tone="teal">
                  <Link2 size={11} aria-hidden="true" />
                  {t('partner.linked')}
                </Tag>
              )}
              {partner.age !== null && <Tag>{t('ui.partners.age', { count: partner.age })}</Tag>}
            </div>
            {rel?.togetherSince && rel.duration && (
              <p className="mt-4 text-[15px] text-ink-2">
                <span className="font-display text-[20px] font-bold text-ink">{formatDuration(rel.duration)}</span>
                <br />
                {t('partner.since', { date: formatDate(rel.togetherSince) })}
              </p>
            )}
            <div className="mt-5 flex flex-wrap gap-2.5 md:mt-auto md:pt-5">
              <Link to={`/check-in?partner=${partner.id}`} className={buttonClass('primary', 'md')}>
                <SmilePlus size={16} aria-hidden="true" />
                {t('nav.checkin')}
              </Link>
              <Link to={`/partners/${partner.id}/timeline`} className={buttonClass('secondary', 'md')}>
                <Milestone size={16} aria-hidden="true" />
                {t('partner.detail.timeline')}
              </Link>
              <Button variant="secondary" icon={<Share2 size={16} />} onClick={() => setShareOpen(true)}>
                {t('dex.share.action')}
              </Button>
              <Button variant="secondary" icon={<Pencil size={16} />} onClick={() => setEditOpen(true)}>
                {t('common.edit')}
              </Button>
            </div>
          </div>
        </div>
      </section>

      <div className="no-scrollbar -mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
        <SegmentedControl<Tab>
          ariaLabel={t('dex.sections')}
          value={tab}
          onChange={(value) => setParams(value === 'info' ? {} : { tab: value }, { replace: true })}
          options={TABS.map((value) => ({ value, label: t(`dex.tab.${value}`) }))}
        />
      </div>

      {tab === 'info' && (
        <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
          <section className="card p-5 md:p-6">
            <h2 className="font-display text-[19px] font-semibold text-ink">{t('dex.statsTitle')}</h2>
            <p className="mt-0.5 text-[13px] text-ink-3">{t('dex.statsHint')}</p>
            <div className="mt-3">
              <StatRadar stats={stats} />
            </div>
            {stats.every((s) => s.value === null) && (
              <p className="text-center text-[13.5px] text-ink-2">
                <Link to={`/check-in?partner=${partner.id}`} className="font-semibold text-accent hover:underline">
                  {t('dex.statsEmpty')}
                </Link>
              </p>
            )}
          </section>
          <section className="card p-5 md:p-6">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="font-display text-[19px] font-semibold text-ink">{t('dex.entryTitle')}</h2>
              <span className="font-mono text-[14px] font-semibold text-ink-2">{percent}%</span>
            </div>
            <div aria-hidden="true" className="mt-3 h-2.5 overflow-hidden rounded-[4px] bg-surface-3">
              <div className="h-full bg-teal transition-[width] duration-500" style={{ width: `${percent}%` }} />
            </div>
            {missing.length === 0 ? (
              <p className="mt-3 text-[14px] text-ink-2">{t('dex.entryComplete')}</p>
            ) : (
              <ul className="mt-3 flex flex-wrap gap-2">
                {missing.map((field) => (
                  <li key={field}>
                    <button
                      type="button"
                      onClick={() =>
                        field === 'linked'
                          ? setParams({ tab: 'link' }, { replace: true })
                          : field === 'startDate'
                            ? setRelationshipOpen(true)
                            : setEditOpen(true)
                      }
                      className="inline-flex h-10 items-center gap-1.5 rounded-[9px] border border-dashed border-border-strong px-3 text-[13.5px] font-medium text-ink-2 transition-colors hover:border-accent hover:text-accent"
                    >
                      <CircleDashed size={14} aria-hidden="true" />
                      {t(`dex.field.${field}`)}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {partner.notes && (
              <p className="mt-4 whitespace-pre-wrap break-words border-t border-border pt-4 text-[14px] leading-relaxed text-ink-2">{partner.notes}</p>
            )}
          </section>
          <QuestionCard partnerId={partner.id} name={displayName} />
          {/* Relationship dates */}
          <section className="card p-5 md:p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[19px] font-semibold tracking-tight text-ink">
                {t('partner.detail.relationship')}
              </h2>
              <Button variant="ghost" size="sm" icon={<Pencil size={14} />} onClick={() => setRelationshipOpen(true)}>
                {t('common.edit')}
              </Button>
            </div>
            {dateRows.length > 0 ? (
              <ol className="relative mt-4 space-y-3 border-l border-border-strong pl-5">
                {dateRows.map(([key, value]) => (
                  <li key={key} className="relative flex items-baseline justify-between gap-4 text-[14px]">
                    <span aria-hidden="true" className="absolute -left-[25px] top-1.5 h-2 w-2 rounded-full bg-plum ring-4 ring-surface" />
                    <span className="text-ink-2">{t(`partner.dates.${key}`)}</span>
                    <span className="font-medium text-ink">{formatDate(value!)}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-3 text-[13.5px] text-ink-3">{t('ui.partners.noDate')}</p>
            )}
            {rel?.nextAnniversary && (
              <div className="mt-4 flex items-center justify-between gap-3 rounded-[10px] bg-plum-soft px-4 py-3 text-[13.5px]">
                <span className="flex items-center gap-2 font-medium text-plum">
                  <Heart size={15} aria-hidden="true" />
                  {t('dashboard.nextAnniversary')}
                </span>
                <span className="text-ink">
                  {formatDayMonth(rel.nextAnniversary.date)}
                  {' · '}
                  {rel.nextAnniversary.daysUntil === 0
                    ? t('common.today')
                    : t('common.inDays', { count: rel.nextAnniversary.daysUntil })}
                </span>
              </div>
            )}
          </section>

        </div>
      )}

      {tab === 'cycle' && (
        <section className="card p-5 md:p-6">
          <CycleSection partnerId={partner.id} partnerName={displayName} />
          <Link to={`/partners/${partner.id}/calendar`} className={buttonClass('secondary', 'md', 'mt-5')}>
            <CalendarDays size={16} aria-hidden="true" />
            {t('nav.calendar')}
          </Link>
        </section>
      )}
      {tab === 'link' && (
        <section className="card p-5 md:p-6">
          <LinkedAccountSection partner={partner} />
        </section>
      )}
      {tab === 'gifts' && (
        <section className="card p-5 md:p-6">
          <WishlistSection partnerId={partner.id} />
        </section>
      )}
      {tab === 'notes' &&
        (observations && observations.length > 0 ? (
            <section className="card p-5 md:p-6">
              <h2 className="font-display text-[19px] font-semibold tracking-tight text-ink">
                {t('partner.detail.observations')}
              </h2>
              <p className="mt-1 text-[12.5px] text-ink-3">{t('checkin.observationDisclaimer')}</p>
              <ul className="mt-3 space-y-1">
                {observations.slice(0, 20).map((observation) => (
                  <li key={observation.id} className="flex items-center gap-3 rounded-[12px] px-1 py-2 text-[13.5px]">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-plum-soft text-[16px]" aria-hidden="true">
                      {observationEmoji[observation.observationType]}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium text-ink">{t(`observationType.${observation.observationType}`)}</span>
                      {observation.note && <span className="block truncate text-[12.5px] text-ink-3">{observation.note}</span>}
                    </span>
                    <span className="shrink-0 text-[12px] text-ink-3">{formatDate(observation.date)}</span>
                  </li>
                ))}
              </ul>
            </section>
        ) : (
          <section className="card p-6 text-[14px] text-ink-2">
            <p>{t('dex.notesEmpty')}</p>
            <Link to={`/check-in?partner=${partner.id}`} className="mt-2 inline-block font-semibold text-accent hover:underline">
              {t('nav.checkin')}
            </Link>
          </section>
        ))}

      {/* Danger zone */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border border-dashed border-border-strong px-5 py-4">
        <p className="text-[13px] text-ink-3">{t('ui.partners.manage')}</p>
        <div className="flex flex-wrap gap-2">
          {rel?.status === 'ACTIVE' ? (
            <Button variant="secondary" size="sm" onClick={() => setConfirm('end')}>
              {t('partner.detail.endRelationship')}
            </Button>
          ) : rel?.status === 'ENDED' ? (
            <Button variant="secondary" size="sm" onClick={reactivate}>
              {t('partner.detail.reactivate')}
            </Button>
          ) : null}
          <Button variant="danger" size="sm" icon={<Trash2 size={14} />} onClick={() => setConfirm('delete')}>
            {t('partner.detail.deleteRecord')}
          </Button>
        </div>
      </section>

      <ShareCardSheet open={shareOpen} onClose={() => setShareOpen(false)} partner={partner} number={number} />
      <PartnerFormSheet open={editOpen} onClose={() => setEditOpen(false)} partner={partner} />
      <RelationshipSheet
        open={relationshipOpen}
        onClose={() => setRelationshipOpen(false)}
        partner={partner}
      />
      <ConfirmDialog
        open={confirm === 'end'}
        title={t('partner.detail.endConfirmTitle', { name: partner.name })}
        body={t('partner.detail.endConfirmBody')}
        busy={updateRelationship.isPending}
        onConfirm={endRelationship}
        onClose={() => setConfirm(null)}
      />
      <ConfirmDialog
        open={confirm === 'delete'}
        title={t('partner.detail.deleteConfirmTitle', { name: partner.name })}
        body={t('partner.detail.deleteConfirmBody')}
        danger
        busy={deletePartner.isPending}
        onConfirm={() =>
          deletePartner.mutate(partner.id, {
            onSuccess: () => {
              toast(t('common.saved'))
              navigate('/partners')
            },
          })
        }
        onClose={() => setConfirm(null)}
      />
    </div>
  )
}
