import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Download, Share2 } from 'lucide-react'
import { Sheet } from '../../components/ui/Sheet'
import { Switch } from '../../components/ui/Switch'
import { Button } from '../../components/ui/Button'
import { useToast } from '../../components/ui/Toast'
import { formatDuration } from '../../lib/dates'
import type { Partner } from '../../lib/types'
import { drawShareCard } from './shareCard'

function ShareCardBody({ partner, number }: { partner: Partner; number: string }) {
  const { t } = useTranslation()
  const toast = useToast()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  // The other person's name stays off the image unless the sharer adds it.
  const [showName, setShowName] = useState(false)
  const rel = partner.relationship
  const canShareFiles =
    typeof navigator.canShare === 'function' &&
    navigator.canShare({ files: [new File([''], 'x.png', { type: 'image/png' })] })

  const name = showName ? (partner.nickname ?? partner.name) : t('dex.share.anonymous')
  const type = rel ? t(`relationshipType.${rel.type}`) : ''
  const duration = rel?.duration ? formatDuration(rel.duration) : null
  const days = rel?.duration ? `${rel.duration.totalDays} ${t('ui.hero.days', { count: rel.duration.totalDays })}` : null
  useEffect(() => {
    if (canvasRef.current) {
      void drawShareCard(canvasRef.current, { number, emoji: partner.avatarEmoji, name, type, duration, days })
    }
  }, [number, partner.avatarEmoji, name, type, duration, days])

  const toFile = () =>
    new Promise<File>((resolve, reject) =>
      canvasRef.current?.toBlob(
        (blob) => (blob ? resolve(new File([blob], 'couples-tracker.png', { type: 'image/png' })) : reject(new Error('no image'))),
        'image/png',
      ),
    )
  const share = async () => {
    try {
      await navigator.share({ files: [await toFile()] })
    } catch (err) {
      // Closing the system share sheet is not an error.
      if (!(err instanceof DOMException && err.name === 'AbortError')) toast(t('common.error'), 'error')
    }
  }
  const download = async () => {
    try {
      const url = URL.createObjectURL(await toFile())
      const a = document.createElement('a')
      a.href = url
      a.download = 'couples-tracker.png'
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      toast(t('common.error'), 'error')
    }
  }

  return (
    <div>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={[name, type, duration].filter(Boolean).join(', ')}
        className="mx-auto aspect-[4/5] max-h-[46dvh] rounded-[12px] border border-border-strong"
      />
      <div className="mt-3">
        <Switch checked={showName} onChange={setShowName} label={t('dex.share.showName')} description={t('dex.share.showNameHint')} />
      </div>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:justify-end">
        <Button variant={canShareFiles ? 'secondary' : 'primary'} icon={<Download size={16} />} onClick={download}>
          {t('dex.share.download')}
        </Button>
        {canShareFiles && (
          <Button icon={<Share2 size={16} />} onClick={share}>
            {t('dex.share.action')}
          </Button>
        )}
      </div>
    </div>
  )
}

export function ShareCardSheet({ open, onClose, ...rest }: { open: boolean; onClose: () => void; partner: Partner; number: string }) {
  const { t } = useTranslation()
  return (
    <Sheet open={open} onClose={onClose} title={t('dex.share.title')} description={t('dex.share.hint')}>
      <ShareCardBody {...rest} />
    </Sheet>
  )
}
