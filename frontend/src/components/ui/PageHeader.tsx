import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'

interface PageHeaderProps {
  title: string
  description?: string
  /** Small uppercase label above the title (section name, partner name…). */
  eyebrow?: string
  /** Right-aligned primary/secondary actions. */
  actions?: ReactNode
  back?: { to: string; label: string }
}

/** One header pattern for every page: serif title, muted description, actions. */
export function PageHeader({ title, description, eyebrow, actions, back }: PageHeaderProps) {
  return (
    <header>
      {back && <BackLink to={back.to} label={back.label} />}
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="min-w-0">
          {eyebrow && <p className="eyebrow mb-1.5">{eyebrow}</p>}
          <h1 className="font-display text-[28px] font-semibold leading-[1.1] tracking-[-0.01em] text-ink md:text-[34px]">
            {title}
          </h1>
          {description && (
            <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-ink-2">{description}</p>
          )}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </header>
  )
}

export function BackLink({ to, label }: { to: string; label: string }) {
  return (
    <Link
      to={to}
      className="-ml-1.5 mb-3 inline-flex h-9 items-center gap-1 rounded-[9px] pl-1 pr-3 text-[13px] font-medium text-ink-3 transition-colors hover:bg-surface-2 hover:text-ink"
    >
      <ChevronLeft size={16} aria-hidden="true" />
      {label}
    </Link>
  )
}
