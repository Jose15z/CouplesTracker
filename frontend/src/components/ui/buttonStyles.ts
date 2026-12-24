/** Button looks, shared so links styled as buttons match real buttons. */
export type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'soft'
export type Size = 'sm' | 'md' | 'lg'

export const buttonVariants: Record<Variant, string> = {
  primary:
    'bg-accent text-on-accent shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_3px_0_color-mix(in_srgb,var(--accent)_62%,black)] hover:brightness-110 active:shadow-[0_1px_0_color-mix(in_srgb,var(--accent)_62%,black)]',
  secondary:
    'border border-border-strong bg-surface text-ink shadow-[0_3px_0_var(--surface-3)] hover:bg-surface-2 active:shadow-[0_1px_0_var(--surface-3)]',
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
  'inline-flex items-center justify-center rounded-[var(--radius-control)] font-semibold whitespace-nowrap transition-[background-color,color,box-shadow,transform,filter] duration-100 active:translate-y-[2px] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:translate-y-0'

export function buttonClass(variant: Variant = 'primary', size: Size = 'md', extra = '') {
  return `${buttonBase} ${buttonVariants[variant]} ${buttonSizes[size]} ${extra}`
}

