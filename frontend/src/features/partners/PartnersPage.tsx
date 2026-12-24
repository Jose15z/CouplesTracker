import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'motion/react'
import { BookHeart, Link2, Plus, Search } from 'lucide-react'
import { usePartners } from '../../lib/queries'
import { completeness, dexNumber, dexOrder, typeColor } from '../../lib/dex'
import { play } from '../../lib/feedback'
import type { Partner, RelationshipStatus } from '../../lib/types'
import { PageLoader } from '../../components/ui/Spinner'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { SegmentedControl } from '../../components/ui/SegmentedControl'
import { PartnerFormSheet } from './PartnerFormSheet'
import { Portrait } from '../dex/Portrait'
import { formatDuration } from '../../lib/dates'

type Filter = 'ALL' | RelationshipStatus
const plain = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()

function EntryTile({ partner, number }: { partner: Partner; number: string }) {
  const { t } = useTranslation()
  const rel = partner.relationship
  const ended = rel?.status === 'ENDED'
  const percent = completeness(partner)
  return (
    <Link
      to={`/partners/${partner.id}`}
      onClick={() => play('key')}
      className="card group flex h-full flex-col overflow-hidden transition-[transform,box-shadow] duration-150 hover:-translate-y-1 hover:shadow-raised active:translate-y-0"
    >
      <div className="relative p-2 pb-0">
        <Portrait emoji={partner.avatarEmoji} name={partner.name} dimmed={ended} />
        {partner.linked && (
          <span
            title={t('partner.linked')}
            className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-[8px] bg-teal text-on-accent"
          >
            <Link2 size={14} aria-hidden="true" />
            <span className="sr-only">{t('partner.linked')}</span>
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col px-3.5 pb-3.5 pt-2.5">
        <p className="font-mono text-[12px] font-semibold text-ink-3">Nº {number}</p>
        <p className="truncate font-display text-[18px] font-bold leading-tight text-ink">{partner.nickname ?? partner.name}</p>
        <p className="mb-3 truncate text-[13px] text-ink-2">
          {rel?.duration ? formatDuration(rel.duration) : t('ui.partners.noDate')}
        </p>
        <div className="mt-auto">
          {rel && (
            <span
              className="inline-block max-w-full truncate rounded-[6px] px-2 py-0.5 text-[12px] font-semibold text-on-accent"
              style={{ background: typeColor[rel.type] }}
            >
              {t(`relationshipType.${rel.type}`)}
            </span>
          )}
          <span className="mt-3 flex items-center gap-2" title={t('dex.complete', { percent })}>
            <span aria-hidden="true" className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-3">
              <span className="block h-full bg-teal" style={{ width: `${percent}%` }} />
            </span>
            <span className="font-mono text-[12px] text-ink-3">
              <span className="sr-only">{t('dex.complete', { percent })}</span>
              <span aria-hidden="true">{percent}%</span>
            </span>
          </span>
        </div>
      </div>
    </Link>
  )
}

/** The dex: every registered person as a numbered entry. */
export function PartnersPage() {
  const { t } = useTranslation()
  const { data: partners, isLoading, isError } = usePartners()
  const [searchParams, setSearchParams] = useSearchParams()
  const [localOpen, setLocalOpen] = useState(false)
  const [filter, setFilter] = useState<Filter>('ALL')
  const [query, setQuery] = useState('')
  // Deep link from quick actions: /partners?new=1 opens the form.
  const formOpen = localOpen || searchParams.get('new') === '1'
  const closeForm = () => {
    setLocalOpen(false)
    if (searchParams.has('new')) setSearchParams({}, { replace: true })
  }

  if (isLoading) return <PageLoader />
  if (isError) return <p className="card p-6 text-[14px] text-ink-2">{t('common.error')}</p>

  const entries = dexOrder(partners ?? []).map((partner, i) => ({ partner, number: dexNumber(i) }))
  const statuses = [...new Set(entries.map((e) => e.partner.relationship?.status).filter((s) => s !== undefined))]
  const needle = plain(query.trim())
  const shown = entries.filter(
    ({ partner, number }) =>
      (filter === 'ALL' || partner.relationship?.status === filter) &&
      (needle === '' || plain(`${number} ${partner.name} ${partner.nickname ?? ''}`).includes(needle)),
  )
  const complete = entries.filter((e) => completeness(e.partner) === 100).length

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('dex.title')}
        description={
          entries.length > 0
            ? `${t('dex.registered', { count: entries.length })} · ${t('dex.completed', { count: complete })}`
            : t('partner.empty.body')
        }
        actions={
          <Button icon={<Plus size={16} />} onClick={() => setLocalOpen(true)}>
            {t('dex.register')}
          </Button>
        }
      />

      {entries.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<BookHeart size={26} />}
            title={t('partner.empty.title')}
            body={t('partner.empty.body')}
            action={
              <Button icon={<Plus size={16} />} onClick={() => setLocalOpen(true)}>
                {t('partner.empty.action')}
              </Button>
            }
          />
        </div>
      ) : (
        <>
          {(entries.length > 4 || statuses.length > 1) && (
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <div className="relative md:w-72">
                <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" />
                <Input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label={t('dex.search')}
                  placeholder={t('dex.search')}
                  className="!pl-9"
                />
              </div>
              {statuses.length > 1 && (
                <div className="no-scrollbar -mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
                  <SegmentedControl<Filter>
                    ariaLabel={t('dex.filter')}
                    value={filter}
                    onChange={setFilter}
                    options={[
                      { value: 'ALL', label: t('dex.all') },
                      ...statuses.map((s) => ({ value: s, label: t(`relationshipStatus.${s}`) })),
                    ]}
                  />
                </div>
              )}
            </div>
          )}
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 xl:grid-cols-4">
            {shown.map(({ partner, number }, i) => (
              <motion.li
                key={partner.id}
                layout="position"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i, 10) * 0.035, duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              >
                <EntryTile partner={partner} number={number} />
              </motion.li>
            ))}
            {needle === '' && filter === 'ALL' && (
              <li>
                <button
                  type="button"
                  onClick={() => setLocalOpen(true)}
                  className="flex h-full min-h-56 w-full flex-col items-center justify-center gap-2 rounded-[var(--radius-card)] border-2 border-dashed border-border-strong text-ink-3 transition-colors hover:border-accent hover:text-accent"
                >
                  <span aria-hidden="true" className="font-display text-[60px] font-bold leading-none">?</span>
                  <span className="font-mono text-[12px] font-semibold">Nº {dexNumber(entries.length)}</span>
                  <span className="text-[13.5px] font-semibold">{t('dex.register')}</span>
                </button>
              </li>
            )}
          </ul>
          {shown.length === 0 && <p className="py-10 text-center text-[14px] text-ink-2">{t('dex.noResults')}</p>}
        </>
      )}

      <PartnerFormSheet open={formOpen} onClose={closeForm} />
    </div>
  )
}
