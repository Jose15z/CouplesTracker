import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { SmilePlus } from 'lucide-react'
import {
  useCheckIns,
  useCreateCheckIn,
  useCreateObservation,
  useLinks,
  usePartners,
} from '../../lib/queries'
import { PageLoader } from '../../components/ui/Spinner'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { Button } from '../../components/ui/Button'
import { Field } from '../../components/ui/Field'
import { Textarea } from '../../components/ui/Input'
import { motion } from 'motion/react'
import { Tag } from '../../components/ui/Tag'
import { useToast } from '../../components/ui/Toast'
import { moodEmoji, observationEmoji } from '../../lib/emoji'
import { errorMessage } from '../../lib/errors'
import { formatDate, todayISO } from '../../lib/dates'
import type { Mood, ObservationType } from '../../lib/types'

const MOODS: Mood[] = [
  'VERY_HAPPY',
  'HAPPY',
  'CALM',
  'NEUTRAL',
  'TIRED',
  'STRESSED',
  'SAD',
  'ANGRY',
  'ANXIOUS',
  'OVERWHELMED',
  'AFFECTIONATE',
]

const OBSERVATIONS: ObservationType[] = [
  'VERY_HAPPY',
  'HAPPY',
  'NEUTRAL',
  'TIRED',
  'STRESSED',
  'SAD',
  'UPSET',
  'DISTANT',
  'AFFECTIONATE',
  'NEEDS_SPACE',
  'NOT_SURE',
]

function LevelPicker({
  label,
  value,
  onChange,
  tone,
}: {
  label: string
  value: number
  onChange: (value: number) => void
  tone: string
}) {
  const { t } = useTranslation()
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="text-[13.5px] font-medium text-ink">{label}</span>
        <span className="text-[12.5px] text-ink-3">{t(`checkin.levels.${value}`)}</span>
      </div>
      <div className="mt-2 flex gap-1.5" role="radiogroup" aria-label={label}>
        {[1, 2, 3, 4, 5].map((level) => (
          <button
            type="button"
            key={level}
            role="radio"
            aria-checked={value === level}
            aria-label={`${level} · ${t(`checkin.levels.${level}`)}`}
            onClick={() => onChange(level)}
            className={`relative h-11 flex-1 overflow-hidden rounded-[12px] text-[13.5px] font-semibold tabular-nums transition-[background-color,color,transform] duration-200 active:scale-95 ${
              level <= value ? `${tone}` : 'bg-surface-2 text-ink-3 hover:bg-surface-3'
            }`}
          >
            {level}
          </button>
        ))}
      </div>
    </div>
  )
}

