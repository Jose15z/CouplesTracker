import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { CalendarHeart, HeartHandshake, ShieldCheck } from 'lucide-react'
import { LanguageToggle } from '../settings/LanguageToggle'
import { Logo } from '../../components/ui/Logo'

/** Split screen from tablet up: brand panel left, form right. */
export function AuthLayout({ title, children }: { title: string; children: ReactNode }) {
  const { t } = useTranslation()
  const points = [
    { icon: CalendarHeart, key: 'cycle' },
    { icon: HeartHandshake, key: 'relationship' },
    { icon: ShieldCheck, key: 'checkins' },
  ] as const

  return (
    <div className="flex min-h-dvh">
      <aside className="hero-surface !rounded-none !border-0 relative hidden w-[44%] max-w-[620px] flex-col justify-between p-10 lg:flex xl:p-14">
        <Link to="/" aria-label="Couples Tracker">
          <Logo />
        </Link>
        <div>
          <p className="font-display text-[44px] font-medium leading-[1.05] tracking-[-0.02em] xl:text-[52px]">
            {t('app.tagline')}
          </p>
          <ul className="mt-10 space-y-4">
            {points.map(({ icon: Icon, key }) => (
              <li key={key} className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface/80 text-accent shadow-card">
                  <Icon size={17} aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-[14.5px] font-semibold">{t(`landing.features.${key}.title`)}</span>
                  <span className="block text-[13.5px] leading-relaxed text-hero-ink/70">
                    {t(`landing.features.${key}.body`)}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-[12.5px] text-hero-ink/60">{t('landing.consent')}</p>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="pt-safe flex items-center justify-between px-5 py-4 md:px-8">
          <Link to="/" aria-label="Couples Tracker" className="lg:invisible">
            <Logo />
          </Link>
          <LanguageToggle />
        </header>
        <main className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center px-5 pb-16 pt-6">
          <h1 className="font-display text-[32px] font-medium leading-tight tracking-[-0.015em] text-ink">{title}</h1>
          <div className="mt-7">{children}</div>
        </main>
      </div>
    </div>
  )
}
