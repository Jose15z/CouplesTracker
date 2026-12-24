import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'

interface WidgetProps {
  title: string
  icon?: ReactNode
  /** "See all" style link in the corner. */
  link?: { to: string; label: string }
  action?: ReactNode
  className?: string
  children: ReactNode
}

/** Dashboard tile: titled card with an optional corner link. */
export function Widget({ title, icon, link, action, className = '', children }: WidgetProps) {
  return (
    <section className={`card flex flex-col overflow-hidden ${className}`}>
      <header className="flex min-h-11 items-center justify-between gap-3 border-b border-border bg-surface-2/60 px-4">
        <h2 className="flex items-center gap-2 font-display text-[15px] font-semibold text-ink">
          {icon && <span className="text-ink-3">{icon}</span>}
          {title}
        </h2>
        {action}
        {link && (
          <Link
            to={link.to}
            className="-mr-2 inline-flex h-8 items-center gap-1 rounded-[9px] px-2.5 text-[12.5px] font-medium text-ink-3 transition-colors hover:bg-surface-2 hover:text-ink"
          >
            {link.label}
            <ArrowUpRight size={13} aria-hidden="true" />
          </Link>
        )}
      </header>
      <div className="flex-1 p-4 md:p-5">{children}</div>
    </section>
  )
}
