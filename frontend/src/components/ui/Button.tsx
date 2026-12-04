import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'soft'
type Size = 'sm' | 'md' | 'lg'

/** Shared look so links styled as buttons stay identical to real buttons. */
export const buttonVariants: Record<Variant, string> = {
  primary:
    'bg-accent text-on-accent shadow-[inset_0_1px_0_rgb(255_255_255/0.16),0_1px_2px_rgb(64_34_46/0.16),0_6px_16px_-8px_var(--accent)] hover:bg-accent-strong disabled:hover:bg-accent',
  secondary:
    'border border-border-strong bg-surface text-ink shadow-card hover:bg-surface-2',
  ghost: 'text-ink-2 hover:bg-surface-2 hover:text-ink',
  danger: 'border border-danger/30 bg-surface text-danger hover:bg-danger-soft',
  soft: 'bg-accent-soft text-accent hover:bg-blush',
}

export const buttonSizes: Record<Size, string> = {
  sm: 'h-9 px-3 text-[13px] gap-1.5',
  md: 'h-10 px-4 text-[14px] gap-2',
  lg: 'h-12 px-5 text-[15px] gap-2',
}

export const buttonBase =
  'inline-flex items-center justify-center rounded-[var(--radius-control)] font-medium whitespace-nowrap transition-[background-color,color,box-shadow,transform] duration-200 ease-[var(--ease-out-soft)] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100'

export function buttonClass(variant: Variant = 'primary', size: Size = 'md', extra = '') {
  return `${buttonBase} ${buttonVariants[variant]} ${buttonSizes[size]} ${extra}`
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  icon?: ReactNode
}

export function Button({
  variant = 'primary',
  size = 'md',
  icon,
  className = '',
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button type={type} className={buttonClass(variant, size, className)} {...props}>
      {icon}
      {children}
    </button>
  )
}
