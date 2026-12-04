import { useId } from 'react'

/** Brand mark: two overlapping petals forming a soft heart, plus the wordmark. */
export function LogoMark({ size = 28 }: { size?: number }) {
  // Unique gradient ids: a hidden copy (e.g. the desktop sidebar) must not own them.
  const id = useId().replace(/:/g, '')
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
      <defs>
        <linearGradient id={`${id}a`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e78aa5" />
          <stop offset="1" stopColor="#9c3b5c" />
        </linearGradient>
        <linearGradient id={`${id}b`} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f4b39a" />
          <stop offset="1" stopColor="#8f6fc9" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="10" fill="var(--surface)" />
      <path
        d="M16 25.5c-1.1-.9-8.5-6.1-8.5-11.4A4.6 4.6 0 0 1 12 9.5c1.7 0 3.1.9 4 2.3"
        fill={`url(#${id}a)`}
      />
      <path
        d="M16 25.5c1.1-.9 8.5-6.1 8.5-11.4A4.6 4.6 0 0 0 20 9.5c-1.7 0-3.1.9-4 2.3"
        fill={`url(#${id}b)`}
        opacity="0.92"
      />
    </svg>
  )
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      {!compact && (
        <span className="font-display text-[17px] font-medium tracking-[-0.01em] text-ink">
          Couples Tracker
        </span>
      )}
    </span>
  )
}
