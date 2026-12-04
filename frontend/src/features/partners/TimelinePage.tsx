import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { motion } from 'motion/react'
import { PageHeader } from '../../components/ui/PageHeader'
import { useTranslation } from 'react-i18next'
import { Gem, Heart, HeartHandshake, Home, Milestone, Plane, Plus, Sparkles, Star, Trash2, Wine } from 'lucide-react'
import { useCreateMilestone, useDeleteMilestone, useMilestones, usePartner } from '../../lib/queries'
import { PageLoader } from '../../components/ui/Spinner'
import { EmptyState } from '../../components/ui/EmptyState'
import { Button } from '../../components/ui/Button'
import { Sheet } from '../../components/ui/Sheet'
import { Field } from '../../components/ui/Field'
import { Input, Select, Textarea } from '../../components/ui/Input'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { useToast } from '../../components/ui/Toast'
import { errorMessage } from '../../lib/errors'
import { formatDate, formatDuration } from '../../lib/dates'
import type { MilestoneType } from '../../lib/types'

const MILESTONE_ICON: Record<MilestoneType, typeof Heart> = {
  FIRST_DATE: Wine,
  STARTED_DATING: Sparkles,
  RELATIONSHIP_STARTED: Heart,
  ENGAGEMENT: Gem,
  MARRIAGE: HeartHandshake,
  MOVED_IN_TOGETHER: Home,
  TRIP: Plane,
  CUSTOM: Star,
}

const MILESTONE_TYPES: MilestoneType[] = [
  'FIRST_DATE',
  'STARTED_DATING',
  'RELATIONSHIP_STARTED',
  'ENGAGEMENT',
  'MARRIAGE',
  'MOVED_IN_TOGETHER',
  'TRIP',
  'CUSTOM',
]

