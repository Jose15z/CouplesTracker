import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useDragControls } from 'motion/react'
import { X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useIsMobile } from '../../lib/hooks/useMediaQuery'

interface SheetProps {
  open: boolean
  onClose: () => void
  title: string
  /** Short line under the title. */
  description?: string
  children: ReactNode
}

const spring = { type: 'spring', stiffness: 420, damping: 38, mass: 0.9 } as const

function SheetBody({ onClose, title, description, children }: Omit<SheetProps, 'open'>) {
  const { t } = useTranslation()
  const mobile = useIsMobile()
  const drag = useDragControls()
  const panelRef = useRef<HTMLDivElement>(null)
  // Callers pass inline closures; keep the latest without re-running the mount effect.
  const closeRef = useRef(onClose)
  useEffect(() => {
    closeRef.current = onClose
  })

  // On open: focus the dialog, lock scroll, close on Escape. On close: give focus back.
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    panelRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRef.current()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      previous?.focus?.()
    }
  }, [])

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center md:p-6">
      <motion.div
        className="absolute inset-0 bg-[rgb(30_12_22/0.36)] backdrop-blur-[3px] dark:bg-black/60"
        onClick={onClose}
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      />
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className="relative z-10 flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[var(--radius-sheet)] border border-border bg-surface shadow-overlay outline-none md:max-h-[86vh] md:max-w-lg md:rounded-[var(--radius-sheet)]"
        {...(mobile
          ? {
              initial: { y: '100%' },
              animate: { y: 0 },
              exit: { y: '100%' },
              transition: spring,
              drag: 'y' as const,
              dragControls: drag,
              dragListener: false,
              dragConstraints: { top: 0, bottom: 0 },
              dragElastic: { top: 0, bottom: 0.6 },
              onDragEnd: (_: unknown, info: { offset: { y: number }; velocity: { y: number } }) => {
                if (info.offset.y > 110 || info.velocity.y > 600) onClose()
              },
            }
          : {
              initial: { opacity: 0, scale: 0.96, y: 8 },
              animate: { opacity: 1, scale: 1, y: 0 },
              exit: { opacity: 0, scale: 0.97, y: 4 },
              transition: { duration: 0.22, ease: [0.22, 1, 0.36, 1] },
            })}
      >
        <div
          className="shrink-0 touch-none px-5 pt-2.5 md:px-6 md:pt-5"
          onPointerDown={(e) => mobile && drag.start(e)}
        >
          <div aria-hidden="true" className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-border-strong md:hidden" />
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h2 className="font-display text-[20px] font-semibold leading-tight tracking-tight text-ink">
                {title}
              </h2>
              {description && <p className="mt-1 text-[13px] text-ink-3">{description}</p>}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t('common.close')}
              className="-mr-1.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] text-ink-3 transition-colors hover:bg-surface-2 hover:text-ink"
            >
              <X size={18} />
            </button>
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 md:px-6 md:pb-6">
          {children}
        </div>
      </motion.div>
    </div>
  )
}

/** Bottom sheet with drag-to-dismiss on phones; centred dialog from tablet up. */
export function Sheet({ open, ...rest }: SheetProps) {
  return createPortal(
    <AnimatePresence>{open && <SheetBody key="sheet" {...rest} />}</AnimatePresence>,
    document.body,
  )
}
