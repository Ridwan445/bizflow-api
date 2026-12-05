import { cn } from '../../lib/format'

export function ProgressBar({
  value,
  tone = 'brand',
  className,
}: {
  value: number
  tone?: 'brand' | 'teal' | 'warning' | 'danger' | 'success'
  className?: string
}) {
  const tones = {
    brand: 'bg-brand',
    teal: 'bg-teal',
    warning: 'bg-warning',
    danger: 'bg-danger',
    success: 'bg-success',
  }
  return (
    <div className={cn('h-1.5 w-full overflow-hidden rounded-full bg-line', className)} role="presentation">
      <div
        className={cn('h-full rounded-full transition-all', tones[tone])}
        style={{ width: `${Math.min(100, Math.max(2, value))}%` }}
      />
    </div>
  )
}
