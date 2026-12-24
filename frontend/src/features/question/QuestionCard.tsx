import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'motion/react'
import { Lock, MessageCircleQuestion, Pencil } from 'lucide-react'
import { useAnswerQuestion, useDailyQuestion } from '../../lib/queries'
import { errorMessage } from '../../lib/errors'
import { Button } from '../../components/ui/Button'
import { Textarea } from '../../components/ui/Input'
import { useToast } from '../../components/ui/Toast'

const MAX = 500

function Answer({ who, children, delay = 0 }: { who: string; children: string; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, rotateX: -70 }}
      animate={{ opacity: 1, rotateX: 0 }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-[10px] border border-border-strong bg-surface p-3.5"
    >
      <p className="text-[12.5px] font-semibold text-ink-3">{who}</p>
      <p className="mt-1 whitespace-pre-wrap break-words text-[15px] leading-relaxed text-ink">{children}</p>
    </motion.div>
  )
}

/** Question of the day: write yours to see theirs. */
export function QuestionCard({ partnerId, name, owner = true }: { partnerId: string; name: string; owner?: boolean }) {
  const { t } = useTranslation()
  const toast = useToast()
  const { data: q, isError } = useDailyQuestion(partnerId)
  const answer = useAnswerQuestion(partnerId)
  const [draft, setDraft] = useState<string | null>(null)

  if (isError) return <section className="card p-5 text-[14px] text-ink-2">{t('common.error')}</section>
  if (!q) return <div className="skeleton h-56" />
  const revealed = q.partnerAnswer !== null
  const writing = q.myAnswer === null || draft !== null
  const text = draft ?? ''

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    answer.mutate(text.trim(), {
      onSuccess: () => setDraft(null),
      onError: (err) => {
        toast(errorMessage(err), 'error')
        // Revealed meanwhile: leave edit mode so both answers show.
        if (q.myAnswer !== null) setDraft(null)
      },
    })
  }

  return (
    <section className="card h-full overflow-hidden">
      <div className="bg-lavender-soft px-5 pb-5 pt-4 md:px-6">
        <p className="flex items-center gap-2 text-[13px] font-semibold text-lavender">
          <MessageCircleQuestion size={16} aria-hidden="true" />
          {t('question.today')}
        </p>
        <h2 className="mt-2.5 font-display text-[21px] font-semibold leading-snug text-ink md:text-[24px]">
          {t(`question.items.${q.questionIndex}`)}
        </h2>
      </div>
      <div className="space-y-3 p-5 md:px-6">
        {writing ? (
          <form onSubmit={submit}>
            <Textarea
              aria-label={t('question.yourAnswer')}
              placeholder={t('question.placeholder')}
              value={text}
              maxLength={MAX}
              onChange={(e) => setDraft(e.target.value)}
            />
            <div className="mt-2.5 flex items-center justify-between gap-3">
              <span className="font-mono text-[12px] text-ink-3">
                {text.length}/{MAX}
              </span>
              <span className="flex gap-2">
                {q.myAnswer !== null && (
                  <Button variant="ghost" onClick={() => setDraft(null)}>
                    {t('common.cancel')}
                  </Button>
                )}
                <Button type="submit" disabled={!text.trim() || answer.isPending}>
                  {answer.isPending ? t('common.saving') : t('question.send')}
                </Button>
              </span>
            </div>
          </form>
        ) : (
          <Answer who={t('ui.you')}>{q.myAnswer!}</Answer>
        )}

        {revealed ? (
          <Answer who={name} delay={0.2}>
            {q.partnerAnswer!}
          </Answer>
        ) : q.linked ? (
          <p className="flex items-center gap-2.5 rounded-[10px] border border-dashed border-border-strong px-3.5 py-3 text-[13.5px] text-ink-2">
            <Lock size={16} className="shrink-0 text-lavender" aria-hidden="true" />
            {q.partnerAnswered ? t('question.theyAnswered', { name }) : t('question.waiting', { name })}
          </p>
        ) : (
          <p className="text-[13.5px] text-ink-2">
            {t('question.notLinked', { name })}{' '}
            {owner && (
              <Link to={`/partners/${partnerId}?tab=link`} className="font-semibold text-accent hover:underline">
                {t('question.invite')}
              </Link>
            )}
          </p>
        )}
        {!writing && !revealed && (
          <Button size="sm" variant="ghost" icon={<Pencil size={14} />} onClick={() => setDraft(q.myAnswer)}>
            {t('question.edit')}
          </Button>
        )}
      </div>
    </section>
  )
}
