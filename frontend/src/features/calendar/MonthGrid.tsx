import { useState } from 'react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { formatDate, formatMonthYear, toISODate, todayISO, weekdayInitials } from '../../lib/dates'
import { useIsMobile } from '../../lib/hooks/useMediaQuery'

export interface CellContent {
  /** Tint of the day (cycle phases). */
  className?: string
  /** Small markers under the number on phones. */
  dots?: ReactNode
  /** Chips inside the cell from tablet up. */
  chips?: ReactNode
  /** Marker pinned to the top-right corner. */
  corner?: ReactNode
  /** Extra words for screen readers (e.g. "2 citas"). */
  label?: string
}

interface MonthGridProps {
  month: Date
  onMonthChange: (month: Date) => void
  selected: string
  onSelect: (iso: string) => void
  cell: (iso: string) => CellContent
  /** Footer under the grid (legend). */
  footer?: ReactNode
}

/**
 * Month calendar shared by the agenda and the cycle calendar. Phones get a
 * compact grid with dots and swipe-to-change-month; larger screens get roomy
 * cells with chips. The month slides in the direction you moved.
 */
export function MonthGrid({ month, onMonthChange, selected, onSelect, cell, footer }: MonthGridProps) {
  const { t } = useTranslation()
  const mobile = useIsMobile()
  const [direction, setDirection] = useState(0)
  const today = todayISO()

  const go = (delta: number) => {
    setDirection(delta)
    onMonthChange(new Date(month.getFullYear(), month.getMonth() + delta, 1))
  }

  const firstWeekday = (month.getDay() + 6) % 7 // Monday-first
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const cells: (string | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) =>
      toISODate(new Date(month.getFullYear(), month.getMonth(), i + 1)),
    ),
  ]
  while (cells.length % 7 !== 0) cells.push(null)
  const isCurrentMonth =
    month.getFullYear() === new Date().getFullYear() && month.getMonth() === new Date().getMonth()

  return (
    <div className="card overflow-hidden p-3 md:p-5">
      <div className="mb-3 flex items-center justify-between gap-2 px-1">
        <h2 aria-live="polite" className="truncate font-display text-[20px] font-semibold tracking-tight text-ink md:text-[26px]">
          {formatMonthYear(month)}
        </h2>
        <div className="flex items-center gap-1">
          {!isCurrentMonth || selected !== today ? (
            <button
              type="button"
              onClick={() => {
                const now = new Date()
                setDirection(0)
                onMonthChange(new Date(now.getFullYear(), now.getMonth(), 1))
                onSelect(today)
              }}
              className="h-9 rounded-[9px] px-3 text-[13px] font-medium text-accent transition-colors hover:bg-accent-soft"
            >
              {t('common.today')}
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label={t('ui.calendar.prev')}
            className="flex h-10 w-10 items-center justify-center rounded-[9px] text-ink-2 transition-colors hover:bg-surface-2"
          >
            <ChevronLeft size={19} />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label={t('ui.calendar.next')}
            className="flex h-10 w-10 items-center justify-center rounded-[9px] text-ink-2 transition-colors hover:bg-surface-2"
          >
            <ChevronRight size={19} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 text-center text-[11px] font-semibold uppercase tracking-wider text-ink-3">
        {weekdayInitials().map((initial, i) => (
          <div key={i} className="py-1.5">
            {initial}
          </div>
        ))}
      </div>

      <div className="relative overflow-hidden">
        <AnimatePresence initial={false} mode="popLayout" custom={direction}>
          <motion.div
            key={toISODate(month)}
            custom={direction}
            variants={{
              enter: (d: number) => ({ x: d * 40, opacity: 0 }),
              center: { x: 0, opacity: 1 },
              exit: (d: number) => ({ x: d * -40, opacity: 0 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            {...(mobile
              ? {
                  drag: 'x' as const,
                  dragConstraints: { left: 0, right: 0 },
                  dragElastic: 0.25,
                  onDragEnd: (_: unknown, info: { offset: { x: number } }) => {
                    if (info.offset.x < -60) go(1)
                    else if (info.offset.x > 60) go(-1)
                  },
                }
              : {})}
            className="grid touch-pan-y grid-cols-7 gap-1 md:gap-1.5"
          >
            {cells.map((iso, index) => {
              if (iso === null) return <div key={`blank-${index}`} aria-hidden="true" />
              const content = cell(iso)
              const isSelected = selected === iso
              const isToday = iso === today
              const day = Number(iso.slice(8, 10))
              return (
                <button
                  type="button"
                  key={iso}
                  onClick={() => onSelect(iso)}
                  aria-pressed={isSelected}
                  aria-label={[formatDate(iso), content.label].filter(Boolean).join(', ')}
                  className={`group relative flex h-12 flex-col items-center rounded-[14px] pt-1.5 text-[14px] transition-[background-color,box-shadow] duration-150 md:h-auto md:min-h-[96px] md:items-stretch md:px-2 md:pt-2 md:text-left ${
                    content.className ?? 'hover:bg-surface-2'
                  } ${isSelected ? 'ring-2 ring-inset ring-accent' : ''}`}
                >
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full tabular-nums md:h-7 md:w-7 ${
                      isToday ? 'bg-accent font-semibold text-on-accent' : 'font-medium'
                    }`}
                  >
                    {day}
                  </span>
                  {content.corner && <span className="absolute right-1 top-1 md:right-1.5 md:top-1.5">{content.corner}</span>}
                  {content.dots && (
                    <span aria-hidden="true" className="mt-0.5 flex items-center gap-0.5 md:hidden">
                      {content.dots}
                    </span>
                  )}
                  {content.chips && (
                    <span aria-hidden="true" className="mt-1.5 hidden min-w-0 flex-col gap-1 md:flex">
                      {content.chips}
                    </span>
                  )}
                </button>
              )
            })}
          </motion.div>
        </AnimatePresence>
      </div>

      {footer && <div className="mt-4 border-t border-border px-1 pt-3">{footer}</div>}
    </div>
  )
}

/** A one-line chip inside a roomy calendar cell. */
export function CellChip({ tone, children }: { tone: string; children: ReactNode }) {
  return (
    <span className={`flex min-w-0 items-center gap-1 truncate rounded-md px-1.5 py-0.5 text-[11px] font-medium ${tone}`}>
      {children}
    </span>
  )
}

export function LegendItem({ swatch, label }: { swatch: ReactNode; label: string }) {
  return (
    <span className="flex items-center gap-1.5 text-[12px] text-ink-2">
      {swatch}
      {label}
    </span>
  )
}
