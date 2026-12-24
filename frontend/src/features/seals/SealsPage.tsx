import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'motion/react'
import { Check, Flame, Sparkles } from 'lucide-react'
import { useProgress } from '../../lib/queries'
import { SEALS, sealProgress, sealUnlocked } from '../../lib/dex'
import type { Seal, SealGroup } from '../../lib/dex'
import type { Progress } from '../../lib/types'
import { InsightsNav } from '../../app/InsightsNav'
import { PageHeader } from '../../components/ui/PageHeader'
import { PageLoader } from '../../components/ui/Spinner'
import { Sheet } from '../../components/ui/Sheet'
import { buttonClass } from '../../components/ui/buttonStyles'
import { parseISODate, toISODate } from '../../lib/dates'
import { Stamp } from './Stamp'

const GROUPS: SealGroup[] = ['checkins', 'streak', 'together', 'question', 'moments']
/** Where to go to move a locked seal forward. */
const GROUP_LINK: Record<Seal['metric'], string> = {
  checkInDays: '/check-in',
  currentStreak: '/check-in',
  longestStreak: '/check-in',
  longestTogetherDays: '/partners',
  linkedPartners: '/partners',
  answers: '/question',
  plans: '/calendar?new=plan',
  milestones: '/partners',
  encounters: '/calendar?new=encounter',
}

function StreakCard({ progress }: { progress: Progress }) {
  const { t, i18n } = useTranslation()
  const locale = i18n.language?.startsWith('en') ? 'en-US' : 'es-ES'
  const today = new Date()
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today)
    d.setDate(today.getDate() - 6 + i)
    return toISODate(d)
  })
  return (
    <section className="hero-surface grid gap-6 p-5 md:grid-cols-[auto_1fr] md:items-center md:p-7">
      <div className="flex items-center gap-4">
        <Flame size={52} className={progress.currentStreak > 0 ? 'fill-current text-peach' : 'text-ink-3'} aria-hidden="true" />
        <div>
          <p className="font-display text-[44px] font-bold leading-none tabular-nums">{progress.currentStreak}</p>
          <p className="mt-1 text-[14px] text-ink-2">{t('seal.streakDays', { count: progress.currentStreak })}</p>
        </div>
      </div>
      <div className="md:justify-self-end">
        <ol className="flex justify-between gap-1.5 md:gap-2.5">
          {week.map((iso) => {
            const done = progress.recentDays.includes(iso)
            return (
              <li key={iso} className="flex flex-col items-center gap-1.5 text-[12px] text-ink-3">
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-[9px] border ${
                    done ? 'border-transparent bg-peach text-on-accent' : 'border-dashed border-border-strong bg-surface'
                  }`}
                >
                  {done && <Check size={17} strokeWidth={3} aria-hidden="true" />}
                </span>
                <span aria-hidden="true">{parseISODate(iso).toLocaleDateString(locale, { weekday: 'narrow' })}</span>
                <span className="sr-only">
                  {parseISODate(iso).toLocaleDateString(locale, { weekday: 'long' })}: {done ? t('seal.dayDone') : t('seal.dayEmpty')}
                </span>
              </li>
            )
          })}
        </ol>
        <p className="mt-3 text-[13px] text-ink-2">
          {t('seal.record', { count: progress.longestStreak })}
          {!progress.checkedInToday && (
            <>
              {' · '}
              <Link to="/check-in" className="font-semibold text-accent hover:underline">
                {t('dashboard.checkInNow')}
              </Link>
            </>
          )}
        </p>
      </div>
    </section>
  )
}

export function SealsPage() {
  const { t } = useTranslation()
  const { data: progress, isLoading } = useProgress()
  const [open, setOpen] = useState<Seal | null>(null)
  if (isLoading) return <PageLoader />
  if (!progress) return <p className="card p-6 text-[14px] text-ink-2">{t('common.error')}</p>
  const total = SEALS.filter((s) => sealUnlocked(s, progress)).length

  return (
    <div className="space-y-6 md:space-y-8">
      <InsightsNav />
      <PageHeader
        title={t('seal.title')}
        description={t('seal.description', { done: total, total: SEALS.length })}
        actions={
          <Link to="/recap" className={buttonClass('secondary', 'md')}>
            <Sparkles size={16} aria-hidden="true" />
            {t('recap.open')}
          </Link>
        }
      />
      <StreakCard progress={progress} />
      {GROUPS.map((group) => (
        <section key={group}>
          <h2 className="font-display text-[19px] font-semibold text-ink">{t(`seal.group.${group}`)}</h2>
          <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {SEALS.filter((s) => s.group === group).map((s) => {
              const value = sealProgress(s, progress)
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => setOpen(s)}
                    className="card flex h-full w-full flex-col items-center px-3 pb-4 pt-5 text-center transition-transform hover:-translate-y-0.5 active:translate-y-0"
                  >
                    <Stamp seal={s} progress={value} />
                    <span className={`mt-3 text-[14px] font-semibold leading-tight ${value >= 1 ? 'text-ink' : 'text-ink-2'}`}>
                      {t(`seal.names.${s.id}`)}
                    </span>
                    <span className="mt-1 font-mono text-[12px] text-ink-3">
                      {Math.min(progress[s.metric], s.target)}/{s.target}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
      <Sheet open={open !== null} onClose={() => setOpen(null)} title={open ? t(`seal.names.${open.id}`) : ''}>
        {open && (
          <div className="flex flex-col items-center text-center">
            <motion.div initial={{ rotate: -10, scale: 0.8 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 16 }}>
              <Stamp seal={open} progress={sealProgress(open, progress)} size={132} />
            </motion.div>
            <p className="mt-4 text-[15px] text-ink">{t(`seal.how.${open.metric}`, { count: open.target })}</p>
            <p className="mt-1 font-mono text-[13px] text-ink-3">
              {Math.min(progress[open.metric], open.target)}/{open.target}
            </p>
            {!sealUnlocked(open, progress) && (
              <Link to={GROUP_LINK[open.metric]} className={buttonClass('primary', 'md', 'mt-5')}>
                {t('seal.go')}
              </Link>
            )}
          </div>
        )}
      </Sheet>
    </div>
  )
}
