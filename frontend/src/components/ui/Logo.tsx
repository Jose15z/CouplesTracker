/** Brand mark: a pocket device with a heart on its screen. */
export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
      <rect x="1" y="1" width="30" height="30" rx="8" fill="#c22f58" />
      <rect x="7" y="6" width="18" height="14" rx="3.4" fill="#24161c" />
      <rect x="8.8" y="7.8" width="14.4" height="10.4" rx="1.9" fill="#e9eee8" />
      <path d="M16 16.9c-.4-.3-3.7-2.4-3.7-4.7a1.95 1.95 0 0 1 3.7-.8 1.95 1.95 0 0 1 3.7.8c0 2.300-3.300 4.400-3.700 4.700z" fill="#b01c48" />
      <path d="M10 21.700v4.200M7.900 23.800h4.200" stroke="#24161c" strokeWidth="1.900" strokeLinecap="round" />
      <circle cx="19.300" cy="24.700" r="1.500" fill="#63e6d0" />
      <circle cx="23.300" cy="22.900" r="1.500" fill="#fff1f4" />
    </svg>
  )
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      {!compact && (
        <span className="whitespace-nowrap font-display text-[17px] font-bold">Couples Tracker</span>
      )}
    </span>
  )
}
