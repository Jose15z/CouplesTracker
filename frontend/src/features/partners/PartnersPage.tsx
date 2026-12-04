import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'motion/react'
import { ChevronRight, Heart, Link2, Plus } from 'lucide-react'
import { usePartners } from '../../lib/queries'
import { PageLoader } from '../../components/ui/Spinner'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { Avatar } from '../../components/ui/Avatar'
import { Tag } from '../../components/ui/Tag'
import { Button } from '../../components/ui/Button'
import { PartnerFormSheet } from './PartnerFormSheet'
import { formatDate, formatDuration } from '../../lib/dates'

export function PartnersPage() {
  const { t } = useTranslation()
  const { data: partners, isLoading } = usePartners()
  const [searchParams, setSearchParams] = useSearchParams()
  const [localOpen, setLocalOpen] = useState(false)
  // Deep link from quick actions: /partners?new=1 opens the form.
  const formOpen = localOpen || searchParams.get('new') === '1'
  const closeForm = () => {
    setLocalOpen(false)
    if (searchParams.has('new')) setSearchParams({}, { replace: true })
  }

  if (isLoading) return <PageLoader />

  return (
    <div className="space-y-6 md:space-y-8">
      <PageHeader
        title={t('partner.listTitle')}
        description={t('partner.empty.body')}
        actions={
          <Button icon={<Plus size={16} />} onClick={() => setLocalOpen(true)}>
            {t('partner.add')}
          </Button>
        }
      />

      {!partners || partners.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<Heart size={26} strokeWidth={1.6} />}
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
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {partners.map((partner, i) => {
            const rel = partner.relationship
            const ended = rel?.status === 'ENDED'
            return (
              <motion.li
                key={partner.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <Link
                  to={`/partners/${partner.id}`}
                  className={`group card flex h-full flex-col overflow-hidden transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-raised ${
                    ended ? 'opacity-75' : ''
                  }`}
                >
                  <div className={`${ended ? 'bg-surface-2' : 'hero-surface !rounded-none !border-0'} flex items-center gap-3.5 px-5 pb-5 pt-5`}>
                    <Avatar emoji={partner.avatarEmoji} name={partner.name} size="lg" ring />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-[21px] font-medium leading-tight text-ink">
                        {partner.name}
                      </p>
                      {partner.nickname && (
                        <p className="truncate text-[13px] text-ink-2">«{partner.nickname}»</p>
                      )}
                    </div>
                    <ChevronRight
                      size={18}
                      className="shrink-0 text-ink-3 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="flex flex-1 flex-col gap-3 px-5 py-4">
                    <div className="flex flex-wrap gap-1.5">
                      {rel && <Tag tone="accent">{t(`relationshipType.${rel.type}`)}</Tag>}
                      {partner.linked && (
                        <Tag tone="teal">
                          <Link2 size={11} aria-hidden="true" />
                          {t('partner.linked')}
                        </Tag>
                      )}
                      {rel && rel.status !== 'ACTIVE' && (
                        <Tag tone={ended ? 'danger' : 'neutral'}>{t(`relationshipStatus.${rel.status}`)}</Tag>
                      )}
                    </div>
                    {rel?.togetherSince && rel.duration ? (
                      <div className="mt-auto">
                        <p className="font-display text-[20px] font-medium leading-tight text-ink">
                          {formatDuration(rel.duration)}
                        </p>
                        <p className="text-[12.5px] text-ink-3">
                          {t('partner.since', { date: formatDate(rel.togetherSince) })}
                        </p>
                      </div>
                    ) : (
                      <p className="mt-auto text-[13px] text-ink-3">{t('ui.partners.noDate')}</p>
                    )}
                  </div>
                </Link>
              </motion.li>
            )
          })}
        </ul>
      )}

      <PartnerFormSheet open={formOpen} onClose={closeForm} />
    </div>
  )
}
