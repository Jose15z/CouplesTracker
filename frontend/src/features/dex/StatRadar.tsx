import { useTranslation } from 'react-i18next'
import { motion } from 'motion/react'
import type { EntryStat } from '../../lib/dex'

const SIZE = 260
const C = SIZE / 2
const R = 84

function point(i: number, n: number, radius: number): [number, number] {
  const angle = (Math.PI * 2 * i) / n - Math.PI / 2
  return [C + Math.cos(angle) * radius, C + Math.sin(angle) * radius]
}
const path = (points: [number, number][]) => points.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ') + ' Z'

/** Five-axis profile on a 0–5 scale. Axes without data stay at the centre and read "—". */
export function StatRadar({ stats }: { stats: EntryStat[] }) {
  const { t, i18n } = useTranslation()
  const n = stats.length
  const fmt = (v: number | null) =>
    v === null ? '—' : v.toLocaleString(i18n.language?.startsWith('en') ? 'en-US' : 'es-ES', { maximumFractionDigits: 1 })
  const summary = stats.map((s) => `${t(`dex.stat.${s.key}`)} ${fmt(s.value)}`).join(', ')
  return (
    <svg viewBox={`-40 0 ${SIZE + 80} ${SIZE - 16}`} role="img" aria-label={summary} className="mx-auto w-full max-w-[360px]">
      {[1, 2, 3, 4, 5].map((ring) => (
        <path
          key={ring}
          d={path(stats.map((_, i) => point(i, n, (R * ring) / 5)))}
          fill={ring === 5 ? 'var(--surface-2)' : 'none'}
          stroke="var(--border-strong)"
          strokeWidth={ring === 5 ? 1.5 : 0.75}
        />
      ))}
      {stats.map((s, i) => {
        const [x, y] = point(i, n, R)
        return <line key={s.key} x1={C} y1={C} x2={x} y2={y} stroke="var(--border)" />
      })}
      <motion.path
        d={path(stats.map((s, i) => point(i, n, (R * (s.value ?? 0)) / 5)))}
        fill="color-mix(in srgb, var(--accent) 28%, transparent)"
        stroke="var(--accent)"
        strokeWidth={2.5}
        strokeLinejoin="round"
        initial={{ scale: 0.2, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: `${C}px ${C}px` }}
      />
      {stats.map((s, i) => {
        const [x, y] = point(i, n, R + 22)
        const anchor = Math.abs(x - C) < 6 ? 'middle' : x > C ? 'start' : 'end'
        const shift = anchor === 'start' ? -14 : anchor === 'end' ? 14 : 0
        return (
          <text key={s.key} x={x + shift} y={y} textAnchor={anchor} fontSize="11.5" fill="var(--ink-2)" fontWeight="600">
            {t(`dex.stat.${s.key}`)}
            <tspan x={x + shift} dy="14" fontSize="13" fill="var(--ink)" fontFamily="var(--font-mono)" fontWeight="700">
              {fmt(s.value)}
            </tspan>
          </text>
        )
      })}
    </svg>
  )
}
