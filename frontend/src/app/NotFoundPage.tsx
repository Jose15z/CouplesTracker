import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageMeta } from '../lib/seo'
import { LogoMark } from '../components/ui/Logo'
import { buttonClass } from '../components/ui/buttonStyles'

export function NotFoundPage() {
  const { t } = useTranslation()
  usePageMeta({ title: t('seo.notFound.title') })
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <LogoMark size={56} />
      <p className="mt-6 font-display text-[64px] font-semibold leading-none text-ink">404</p>
      <p className="mt-3 text-[15px] text-ink-2">{t('common.notFound')}</p>
      <Link to="/dashboard" className={buttonClass('primary', 'md', 'mt-8')}>
        {t('common.goHome')}
      </Link>
    </main>
  )
}