export function CheckInPage() {
  const { t } = useTranslation()
  const toast = useToast()
  const [searchParams] = useSearchParams()
  const { data: partners, isLoading } = usePartners()
  const createCheckIn = useCreateCheckIn()
  const createObservation = useCreateObservation()

  const activePartners = useMemo(
    () => (partners ?? []).filter((p) => p.relationship?.status !== 'ENDED'),
    [partners],
  )
  const { data: links } = useLinks()
  // My own partners plus relationships where someone linked me: I can check
  // in about both, but observations only make sense about my own records.
  const options = useMemo(
    () => [
      ...activePartners.map((p) => ({ id: p.id, label: p.nickname ?? p.name })),
      ...(links ?? []).map((l) => ({
        id: l.partnerId,
        label: `${l.ownerDisplayName} · ${l.partnerName}`,
      })),
    ],
    [activePartners, links],
  )

  const [partnerId, setPartnerId] = useState('')
  useEffect(() => {
    const fromUrl = searchParams.get('partner')
    if (fromUrl && options.some((o) => o.id === fromUrl)) {
      setPartnerId(fromUrl)
    } else if (!partnerId && options.length > 0) {
      setPartnerId(options[0].id)
    }
  }, [searchParams, options, partnerId])

  const partner = activePartners.find((p) => p.id === partnerId)
  const partnerName = options.find((o) => o.id === partnerId)?.label ?? ''
  const { data: checkIns } = useCheckIns(partnerId || undefined)

  const [mood, setMood] = useState<Mood | null>(null)
  const [energy, setEnergy] = useState(3)
  const [stress, setStress] = useState(3)
  const [note, setNote] = useState('')
  const [observation, setObservation] = useState<ObservationType | null>(null)
  const [observationNote, setObservationNote] = useState('')

  if (isLoading) return <PageLoader />

  if (options.length === 0) {
    return (
      <div className="card">
        <EmptyState
          icon={<SmilePlus size={26} strokeWidth={1.6} />}
          title={t('checkin.title')}
          body={t('checkin.noPartners')}
        />
      </div>
    )
  }

  const alreadyCheckedInToday = checkIns?.some((c) => c.mine && c.date === todayISO())

  const submitCheckIn = () => {
    if (!mood || !partnerId) return
    createCheckIn.mutate(
      {
        partnerId,
        mood,
        energyLevel: energy,
        stressLevel: stress,
        note: note.trim() || undefined,
      },
      {
        onSuccess: () => {
          toast(t('checkin.saved'))
          setNote('')
        },
        onError: (err) => toast(errorMessage(err), 'error'),
      },
    )
  }

  const submitObservation = () => {
    if (!observation || !partnerId) return
    createObservation.mutate(
      { partnerId, observationType: observation, note: observationNote.trim() || undefined },
      {
        onSuccess: () => {
          toast(t('checkin.observationSaved'))
          setObservation(null)
          setObservationNote('')
        },
        onError: (err) => toast(errorMessage(err), 'error'),
      },
    )
  }

  return (
    <div className="space-y-6 md:space-y-8">
      <PageHeader title={t('checkin.title')} description={t('checkin.howAreYou')} />

      {options.length > 1 && (
        <div role="tablist" aria-label={t('checkin.withWhom')} className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
          {options.map((o) => (
            <button
              type="button"
              key={o.id}
              role="tab"
              aria-selected={partnerId === o.id}
              onClick={() => setPartnerId(o.id)}
              className={`h-10 shrink-0 rounded-[9px] border px-4 text-[13.5px] font-medium transition-colors ${
                partnerId === o.id
                  ? 'border-transparent bg-ink text-bg'
                  : 'border-border text-ink-2 hover:bg-surface-2'
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-start">
        {/* My check-in */}
        <section className="card p-5 md:p-6">
          <h2 className="font-display text-[21px] font-semibold tracking-tight text-ink">{t('checkin.howAreYou')}</h2>
          {alreadyCheckedInToday && (
            <p className="mt-1 text-[13px] text-ink-3">{t('checkin.alreadyToday')}</p>
          )}
          <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
            {MOODS.map((m) => (
              <motion.button
                type="button"
                key={m}
                whileTap={{ scale: 0.94 }}
                onClick={() => setMood(m)}
                aria-pressed={mood === m}
                className={`flex min-h-[78px] flex-col items-center justify-center gap-1 rounded-[10px] border px-1 py-2.5 transition-colors ${
                  mood === m
                    ? 'border-accent bg-accent-soft shadow-[0_0_0_3px_var(--ring)]'
                    : 'border-border bg-surface hover:bg-surface-2'
                }`}
              >
                <motion.span
                  className="text-[26px] leading-none"
                  aria-hidden="true"
                  animate={mood === m ? { scale: [1, 1.25, 1] } : { scale: 1 }}
                  transition={{ duration: 0.35 }}
                >
                  {moodEmoji[m]}
                </motion.span>
                <span className="text-center text-[12px] font-medium leading-tight text-ink-2">{t(`mood.${m}`)}</span>
              </motion.button>
            ))}
          </div>

          <div className="mt-6 space-y-5">
            <LevelPicker label={t('checkin.energy')} value={energy} onChange={setEnergy} tone="bg-peach-soft text-peach" />
            <LevelPicker label={t('checkin.stress')} value={stress} onChange={setStress} tone="bg-lavender-soft text-lavender" />
          </div>

          <div className="mt-6">
            <Field label={`${t('checkin.note')} (${t('common.optional')})`} htmlFor="checkin-note">
              <Textarea
                id="checkin-note"
                placeholder={t('checkin.notePlaceholder')}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={2}
              />
            </Field>
          </div>

          <Button
            size="lg"
            className="mt-6 w-full"
            onClick={submitCheckIn}
            disabled={!mood || createCheckIn.isPending}
          >
            {createCheckIn.isPending ? t('common.saving') : t('checkin.submit')}
          </Button>
        </section>

        <div className="space-y-5">
          {/* How do I perceive my partner */}
          {partner && (
            <section className="card p-5 md:p-6">
              <h2 className="font-display text-[19px] font-semibold tracking-tight text-ink">
                {t('checkin.howDoYouSeeHer', { name: partnerName })}
              </h2>
              <p className="mt-1 text-[12.5px] leading-relaxed text-ink-3">{t('checkin.observationDisclaimer')}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {OBSERVATIONS.map((type) => (
                  <button
                    type="button"
                    key={type}
                    onClick={() => setObservation(observation === type ? null : type)}
                    aria-pressed={observation === type}
                    className={`flex h-10 items-center gap-1.5 rounded-[9px] border pl-2.5 pr-3.5 text-[13px] font-medium transition-colors ${
                      observation === type
                        ? 'border-plum bg-plum-soft text-plum'
                        : 'border-border text-ink-2 hover:bg-surface-2'
                    }`}
                  >
                    <span className="text-[17px] leading-none" aria-hidden="true">{observationEmoji[type]}</span>
                    {t(`observationType.${type}`)}
                  </button>
                ))}
              </div>
              {observation && (
                <div className="mt-4">
                  <Field label={`${t('checkin.observationNote')} (${t('common.optional')})`} htmlFor="observation-note">
                    <Textarea
                      id="observation-note"
                      value={observationNote}
                      onChange={(e) => setObservationNote(e.target.value)}
                      rows={2}
                    />
                  </Field>
                </div>
              )}
              <div className="mt-4 flex justify-end">
                <Button variant="secondary" onClick={submitObservation} disabled={!observation || createObservation.isPending}>
                  {createObservation.isPending ? t('common.saving') : t('common.save')}
                </Button>
              </div>
            </section>
          )}

          {/* Recent check-ins */}
          {checkIns && checkIns.length > 0 && (
            <section className="card p-5 md:p-6">
              <h2 className="font-display text-[19px] font-semibold tracking-tight text-ink">{t('checkin.yourRecent')}</h2>
              <ul className="mt-3 space-y-1">
                {checkIns.slice(0, 10).map((checkIn) => (
                  <li key={checkIn.id} className="flex items-center gap-3 py-2 text-[13.5px]">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] bg-surface-2 text-[18px]" aria-hidden="true">
                      {moodEmoji[checkIn.mood]}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-1.5">
                        <span className="font-medium text-ink">{t(`mood.${checkIn.mood}`)}</span>
                        {!checkIn.mine && <Tag tone="teal">{partnerName} · {t('checkin.sharedBadge')}</Tag>}
                      </span>
                      {checkIn.note && <span className="block truncate text-[12.5px] text-ink-3">{checkIn.note}</span>}
                    </span>
                    <span className="shrink-0 text-[12px] text-ink-3">
                      {checkIn.date === todayISO() ? t('common.today') : formatDate(checkIn.date)}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
