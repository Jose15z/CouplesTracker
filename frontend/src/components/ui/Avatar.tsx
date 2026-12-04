const sizes = {
  xs: 'h-6 w-6 text-[12px]',
  sm: 'h-8 w-8 text-[15px]',
  md: 'h-10 w-10 text-[19px]',
  lg: 'h-14 w-14 text-[27px]',
  xl: 'h-20 w-20 text-[38px]',
} as const

interface AvatarProps {
  emoji?: string | null
  name: string
  size?: keyof typeof sizes
  /** Profile photo (object URL). Takes precedence over emoji/initial. */
  imageUrl?: string | null
  /** Soft halo, used on hero surfaces. */
  ring?: boolean
}

/** Photo if uploaded, else the emoji the person picked, else their initial. */
export function Avatar({ emoji, name, size = 'md', imageUrl, ring = false }: AvatarProps) {
  return (
    <div
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-accent-soft to-lavender-soft ${
        ring ? 'ring-4 ring-surface shadow-raised' : 'ring-1 ring-inset ring-border'
      } ${sizes[size]}`}
    >
      {imageUrl ? (
        <img src={imageUrl} alt="" className="h-full w-full object-cover" />
      ) : emoji ? (
        <span>{emoji}</span>
      ) : (
        <span className="font-display font-medium text-accent">{name.charAt(0).toUpperCase()}</span>
      )}
    </div>
  )
}