export function TimelinePage() {
  const { id } = useParams<{ id: string }>()
  const { t } = useTranslation()
  const toast = useToast()
  const { data: partner, isLoading } = usePartner(id)
  const { data: milestones } = useMilestones(id)
  const createMilestone = useCreateMilestone(id ?? '')
  const deleteMilestone = useDeleteMilestone(id ?? '')

  const [formOpen, setFormOpen] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [form, setForm] = useState({
    type: 'CUSTOM' as MilestoneType,
    title: '',
    description: '',
    date: '',
  })
  const [error, setError] = useState<string | null>(null)
  const [searchParams, setSearchParams] = useSearchParams()

  // Deep link from quick actions: /partners/:id/timeline?new=1
  useEffect(() => {
    if (searchParams.get('new') !== '1') return
    setForm({ type: 'CUSTOM', title: '', description: '', date: '' })
    setFormOpen(true)
    setSearchParams({}, { replace: true })
  }, [searchParams, setSearchParams])

  if (isLoading) return <PageLoader />
  if (!partner) return null

  const openForm = () => {
    setForm({ type: 'CUSTOM', title: '', description: '', date: '' })
    setError(null)
    setFormOpen(true)
  }

  const pickType = (type: MilestoneType) => {
    setForm((prev) => ({
      ...prev,
      type,
      // Prefill the title with the type name; CUSTOM keeps whatever was typed.
      title: type === 'CUSTOM' ? prev.title : t(`milestoneType.${type}`),
    }))
  }

  const submit = () => {
    setError(null)
    createMilestone.mutate(
      {
        type: form.type,
        title: form.title.trim(),
        description: form.description.trim() || undefined,
        date: form.date,
      },
      {
        onSuccess: () => {
          toast(t('common.saved'))
          setFormOpen(false)
        },
        onError: (err) => setError(errorMessage(err)),
      },
    )
  }

  // Newest first, grouped by year.
  const byYear = new Map<number, typeof milestones>()
  ;[...(milestones ?? [])]
    .sort((x, y) => y.date.localeCompare(x.date))
    .forEach((m) => {
      const year = Number(m.date.slice(0, 4))
      byYear.set(year, [...(byYear.get(year) ?? []), m])
    })

  return (
    <div className="space-y-6 md:space-y-8">
      <PageHeader
        back={{ to: `/partners/${partner.id}`, label: partner.name }}
        eyebrow={partner.nickname ?? partner.name}
        title={t('milestone.title')}
        description={
          partner.relationship?.duration
            ? t('duration.together', { duration: formatDuration(partner.relationship.duration) })
            : undefined
        }
        actions={
          <Button icon={<Plus size={16} />} onClick={openForm}>
            {t('milestone.add')}
          </Button>
        }
      />

      {!milestones || milestones.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<Milestone size={26} strokeWidth={1.6} />}
            title={t('milestone.empty.title')}
            body={t('milestone.empty.body')}
            action={
              <Button icon={<Plus size={16} />} onClick={openForm}>
                {t('milestone.add')}
              </Button>
            }
          />
        </div>
      ) : (
        <div className="max-w-3xl space-y-8">
          {[...byYear.entries()].map(([year, items]) => (
            <section key={year} aria-label={String(year)}>
              <p className="mb-4 font-display text-[28px] font-medium leading-none text-ink-3">{year}</p>
              <ol className="relative space-y-4 border-l-2 border-dashed border-border-strong pl-7 md:pl-9">
                {items!.map((milestone, i) => {
                  const Icon = MILESTONE_ICON[milestone.type]
                  return (
                    <motion.li
                      key={milestone.id}
                      className="relative"
                      initial={{ opacity: 0, x: -8 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, margin: '-40px' }}
                      transition={{ delay: i * 0.04, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <span
                        aria-hidden="true"
                        className="absolute -left-[46px] top-3 flex h-9 w-9 items-center justify-center rounded-full bg-plum-soft text-plum ring-4 ring-bg md:-left-[54px]"
                      >
                        <Icon size={16} />
                      </span>
                      <div className="card flex items-start gap-3 p-4 md:p-5">
                        <div className="min-w-0 flex-1">
                          <p className="text-[12.5px] font-medium text-ink-3">
                            {formatDate(milestone.date)} · {t(`milestoneType.${milestone.type}`)}
                          </p>
                          <h3 className="mt-1 font-display text-[19px] font-medium leading-snug text-ink">
                            {milestone.title}
                          </h3>
                          {milestone.description && (
                            <p className="mt-1.5 text-[14px] leading-relaxed text-ink-2">{milestone.description}</p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => setDeleteId(milestone.id)}
                          aria-label={`${t('common.delete')}: ${milestone.title}`}
                          className="-mr-1 -mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink-3 transition-colors hover:bg-danger-soft hover:text-danger"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </motion.li>
                  )
                })}
              </ol>
            </section>
          ))}
        </div>
      )}

      <Sheet open={formOpen} onClose={() => setFormOpen(false)} title={t('milestone.formTitle')}>
        <div className="space-y-4">
          <Field label={t('milestone.type')} htmlFor="milestone-type">
            <Select
              id="milestone-type"
              value={form.type}
              onChange={(e) => pickType(e.target.value as MilestoneType)}
            >
              {MILESTONE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {t(`milestoneType.${type}`)}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t('milestone.milestoneTitle')} htmlFor="milestone-title">
            <Input
              id="milestone-title"
              value={form.title}
              onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
              maxLength={120}
            />
          </Field>
          <Field label={t('milestone.date')} htmlFor="milestone-date">
            <Input
              id="milestone-date"
              type="date"
              value={form.date}
              onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))}
            />
          </Field>
          <Field
            label={`${t('milestone.description')} (${t('common.optional')})`}
            htmlFor="milestone-description"
            error={error ?? undefined}
          >
            <Textarea
              id="milestone-description"
              value={form.description}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              rows={2}
            />
          </Field>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setFormOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button
              onClick={submit}
              disabled={createMilestone.isPending || !form.title.trim() || !form.date}
            >
              {createMilestone.isPending ? t('common.saving') : t('common.save')}
            </Button>
          </div>
        </div>
      </Sheet>

      <ConfirmDialog
        open={deleteId !== null}
        title={t('milestone.deleteConfirm')}
        body={t('common.irreversible')}
        danger
        busy={deleteMilestone.isPending}
        onConfirm={() => {
          if (deleteId) {
            deleteMilestone.mutate(deleteId, { onSuccess: () => setDeleteId(null) })
          }
        }}
        onClose={() => setDeleteId(null)}
      />
    </div>
  )
}
