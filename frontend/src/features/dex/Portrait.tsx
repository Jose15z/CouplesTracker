import { play } from '../../lib/feedback'
import { useEffect } from 'react'

interface PortraitProps {
  emoji: string | null
  name: string
  size?: 'md' | 'lg'
  /** Sweep a scan line over the subject once, when it mounts. */
  scan?: boolean
  dimmed?: boolean
}

/** The subject of an entry inside the viewfinder. */
export function Portrait({ emoji, name, size = 'md', scan = false, dimmed = false }: PortraitProps) {
  useEffect(() => {
    if (scan) play('scan')
  }, [scan])
  return (
    <div
      aria-hidden="true"
      className={`hero-surface brackets flex items-center justify-center overflow-hidden ${
        size === 'lg' ? 'h-52 text-[104px] md:h-64 md:text-[128px]' : 'h-32 text-[60px]'
      } ${dimmed ? 'opacity-60 grayscale' : ''}`}
    >
      {emoji ? (
        <span className="leading-none">{emoji}</span>
      ) : (
        <span className="font-display font-bold leading-none text-accent">{name.charAt(0).toUpperCase()}</span>
      )}
      {scan && <span className="scan-line" />}
    </div>
  )
}
