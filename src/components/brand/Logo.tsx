import { cn } from '../../lib/format'

export function LogoMark({ size = 36, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      role="img"
      aria-label="BizFlow logo"
      className={cn('shrink-0', className)}
    >
      <rect width="40" height="40" rx="9" fill="#465BFA" />
      <rect x="11" y="23" width="5" height="8" rx="1.5" fill="#FFFFFF" opacity="0.9" />
      <rect x="17.5" y="18" width="5" height="13" rx="1.5" fill="#FFFFFF" />
      <rect x="24" y="12" width="5" height="19" rx="1.5" fill="#7DE6E6" />
    </svg>
  )
}

export function Logo({
  size = 34,
  variant = 'default',
  className,
}: {
  size?: number
  variant?: 'default' | 'light'
  className?: string
}) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark size={size} />
      <span
        className={cn(
          'text-[19px] font-semibold tracking-[-0.02em]',
          variant === 'light' ? 'text-white' : 'text-ink',
        )}
      >
        Biz<span className={variant === 'light' ? 'text-white/70' : 'text-brand'}>Flow</span>
      </span>
    </span>
  )
}
