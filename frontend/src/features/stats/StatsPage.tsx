import { useTranslation } from 'react-i18next'
import { motion } from 'motion/react'
import { BarChart3, Flame, Gem, Info, Trophy } from 'lucide-react'
import { useStats, useXp } from '../../lib/queries'
import { PageLoader } from '../../components/ui/Spinner'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { Tag } from '../../components/ui/Tag'
import { AnimatedNumber } from '../../components/ui/AnimatedNumber'
import { ProgressRing } from '../../components/ui/ProgressRing'
import { InsightsNav } from '../../app/InsightsNav'
import { formatDuration } from '../../lib/dates'
import type { XpSummary } from '../../lib/types'

function XpCard({ xp }: { xp: XpSummary }) {
  const { t, i18n } = useTranslation()
  const loyaltyMultiplier = 1 + 0.05 * Math.min(Math.max(xp.loyaltyStreak - 1, 0), 10)
  const progress = xp.xpIntoLevel / Math.max(1, xp.xpForNextLevel)
  const fmt = (value: number) =>
    value.toLocaleString(i18n.language?.startsWith('en') ? 'en-US' : 'es-ES', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  const maxXp = Math.max(1, ...xp.breakdown.map((r) => r.xp))

  return (
    <section className="hero-surface p-6 md:p-8">
      <div className="flex flex-col gap-6 md:flex-row md:items-center">
        <ProgressRing value={progress} size={132} stroke={10} color="var(--peach)" track="color-mix(in srgb, var(--surface) 70%, transparent)" label={t('xp.progress', { current: xp.xpIntoLevel, needed: xp.xpForNextLevel, next: xp.level + 1 })}>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-hero-ink/60">{t('dashboard.kpi.level')}</span>
          <span className="font-display text-[44px] font-medium leading-none">
            <AnimatedNumber value={xp.level} />
          </span>
        </ProgressRing>
        <div className="min-w-0 flex-1">
          <p className="eyebrow !text-hero-ink/60">{t('xp.sectionTitle')}</p>
          <p className="mt-1.5 font-display text-[30px] font-medium leading-tight">{t(xp.titleKey)}</p>
          <p className="mt-1 text-[14px] text-hero-ink/75">
            <AnimatedNumber value={xp.totalXp} className="font-semibold text-hero-ink" /> XP ·{' '}
            {t('xp.encounters', { count: xp.encountersCount })}
          </p>
          {xp.encountersCount > 0 && (
            <p className="mt-1 text-[12.5px] text-hero-ink/60">
              {t('xp.progress', { current: xp.xpIntoLevel, needed: xp.xpForNextLevel, next: xp.level + 1 })}
            </p>
          )}
          <div className="mt-4 flex flex-wrap gap-1.5">
            {xp.exclusiveBonusActive && (
              <Tag tone="plum">
                <Gem size={11} aria-hidden="true" />
                {t('xp.exclusiveBonus')}
              </Tag>
            )}
            {xp.loyaltyStreak > 1 && (
              <Tag tone="peach">
                <Flame size={11} aria-hidden="true" />
                {xp.loyaltyPartnerName
                  ? t('xp.streakWith', { count: xp.loyaltyStreak, name: xp.loyaltyPartnerName })
                  : t('xp.loyaltyBonus', { value: fmt(loyaltyMultiplier) })}
              </Tag>
            )}
            {xp.badges.map((badge) => (
              <Tag key={badge} tone="accent">
                <Trophy size={11} aria-hidden="true" />
                {t(badge)}
              </Tag>
            ))}
          </div>
        </div>
      </div>

      {xp.encountersCount === 0 && <p className="mt-5 text-[14px] text-hero-ink/75">{t('xp.empty')}</p>}

      {xp.breakdown.length > 0 && (
        <div className="mt-7 rounded-[18px] bg-surface/70 p-4 backdrop-blur md:p-5">
          <h3 className="eyebrow">{t('xp.breakdown')}</h3>
          <ul className="mt-3 space-y-3">
            {xp.breakdown.map((row, i) => (
              <li key={row.partnerId}>
                <div className="flex items-baseline justify-between gap-3 text-[13.5px]">
                  <span className="min-w-0 truncate text-ink">
                    {row.partnerName ?? t('agenda.unknownPartner')}
                    <span className="text-ink-3"> · {t('xp.encounters', { count: row.encounters })}</span>
                  </span>
                  <span className="font-semibold tabular-nums text-ink">{row.xp} XP</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-3">
                  <motion.div
                    className="h-full rounded-full bg-peach"
                    initial={{ width: 0 }}
                    animate={{ width: `${(row.xp / maxXp) * 100}%` }}
                    transition={{ duration: 0.9, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <details className="mt-5 text-ink">
        <summary className="flex h-10 cursor-pointer list-none items-center gap-1.5 text-[13px] font-medium text-hero-ink/75 hover:text-hero-ink">
          <Info size={14} aria-hidden="true" />
          {t('xp.how.title')}
        </summary>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-[12.5px] leading-relaxed text-hero-ink/70">
          <li>{t('xp.how.base')}</li>
          <li>{t('xp.how.age')}</li>
          <li>{t('xp.how.weight')}</li>
          <li>{t('xp.how.exclusive')}</li>
          <li>{t('xp.how.loyalty')}</li>
          <li>{t('xp.how.note')}</li>
        </ul>
      </details>
      <p className="mt-3 text-[11.5px] text-hero-ink/60">{t('xp.private')}</p>
    </section>
  )
}

function StatTile({ label, value, index }: { label: string; value: number; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 * index, duration: 0.35 }}
      className="card p-4 md:p-5"
    >
      <p className="text-[12.5px] text-ink-3">{label}</p>
      <p className="mt-2 font-display text-[34px] font-medium leading-none text-ink">
        <AnimatedNumber value={value} />
      </p>
    </motion.div>
  )
}

export function StatsPage() {
  const { t } = useTranslation()
  const { data: stats, isLoading } = useStats()
  const { data: xp } = useXp()

  if (isLoading) return <PageLoader />
  if (!stats) return null

  const tiles = [
    { label: t('stats.partnersRegistered'), value: stats.partnersRegistered },
    { label: t('stats.uniquePartners'), value: stats.uniquePartners },
    { label: t('stats.activeRelationships'), value: stats.activeRelationships },
    { label: t('stats.serious'), value: stats.seriousRelationships },
    { label: t('stats.casual'), value: stats.casualRelationships },
    { label: t('stats.milestones'), value: stats.milestonesCount },
  ]

  return (
    <div className="space-y-6 md:space-y-8">
      <InsightsNav />
      <PageHeader title={t('stats.title')} description={t('stats.private')} />

      {xp && <XpCard xp={xp} />}

      {stats.partnersRegistered === 0 ? (
        <div className="card">
          <EmptyState icon={<BarChart3 size={26} strokeWidth={1.6} />} title={t('stats.title')} body={t('stats.empty')} />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
            {tiles.map((tile, i) => (
              <StatTile key={tile.label} label={tile.label} value={tile.value} index={i} />
            ))}
          </div>
          <dl className="card divide-y divide-border">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-5 py-4">
              <dt className="text-[14px] text-ink-2">{t('stats.longest')}</dt>
              <dd className="text-right text-[14.5px] font-semibold text-ink">
                {stats.longestRelationship
                  ? `${formatDuration(stats.longestRelationship)}${
                      stats.longestRelationshipPartnerName
                        ? ` (${t('stats.withName', { name: stats.longestRelationshipPartnerName })})`
                        : ''
                    }`
                  : '—'}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 px-5 py-4">
              <dt className="text-[14px] text-ink-2">{t('stats.situation')}</dt>
              <dd className="text-[14.5px] font-semibold text-ink">{t(`situation.${stats.situation}`)}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 px-5 py-4">
              <dt className="text-[14px] text-ink-2">{t('stats.leaderboardPosition')}</dt>
              <dd className="text-[14.5px] font-semibold text-ink">
                {stats.leaderboardRank ? `#${stats.leaderboardRank}` : t('stats.noRank')}
              </dd>
            </div>
          </dl>
        </>
      )}
    </div>
  )
}
