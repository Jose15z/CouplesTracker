import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Crown, Medal } from 'lucide-react'
import { motion } from 'motion/react'
import { InsightsNav } from '../../app/InsightsNav'
import { useLeaderboard, useLeaderboardMe, useUpdateLeaderboardSettings } from '../../lib/queries'
import { useAuth } from '../../lib/auth'
import { PageLoader } from '../../components/ui/Spinner'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { Tag } from '../../components/ui/Tag'
import { SegmentedControl } from '../../components/ui/SegmentedControl'
import { Button } from '../../components/ui/Button'
import { Field } from '../../components/ui/Field'
import { Input } from '../../components/ui/Input'
import { Sheet } from '../../components/ui/Sheet'
import { useToast } from '../../components/ui/Toast'
import { errorMessage } from '../../lib/errors'
import type { LeaderboardWindow } from '../../lib/types'

export function LeaderboardPage() {
  const { t } = useTranslation()
  const toast = useToast()
  const { user } = useAuth()
  const [window, setWindow] = useState<LeaderboardWindow>('GLOBAL')
  const { data: ranking, isLoading } = useLeaderboard(window)
  const { data: me } = useLeaderboardMe()
  const updateSettings = useUpdateLeaderboardSettings()

  const [settingsOpen, setSettingsOpen] = useState(false)
  const [alias, setAlias] = useState('')
  const [showAvatar, setShowAvatar] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const openSettings = () => {
    setAlias(me?.publicAlias ?? user?.displayName ?? '')
    setShowAvatar(me?.showAvatar ?? false)
    setError(null)
    setSettingsOpen(true)
  }

  const saveSettings = (enabled: boolean) => {
    setError(null)
    updateSettings.mutate(
      { enabled, publicAlias: alias.trim() || undefined, showAvatar },
      {
        onSuccess: () => {
          toast(t('leaderboard.settingsSaved'))
          setSettingsOpen(false)
        },
        onError: (err) => setError(errorMessage(err)),
      },
    )
  }

  if (isLoading) return <PageLoader />

  const entries = ranking?.entries ?? []
  const podium = entries.filter((e) => e.rank <= 3).slice(0, 3)
  const rest = entries.filter((e) => !podium.includes(e))
  // Visual order 2 · 1 · 3 so the winner stands in the middle.
  const podiumOrder = [podium[1], podium[0], podium[2]].filter(Boolean)
  const medalTone: Record<number, string> = {
    1: 'bg-[linear-gradient(160deg,#f6d77d,#c9952e)] text-[#4a3306]',
    2: 'bg-[linear-gradient(160deg,#e6e3ea,#a9a4b3)] text-[#2e2a36]',
    3: 'bg-[linear-gradient(160deg,#efc3a1,#b77446)] text-[#3d200d]',
  }

  return (
    <div className="space-y-6 md:space-y-8">
      <InsightsNav />
      <PageHeader
        title={t('leaderboard.title')}
        description={t('leaderboard.subtitle')}
        actions={
          <Button variant="secondary" onClick={openSettings}>
            {me?.enabled ? t('settings.leaderboardConfig') : t('leaderboard.enable')}
          </Button>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl
          ariaLabel={t('leaderboard.title')}
          options={[
            { value: 'GLOBAL', label: t('leaderboard.window.GLOBAL') },
            { value: 'MONTH', label: t('leaderboard.window.MONTH') },
            { value: 'YEAR', label: t('leaderboard.window.YEAR') },
          ]}
          value={window}
          onChange={setWindow}
        />
        {me && (
          <p className="flex items-center gap-3 text-[13.5px] text-ink-2">
            <span>
              {me.enabled && me.rank
                ? `${t('leaderboard.yourPosition')}: #${me.rank}`
                : t('leaderboard.notParticipating')}
            </span>
            <span className="rounded-[9px] bg-accent-soft px-3 py-1 font-semibold text-accent">
              {t('leaderboard.score', { count: me.score })}
            </span>
          </p>
        )}
      </div>

      {entries.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<Crown size={26} strokeWidth={1.6} />}
            title={t('leaderboard.empty.title')}
            body={t('leaderboard.empty.body')}
            action={!me?.enabled ? <Button onClick={openSettings}>{t('leaderboard.enable')}</Button> : undefined}
          />
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
          {/* Podium */}
          <section className="hero-surface flex items-end justify-center gap-3 px-4 pb-6 pt-8 md:gap-5">
            {podiumOrder.map((entry) => {
              const height = entry.rank === 1 ? 'h-32' : entry.rank === 2 ? 'h-24' : 'h-20'
              return (
                <motion.div
                  key={`${entry.rank}-${entry.alias}`}
                  className="flex w-1/3 max-w-[150px] flex-col items-center text-center"
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: entry.rank === 1 ? 0.25 : entry.rank === 2 ? 0.1 : 0.4, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                >
                  {entry.rank === 1 && <Crown size={22} className="mb-1 text-[#c9952e]" aria-hidden="true" />}
                  <span className="flex h-12 w-12 items-center justify-center rounded-[9px] bg-surface text-[22px] shadow-raised" aria-hidden="true">
                    {entry.avatarEmoji ?? <span className="font-display text-[18px] text-accent">{entry.alias.charAt(0).toUpperCase()}</span>}
                  </span>
                  <p className="mt-2 w-full truncate text-[13.5px] font-semibold">{entry.alias}</p>
                  {entry.me && <Tag tone="accent">{t('leaderboard.you')}</Tag>}
                  <div className={`mt-2 flex w-full flex-col items-center justify-start rounded-t-[16px] pt-2.5 ${height} ${medalTone[entry.rank]}`}>
                    <span className="flex items-center gap-1 text-[12px] font-bold">
                      <Medal size={13} aria-hidden="true" />
                      {entry.rank}
                    </span>
                    <span className="mt-1 font-display text-[24px] font-semibold leading-none tabular-nums">{entry.score}</span>
                  </div>
                </motion.div>
              )
            })}
          </section>

          {rest.length > 0 && (
            <div className="card overflow-hidden">
              <div className="grid grid-cols-[2.5rem_1fr_auto] items-center gap-3 border-b border-border px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-ink-3">
                <span className="text-center">#</span>
                <span>{t('leaderboard.alias')}</span>
                <span>{t('stats.uniquePartners')}</span>
              </div>
              <ol className="divide-y divide-border">
                {rest.map((entry, i) => (
                  <motion.li
                    key={`${entry.rank}-${entry.alias}`}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.03 * i }}
                    className={`grid grid-cols-[2.5rem_1fr_auto] items-center gap-3 px-5 py-3 ${entry.me ? 'bg-accent-soft/60' : ''}`}
                  >
                    <span className="text-center text-[14px] font-semibold tabular-nums text-ink-2">{entry.rank}</span>
                    <span className="flex min-w-0 items-center gap-2">
                      {entry.avatarEmoji && <span aria-hidden="true">{entry.avatarEmoji}</span>}
                      <span className="truncate text-[14px] font-medium text-ink">{entry.alias}</span>
                      {entry.me && <Tag tone="accent">{t('leaderboard.you')}</Tag>}
                    </span>
                    <span className="text-[14px] font-semibold tabular-nums text-ink">{entry.score}</span>
                  </motion.li>
                ))}
              </ol>
            </div>
          )}
        </div>
      )}

      <p className="max-w-2xl text-[12.5px] leading-relaxed text-ink-3">{t('leaderboard.privacyNote')}</p>

      {/* Settings sheet */}
      <Sheet open={settingsOpen} onClose={() => setSettingsOpen(false)} title={t('leaderboard.joinTitle')}>
        <div className="space-y-4">
          <p className="text-[13px] leading-relaxed text-ink-2">{t('leaderboard.joinBody')}</p>
          <Field label={t('leaderboard.alias')} htmlFor="lb-alias" hint={t('leaderboard.aliasHint')}>
            <Input
              id="lb-alias"
              value={alias}
              onChange={(e) => setAlias(e.target.value)}
              maxLength={30}
            />
          </Field>
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[14px] text-ink">
            <input
              type="checkbox"
              checked={showAvatar}
              onChange={(e) => setShowAvatar(e.target.checked)}
              className="h-5 w-5 accent-[var(--accent)]"
            />
            {t('leaderboard.showAvatar')}
          </label>
          {error && <p className="text-[13px] text-danger">{error}</p>}
          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end [&>button]:w-full sm:[&>button]:w-auto">
            {me?.enabled && (
              <Button
                variant="danger"
                onClick={() => saveSettings(false)}
                disabled={updateSettings.isPending}
              >
                {t('leaderboard.disable')}
              </Button>
            )}
            <Button
              onClick={() => saveSettings(true)}
              disabled={updateSettings.isPending || !alias.trim()}
            >
              {me?.enabled ? t('common.save') : t('leaderboard.enable')}
            </Button>
          </div>
        </div>
      </Sheet>
    </div>
  )
}
