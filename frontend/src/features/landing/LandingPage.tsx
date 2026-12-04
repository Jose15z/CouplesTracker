import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'motion/react'
import { CalendarDays, HeartHandshake, MessagesSquare, ShieldCheck, Trophy } from 'lucide-react'
import { PublicHeader } from '../../app/PublicLayout'
import { usePageMeta } from '../../lib/seo'
import { buttonClass } from '../../components/ui/buttonStyles'
import { weekdayInitials } from '../../lib/dates'

const features = [
  { key: 'cycle', icon: CalendarDays, tone: 'bg-rose-soft text-rose' },
  { key: 'relationship', icon: HeartHandshake, tone: 'bg-plum-soft text-plum' },
  { key: 'checkins', icon: MessagesSquare, tone: 'bg-lavender-soft text-lavender' },
  { key: 'ranking', icon: Trophy, tone: 'bg-peach-soft text-peach' },
] as const

/**
 * Illustration of the product built from the design system itself. It shows
 * shapes and colours only — no numbers or results that could read as data.
 */
function ProductIllustration() {
  const { t } = useTranslation()
  // A month strip: phases as colour, no dates.
  const strip = Array.from({ length: 28 }, (_, i) =>
    i < 5 ? 'var(--rose)' : i >= 11 && i < 16 ? (i === 14 ? 'var(--teal)' : 'color-mix(in srgb, var(--teal) 45%, var(--surface))') : 'var(--surface-3)',
  )
  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-[440px]">
      <div className="absolute -inset-10 rounded-full bg-[radial-gradient(circle_at_30%_30%,var(--hero-a),transparent_60%),radial-gradient(circle_at_80%_60%,var(--hero-c),transparent_55%)] blur-2xl" />
      <motion.div
        initial={{ opacity: 0, y: 24, rotate: -2 }}
        animate={{ opacity: 1, y: 0, rotate: -2 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="card relative p-5 shadow-overlay"
      >
        <p className="eyebrow">{t('landing.features.cycle.title')}</p>
        <div className="mt-4 flex items-center gap-4">
          <svg width="84" height="84" viewBox="0 0 84 84" className="-rotate-90">
            <circle cx="42" cy="42" r="36" fill="none" stroke="var(--surface-3)" strokeWidth="8" />
            <motion.circle
              cx="42"
              cy="42"
              r="36"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="8"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 0.62 }}
              transition={{ duration: 1.4, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            />
          </svg>
          <div className="flex-1 space-y-2">
            <div className="h-3 w-3/4 rounded-full bg-surface-3" />
            <div className="h-3 w-1/2 rounded-full bg-surface-2" />
            <div className="h-6 w-24 rounded-full bg-teal-soft" />
          </div>
        </div>
        <div className="mt-5 flex gap-[3px]">
          {strip.map((color, i) => (
            <motion.span
              key={i}
              className="h-6 flex-1 rounded-full"
              style={{ background: color }}
              initial={{ scaleY: 0.2, opacity: 0 }}
              animate={{ scaleY: 1, opacity: 1 }}
              transition={{ delay: 0.6 + i * 0.02 }}
            />
          ))}
        </div>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 24, rotate: 3 }}
        animate={{ opacity: 1, y: 0, rotate: 3 }}
        transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        className="card relative -mt-6 ml-auto w-[78%] p-4 shadow-overlay"
      >
        <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-ink-3">
          {weekdayInitials().map((d, i) => (
            <span key={i}>{d}</span>
          ))}
          {Array.from({ length: 14 }, (_, i) => (
            <span
              key={`d${i}`}
              className={`mx-auto flex h-7 w-7 items-center justify-center rounded-full ${
                i === 9 ? 'bg-accent' : i === 3 || i === 12 ? 'bg-lavender-soft' : 'bg-surface-2'
              }`}
            />
          ))}
        </div>
        <div className="mt-3 flex items-center gap-2">
          {['😌', '🥰', '🙂'].map((e) => (
            <span key={e} className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-2 text-[18px]">
              {e}
            </span>
          ))}
          <div className="h-3 flex-1 rounded-full bg-accent-soft" />
        </div>
      </motion.div>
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
            <p className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-[12.5px] font-medium text-ink-2 shadow-card">
              <ShieldCheck size={14} className="text-teal" aria-hidden="true" />
              {t('ui.landing.badge')}
            </p>
            <h1 className="mt-6 font-display text-[40px] font-medium leading-[1.04] tracking-[-0.025em] text-ink sm:text-[52px] lg:text-[62px]">
              {t('app.tagline')}
            </h1>
            <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-ink-2 md:text-[17px]">{t('landing.intro')}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/register" className={buttonClass('primary', 'lg', 'rounded-full px-6')}>
                {t('landing.cta')}
              </Link>
              <Link to="/login" className={buttonClass('secondary', 'lg', 'rounded-full px-6')}>
                {t('landing.login')}
              </Link>
            </div>
          </motion.div>
          <ProductIllustration />
        </section>

        <section className="mt-20 grid gap-4 sm:grid-cols-2 lg:mt-28 lg:grid-cols-4">
          {features.map(({ key, icon: Icon, tone }, i) => (
            <motion.div
              key={key}
              className="card p-6"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ delay: i * 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className={`flex h-11 w-11 items-center justify-center rounded-[14px] ${tone}`}>
                <Icon size={20} strokeWidth={1.9} aria-hidden="true" />
              </div>
              <h2 className="mt-5 font-display text-[20px] font-medium tracking-tight text-ink">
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
