import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'motion/react'

/**
 * Sub-navigation shared by the insight pages. On phones it is how you move
 * between them (the tab bar has one "Insights" entry); on larger screens it
 * mirrors the sidebar group.
 */
export function InsightsNav() {
  const { t } = useTranslation()
  const items = [
    { to: '/trends', label: t('nav.trends') },
    { to: '/stats', label: t('nav.stats') },
    { to: '/leaderboard', label: t('nav.leaderboard') },
    { to: '/history', label: t('nav.history') },
  ]
  return (
    <nav aria-label={t('nav.groupInsights')} className="no-scrollbar -mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
      <ul className="inline-flex min-w-max gap-1 rounded-full border border-border bg-surface-2 p-1">
        {items.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              className={({ isActive }) =>
                `relative flex h-9 items-center rounded-full px-4 text-[13px] font-medium transition-colors ${
                  isActive ? 'text-ink' : 'text-ink-2 hover:text-ink'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="insights-nav"
                      className="absolute inset-0 rounded-full bg-surface shadow-card"
                      transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                    />
                  )}
                  <span className="relative">{item.label}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
