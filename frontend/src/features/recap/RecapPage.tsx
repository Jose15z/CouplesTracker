import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useRecap, useStats } from '../../lib/queries'
import { usePageMeta } from '../../lib/seo'
import { moodEmoji } from '../../lib/emoji'
import { formatDuration } from '../../lib/dates'
import { AnimatedNumber } from '../../components/ui/AnimatedNumber'
import { LogoMark } from '../../components/ui/Logo'
import { PageLoader } from '../../components/ui/Spinner'

interface Slide {
  key: string
  big: ReactNode
  text: string
}

/** The year as a tap-through story. Slides exist only for things that happened. */
export function RecapPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const year = new Date().getFullYear()
  const { data: recap, isLoading, isError } = useRecap(year)
  const { data: stats } = useStats()
  const [index, setIndex] = useState(0)
  usePageMeta({ title: `${t('recap.title', { year })} · Couples Tracker` })

  const slides: Slide[] = recap ? [{ key: 'intro', big: String(year), text: t('recap.intro') }] : []
  if (recap) {
    const count = (key: string, value: number) => {
      if (value > 0) slides.push({ key, big: <AnimatedNumber value={value} />, text: t(`recap.${key}`, { count: value }) })
    }
    count('checkInDays', recap.checkInDays)
    if (recap.topMood) {
      slides.push({
        key: 'mood',
        big: <span aria-hidden="true">{moodEmoji[recap.topMood]}</span>,
        text: t('recap.mood', { mood: t(`mood.${recap.topMood}`), count: recap.topMoodCount }),
      })
    }
    if (recap.longestStreak > 1) count('streak', recap.longestStreak)
    count('plans', recap.plans)
    count('encounters', recap.encounters)
    count('milestones', recap.milestones)
    count('answers', recap.answers)
    if (slides.length > 1 && stats?.longestRelationship) {
      slides.push({
        key: 'together',
        big: formatDuration(stats.longestRelationship),
        text: t('recap.together', { name: stats.longestRelationshipPartnerName ?? '' }),
      })
    }
  }
  const empty = recap !== undefined && slides.length <= 1
  const last = slides.length - 1
  const at = Math.min(index, Math.max(last, 0))

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') navigate('/seals')
      if (e.key === 'ArrowRight') setIndex((i) => Math.min(i + 1, last))
      if (e.key === 'ArrowLeft') setIndex((i) => Math.max(i - 1, 0))
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [last, navigate])

  if (isLoading) return <PageLoader />
  const slide = slides[at]

  return (
    <div className="shell flex h-dvh flex-col items-center p-3 md:p-6">
      <header className="pt-safe flex w-full max-w-[460px] items-center gap-3 pb-3">
        <LogoMark size={34} />
        <h1 className="flex-1 font-display text-[17px] font-bold">{t('recap.title', { year })}</h1>
        <Link to="/seals" aria-label={t('common.close')} className="key flex h-10 w-10 items-center justify-center rounded-[9px]">
          <X size={18} />
        </Link>
      </header>
      <div className="bezel min-h-0 w-full max-w-[460px] flex-1 rounded-[22px] p-2.5">
        <div className="hero-surface brackets !rounded-[13px] flex h-full flex-col overflow-hidden p-6">
          {isError || empty || !slide ? (
            <p className="m-auto max-w-[280px] text-center text-[17px] leading-relaxed text-ink-2">
              {isError ? t('common.error') : t('recap.empty', { year })}
            </p>
          ) : (
            <>
              <div className="flex gap-1.5 px-3 pt-3" aria-hidden="true">
                {slides.map((s, i) => (
                  <span key={s.key} className={`h-1.5 flex-1 rounded-full ${i <= at ? 'bg-accent' : 'bg-surface-3'}`} />
                ))}
              </div>
              <div className="flex min-h-0 flex-1 items-center justify-center" aria-live="polite">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={slide.key}
                    initial={{ opacity: 0, y: 26 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -18 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="px-3 text-center"
                  >
                    <p className={`font-display font-bold leading-none text-accent ${slide.key === 'together' ? 'text-[44px]' : 'text-[104px]'}`}>
                      {slide.big}
                    </p>
                    <p className="mt-6 text-[20px] font-medium leading-snug text-ink">{slide.text}</p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </>
          )}
        </div>
      </div>
      {!empty && slide && (
        <div className="flex w-full max-w-[460px] gap-3 pb-[max(4px,env(safe-area-inset-bottom))] pt-4">
          <button type="button" disabled={at === 0} onClick={() => setIndex(at - 1)} aria-label={t('recap.prev')} className="key flex h-14 flex-1 items-center justify-center rounded-[12px] disabled:opacity-45">
            <ChevronLeft size={24} />
          </button>
          <button type="button" disabled={at === last} onClick={() => setIndex(at + 1)} aria-label={t('recap.next')} className="key flex h-14 flex-[2] items-center justify-center rounded-[12px] disabled:opacity-45">
            <ChevronRight size={24} />
          </button>
        </div>
      )}
    </div>
  )
}
