import { useId } from 'react'
import { motion } from 'motion/react'

interface SegmentedControlProps<T extends string> {
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
  ariaLabel?: string
  /** Stretch to the container width (mobile). */
  full?: boolean
}

/** Pill switcher with a sliding indicator. */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  full = false,
}: SegmentedControlProps<T>) {
  const id = useId()
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`${full ? 'flex w-full' : 'inline-flex'} rounded-[11px] border border-border-strong bg-surface-2 p-1`}
    >
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            type="button"
            key={option.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option.value)}
            className={`relative min-h-9 rounded-[8px] px-3.5 text-[13px] font-medium transition-colors duration-200 ${
              full ? 'flex-1' : ''
            } ${active ? 'text-ink' : 'text-ink-2 hover:text-ink'}`}
          >
            {active && (
              <motion.span
                layoutId={`seg-${id}`}
                className="absolute inset-0 rounded-[8px] bg-surface shadow-[0_2px_0_var(--border-strong)]"
                transition={{ type: 'spring', stiffness: 500, damping: 40 }}
              />
            )}
            <span className="relative">{option.label}</span>
          </button>
        )
      })}
    </div>
  )
}
