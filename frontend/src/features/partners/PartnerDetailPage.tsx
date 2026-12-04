import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { CalendarDays, Heart, Link2, Milestone, Pencil, SmilePlus, Trash2 } from 'lucide-react'
import { BackLink } from '../../components/ui/PageHeader'

const pill =
  'inline-flex h-10 items-center gap-1.5 rounded-full bg-surface/80 px-4 text-[13.5px] font-medium text-ink shadow-card backdrop-blur transition-colors hover:bg-surface'
import { usePartner, useDeletePartner, useUpdateRelationship, useObservations } from '../../lib/queries'
import { PageLoader } from '../../components/ui/Spinner'
import { Avatar } from '../../components/ui/Avatar'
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

export function PartnerDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const toast = useToast()
  const { data: partner, isLoading } = usePartner(id)
  const { data: observations } = useObservations(id)
  const deletePartner = useDeletePartner()
  const updateRelationship = useUpdateRelationship(id ?? '')

  const [editOpen, setEditOpen] = useState(false)
  const [relationshipOpen, setRelationshipOpen] = useState(false)
  const [confirm, setConfirm] = useState<'delete' | 'end' | null>(null)

  if (isLoading) return <PageLoader />
  if (!partner) return null
  const rel = partner.relationship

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
      {/* Hero */}
      <section>
      <BackLink to="/partners" label={t('partner.listTitle')} />
      <div className="hero-surface relative overflow-hidden p-6 md:p-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-center">
          <Avatar emoji={partner.avatarEmoji} name={partner.name} size="xl" ring />
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-[32px] font-medium leading-[1.05] tracking-[-0.02em] md:text-[40px]">
              {partner.name}
              {partner.nickname && (
                <span className="ml-2 align-middle text-[16px] font-normal text-hero-ink/60">«{partner.nickname}»</span>
              )}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              {rel && <Tag tone="accent">{t(`relationshipType.${rel.type}`)}</Tag>}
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
              <p className="mt-3 text-[14px] text-hero-ink/75">
                <span className="font-semibold text-hero-ink">{formatDuration(rel.duration)}</span>
                {' · '}
                {t('partner.since', { date: formatDate(rel.togetherSince) })}
              </p>
            )}
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          <Link to={`/partners/${partner.id}/calendar`} className={pill}>
            <CalendarDays size={15} aria-hidden="true" />
            {t('nav.calendar')}
          </Link>
          <Link to={`/partners/${partner.id}/timeline`} className={pill}>
            <Milestone size={15} aria-hidden="true" />
            {t('partner.detail.timeline')}
          </Link>
          <Link to={`/check-in?partner=${partner.id}`} className={pill}>
            <SmilePlus size={15} aria-hidden="true" />
            {t('nav.checkin')}
          </Link>
          <button type="button" onClick={() => setEditOpen(true)} className={pill}>
            <Pencil size={15} aria-hidden="true" />
            {t('common.edit')}
          </button>
        </div>
      </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
        <div className="space-y-5">
          {/* Relationship dates */}
          <section className="card p-5 md:p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[19px] font-medium tracking-tight text-ink">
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
              <div className="mt-4 flex items-center justify-between gap-3 rounded-[16px] bg-plum-soft px-4 py-3 text-[13.5px]">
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
            {partner.notes && (
              <p className="mt-4 border-t border-border pt-4 text-[14px] leading-relaxed text-ink-2">{partner.notes}</p>
            )}
          </section>

          <section className="card p-5 md:p-6">
            <CycleSection partnerId={partner.id} partnerName={partner.nickname ?? partner.name} />
          </section>
        </div>

        <div className="space-y-5">
          <section className="card p-5 md:p-6">
            <LinkedAccountSection partner={partner} />
          </section>
          <section className="card p-5 md:p-6">
            <WishlistSection partnerId={partner.id} />
          </section>
          {observations && observations.length > 0 && (
            <section className="card p-5 md:p-6">
              <h2 className="font-display text-[19px] font-medium tracking-tight text-ink">
                {t('partner.detail.observations')}
              </h2>
              <p className="mt-1 text-[12.5px] text-ink-3">{t('checkin.observationDisclaimer')}</p>
              <ul className="mt-3 space-y-1">
                {observations.slice(0, 7).map((observation) => (
                  <li key={observation.id} className="flex items-center gap-3 rounded-[12px] px-1 py-2 text-[13.5px]">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-plum-soft text-[16px]" aria-hidden="true">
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
          )}
        </div>
      </div>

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
