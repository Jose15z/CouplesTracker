import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'motion/react'
import { useAuth } from '../../lib/auth'
import { useProgress } from '../../lib/queries'
import { SEALS, sealUnlocked } from '../../lib/dex'
import type { Progress } from '../../lib/types'
import { play } from '../../lib/feedback'
import { Sheet } from '../../components/ui/Sheet'
import { Button } from '../../components/ui/Button'
import { Stamp } from './Stamp'

function read(key: string): string[] | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as string[]) : null
  } catch {
    return null
  }
}
function write(key: string, ids: string[]) {
  try {
    localStorage.setItem(key, JSON.stringify(ids))
  } catch {
    // ignore
  }
}

function Celebration({ userId, progress }: { userId: string; progress: Progress }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const key = `ct.seals.${userId}`
  const unlocked = SEALS.filter((s) => sealUnlocked(s, progress))
  // First visit on this device: what is already unlocked is the baseline, not news.
  const [seen, setSeen] = useState<string[]>(() => read(key) ?? unlocked.map((s) => s.id))
  const fresh = unlocked.filter((s) => !seen.includes(s.id))
  // Give the action that earned it (say, a revealed answer) a moment on screen first.
  const [ready, setReady] = useState(false)
  const pending = fresh.length > 0
  const open = pending && ready
  useEffect(() => {
    if (!pending) return
    const timer = setTimeout(() => setReady(true), 3000)
    return () => clearTimeout(timer)
  }, [pending])

  useEffect(() => write(key, seen), [key, seen])
  useEffect(() => {
    if (!open) return
    play('unlock')
    navigator.vibrate?.([40, 60, 80])
  }, [open])

  const close = () => {
    setReady(false)
    setSeen([...new Set([...seen, ...unlocked.map((s) => s.id)])])
  }
  return (
    <Sheet open={open} onClose={close} title={t('seal.unlocked', { count: fresh.length })}>
      <ul className="flex flex-wrap justify-center gap-6 py-4">
        {fresh.map((s, i) => (
          <motion.li
            key={s.id}
            initial={{ scale: 2.2, opacity: 0, rotate: -14 }}
            animate={{ scale: 1, opacity: 1, rotate: -4 }}
            transition={{ type: 'spring', stiffness: 460, damping: 22, delay: 0.2 + i * 0.18 }}
            className="flex w-36 flex-col items-center text-center"
          >
            <Stamp seal={s} progress={1} size={112} />
            <span className="mt-2 font-display text-[16px] font-semibold leading-tight text-ink">{t(`seal.names.${s.id}`)}</span>
          </motion.li>
        ))}
      </ul>
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
        <Button
          variant="secondary"
          onClick={() => {
            close()
            navigate('/seals')
          }}
        >
          {t('seal.viewAll')}
        </Button>
        <Button onClick={close}>{t('common.close')}</Button>
      </div>
    </Sheet>
  )
}

/** Announces seals the moment real activity unlocks them. */
export function SealCelebration() {
  const { user } = useAuth()
  const { data } = useProgress()
  return user && data ? <Celebration key={user.id} userId={user.id} progress={data} /> : null
}
