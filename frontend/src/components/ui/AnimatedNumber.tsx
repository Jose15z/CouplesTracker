import { useEffect, useRef } from 'react'
import { animate, useReducedMotion } from 'motion/react'
import i18n from '../../i18n'

interface AnimatedNumberProps {
  value: number
  /** Decimal places shown. */
  decimals?: number
  className?: string
}

/** Counts up from the previous value; jumps straight there with reduced motion. */
export function AnimatedNumber({ value, decimals = 0, className }: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const from = useRef(0)
  const reduce = useReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const locale = i18n.language?.startsWith('en') ? 'en-US' : 'es-ES'
    const format = (v: number) =>
      v.toLocaleString(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
    if (reduce) {
      el.textContent = format(value)
      from.current = value
      return
    }
    const controls = animate(from.current, value, {
      duration: 1.1,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        el.textContent = format(v)
      },
    })
    from.current = value
    return () => controls.stop()
  }, [value, decimals, reduce])

  return (
    <span ref={ref} className={`tabular-nums ${className ?? ''}`}>
      {value}
    </span>
  )
}
