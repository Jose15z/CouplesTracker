import { Loader2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export function Spinner({ size = 18 }: { size?: number }) {
  return <Loader2 size={size} className="animate-spin text-ink-3" aria-hidden="true" />
}

/** Skeleton of a page: header line and a few cards, announced to screen readers. */
export function PageLoader() {
  const { t } = useTranslation()
  return (
    <div role="status" aria-live="polite" className="space-y-5 py-2">
      <span className="sr-only">{t('common.loading')}</span>
      <div className="skeleton h-4 w-28" />
      <div className="skeleton h-9 w-64 max-w-full" />
      <div className="grid gap-4 md:grid-cols-3">
        <div className="skeleton h-40 rounded-[var(--radius-card)] md:col-span-2" />
        <div className="skeleton h-40 rounded-[var(--radius-card)]" />
      </div>
      <div className="skeleton h-28 rounded-[var(--radius-card)]" />
    </div>
  )
}
