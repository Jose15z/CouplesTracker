import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion } from 'motion/react'
import {
  Award,
  BookHeart,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Heart,
  HeartHandshake,
  MessageCircleQuestion,
  ShieldCheck,
  SmilePlus,
} from 'lucide-react'
import { PublicHeader } from '../../app/PublicLayout'
import { usePageMeta } from '../../lib/seo'
import { buttonClass } from '../../components/ui/buttonStyles'
import { play } from '../../lib/feedback'

const features = [
  { key: 'dex', icon: BookHeart, tone: 'bg-accent-soft text-accent' },
  { key: 'question', icon: MessageCircleQuestion, tone: 'bg-lavender-soft text-lavender' },
  { key: 'cycle', icon: CalendarDays, tone: 'bg-rose-soft text-rose' },
  { key: 'seals', icon: Award, tone: 'bg-peach-soft text-peach' },
  { key: 'checkins', icon: SmilePlus, tone: 'bg-teal-soft text-teal' },
  { key: 'relationship', icon: HeartHandshake, tone: 'bg-plum-soft text-plum' },
] as const

/** A working device: its keys page through what the app does. No sample data. */
function DemoDevice() {
  const { t } = useTranslation()
  const [index, setIndex] = useState(0)
  const turn = (delta: number) => {
    play('key')
    setIndex((i) => (i + delta + features.length) % features.length)
  }
  const { key, icon: Icon, tone } = features[index]
  return (
    <div role="group" aria-label={t('landing.device')} className="shell mx-auto w-full max-w-[400px] rounded-[28px] p-4 shadow-overlay md:p-5">
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="flex h-14 w-14 items-center justify-center rounded-full bg-bezel p-[6px]">
          <span className="flex h-full w-full items-center justify-center rounded-full bg-lens">
            <Heart size={20} className="fill-current text-[#24161c]" />
          </span>
        </span>
        <span className="font-display text-[19px] font-bold leading-none">Couples Tracker</span>
      </div>
      <div className="bezel mt-4 rounded-[18px] p-2.5">
        <div className="hero-surface brackets !rounded-[10px] flex h-[290px] flex-col justify-end overflow-hidden p-6" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={key}
              initial={{ opacity: 0, x: 22 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -22 }}
              transition={{ duration: 0.18 }}
              className="flex h-full flex-col"
            >
              <span className={`flex h-20 w-20 items-center justify-center rounded-[14px] ${tone}`}>
                <Icon size={40} strokeWidth={1.8} aria-hidden="true" />
              </span>
              <p className="mt-auto font-display text-[24px] font-bold leading-tight text-ink">{t(`landing.features.${key}.title`)}</p>
              <p className="mt-1.5 text-[14px] leading-relaxed text-ink-2">{t(`landing.features.${key}.body`)}</p>
            </motion.div>
          </AnimatePresence>
          <span key={index} className="scan-line" />
        </div>
      </div>
      <div className="mt-5 flex items-center gap-3">
        <button type="button" onClick={() => turn(-1)} aria-label={t('recap.prev')} className="key flex h-14 flex-1 items-center justify-center rounded-[12px]">
          <ChevronLeft size={24} />
        </button>
        <span aria-hidden="true" className="flex gap-1.5">
          {features.map((f, i) => (
            <span key={f.key} className={`h-2.5 w-2.5 rounded-full ${i === index ? 'bg-lens' : 'bg-black/30'}`} />
          ))}
        </span>
        <button type="button" onClick={() => turn(1)} aria-label={t('recap.next')} className="key flex h-14 flex-1 items-center justify-center rounded-[12px]">
          <ChevronRight size={24} />
        </button>
      </div>
    </div>
  )
}

export function LandingPage() {
  const { t } = useTranslation()
  usePageMeta({ title: t('seo.home.title'), description: t('seo.home.description'), index: true })

  return (
    <div className="min-h-dvh overflow-x-hidden">
      <PublicHeader />

      <main className="mx-auto max-w-6xl px-5 pb-16 md:px-8">
        <section className="grid items-center gap-12 pt-8 md:pt-16 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pt-20">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="inline-flex items-center gap-2 rounded-[8px] border border-border-strong bg-surface px-3 py-1.5 text-[12.5px] font-medium text-ink-2 shadow-card">
              <ShieldCheck size={14} className="text-teal" aria-hidden="true" />
              {t('ui.landing.badge')}
            </p>
            <h1 className="mt-6 font-display text-[40px] font-semibold leading-[1.04] tracking-[-0.01em] text-ink sm:text-[52px] lg:text-[62px]">
              {t('landing.headline')}
            </h1>
            <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-ink-2 md:text-[17px]">{t('landing.intro')}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/register" className={buttonClass('primary', 'lg', 'px-6')}>
                {t('landing.cta')}
              </Link>
              <Link to="/login" className={buttonClass('secondary', 'lg', 'px-6')}>
                {t('landing.login')}
              </Link>
            </div>
          </motion.div>
          <DemoDevice />
        </section>

        <section className="mt-20 grid gap-4 sm:grid-cols-2 lg:mt-28 lg:grid-cols-3">
          {features.map(({ key, icon: Icon, tone }, i) => (
            <motion.div
              key={key}
              className="card p-6"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className={`flex h-11 w-11 items-center justify-center rounded-[14px] ${tone}`}>
                <Icon size={20} strokeWidth={1.9} aria-hidden="true" />
              </div>
              <h2 className="mt-5 font-display text-[20px] font-semibold tracking-tight text-ink">
                {t(`landing.features.${key}.title`)}
              </h2>
              <p className="mt-2 text-[14px] leading-relaxed text-ink-2">{t(`landing.features.${key}.body`)}</p>
            </motion.div>
          ))}
        </section>

        <footer className="mt-16 flex flex-col gap-3 border-t border-border pt-6 text-[13px] leading-relaxed text-ink-3 md:flex-row md:items-center md:justify-between">
          <p className="max-w-2xl">{t('landing.consent')}</p>
          <Link to="/privacy" className="shrink-0 font-medium text-ink-2 hover:text-ink hover:underline">
            {t('privacy.title')}
          </Link>
        </footer>
      </main>
    </div>
  )
}
