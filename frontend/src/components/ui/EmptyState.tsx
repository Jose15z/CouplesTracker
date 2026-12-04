import type { ReactNode } from 'react'

interface EmptyStateProps {
  icon: ReactNode
  title: string
  body: string
  action?: ReactNode
}

export function EmptyState({ icon, title, body, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <div className="relative mb-5 flex h-16 w-16 items-center justify-center">
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_30%,var(--hero-a),var(--hero-c))] opacity-80"
        />
        <span className="relative text-accent">{icon}</span>
      </div>
      <h3 className="font-display text-[19px] font-medium tracking-tight text-ink">{title}</h3>
      <p className="mt-1.5 max-w-sm text-[14px] leading-relaxed text-ink-2">{body}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
