import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { MessageCircleQuestion } from 'lucide-react'
import { useDashboard, useLinks, useQuestionHistory } from '../../lib/queries'
import { PageHeader } from '../../components/ui/PageHeader'
import { PageLoader } from '../../components/ui/Spinner'
import { EmptyState } from '../../components/ui/EmptyState'
import { SegmentedControl } from '../../components/ui/SegmentedControl'
import { formatDate, todayISO } from '../../lib/dates'
import { QuestionCard } from './QuestionCard'

function History({ partnerId, name }: { partnerId: string; name: string }) {
  const { t } = useTranslation()
  const { data } = useQuestionHistory(partnerId)
  const [all, setAll] = useState(false)
  // Today's answer is already in the card above.
  const past = data?.filter((q) => q.date !== todayISO()) ?? []
  if (past.length === 0) return null
  return (
    <section>
      <h2 className="font-display text-[19px] font-semibold text-ink">{t('question.history')}</h2>
      <ol className="mt-3 space-y-3">
        {(all ? past : past.slice(0, 5)).map((q) => (
          <li key={q.date} className="card p-4 md:p-5">
            <p className="font-mono text-[12px] text-ink-3">{formatDate(q.date)}</p>
            <p className="mt-1 text-[15px] font-semibold text-ink">{t(`question.items.${q.questionIndex}`)}</p>
            <dl className="mt-3 grid gap-3 text-[14px] sm:grid-cols-2">
              <div>
                <dt className="text-[12.5px] text-ink-3">{t('ui.you')}</dt>
                <dd className="whitespace-pre-wrap break-words text-ink-2">{q.myAnswer}</dd>
              </div>
              <div>
                <dt className="text-[12.5px] text-ink-3">{name}</dt>
                <dd className="whitespace-pre-wrap break-words text-ink-2">{q.partnerAnswer ?? t('question.noAnswer')}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ol>
      {!all && past.length > 5 && (
        <button type="button" onClick={() => setAll(true)} className="mt-3 h-10 text-[14px] font-semibold text-accent hover:underline">
          {t('question.showAll', { count: past.length })}
        </button>
      )}
    </section>
  )
}

export function QuestionPage() {
  const { t } = useTranslation()
  const { data: dashboard, isLoading } = useDashboard()
  const { data: links, isLoading: loadingLinks } = useLinks()
  const [params, setParams] = useSearchParams()
  if (isLoading || loadingLinks) return <PageLoader />

  const people = [
    ...(dashboard?.partners ?? []).map((p) => ({ id: p.partnerId, name: p.nickname ?? p.name, owner: true })),
    ...(links ?? []).map((l) => ({ id: l.partnerId, name: l.ownerDisplayName, owner: false })),
  ]
  const current = people.find((p) => p.id === params.get('partner')) ?? people[0]

  return (
    <div className="mx-auto max-w-3xl space-y-6 md:space-y-8">
      <PageHeader title={t('question.title')} description={t('question.description')} />
      {!current ? (
        <div className="card">
          <EmptyState icon={<MessageCircleQuestion size={26} />} title={t('dashboard.empty.title')} body={t('question.empty')} />
        </div>
      ) : (
        <>
          {people.length > 1 && (
            <div className="no-scrollbar -mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
              <SegmentedControl
                ariaLabel={t('ui.focusPartner')}
                options={people.map((p) => ({ value: p.id, label: p.name }))}
                value={current.id}
                onChange={(id) => setParams({ partner: id }, { replace: true })}
              />
            </div>
          )}
          <QuestionCard key={current.id} partnerId={current.id} name={current.name} owner={current.owner} />
          <History key={`h-${current.id}`} partnerId={current.id} name={current.name} />
        </>
      )}
    </div>
  )
}
