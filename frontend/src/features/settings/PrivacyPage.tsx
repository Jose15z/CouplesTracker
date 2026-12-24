import { useTranslation } from 'react-i18next'
import { PageHeader } from '../../components/ui/PageHeader'
import { useAuth } from '../../lib/auth'
import { usePageMeta } from '../../lib/seo'

const SECTIONS = [
  'consent',
  'checkins',
  'question',
  'observations',
  'estimates',
  'leaderboard',
  'authorization',
] as const

export function PrivacyPage() {
  const { t } = useTranslation()
  const { user } = useAuth()
  usePageMeta({
    title: t('seo.privacy.title'),
    description: t('seo.privacy.description'),
    index: true,
  })

  return (
    <div className="mx-auto max-w-2xl space-y-6 md:space-y-8">
      <PageHeader
        back={{ to: user ? '/settings' : '/', label: user ? t('nav.profile') : t('privacy.backHome') }}
        title={t('privacy.title')}
        description={t('privacy.intro')}
      />

      <div className="space-y-3">
        {SECTIONS.map((section, index) => (
          <section key={section} className="card flex gap-4 p-5 md:p-6">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] bg-teal-soft font-display text-[15px] font-semibold text-teal">
              {index + 1}
            </span>
            <div>
              <h2 className="font-display text-[18px] font-semibold tracking-tight text-ink">
                {t(`privacy.sections.${section}.title`)}
              </h2>
              <p className="mt-1.5 text-[14px] leading-relaxed text-ink-2">{t(`privacy.sections.${section}.body`)}</p>
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
