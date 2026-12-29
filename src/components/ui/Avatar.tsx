import { cn, initials } from '../../lib/format'

const PALETTE = [
  'bg-brand-50 text-brand-700',
  'bg-teal-50 text-teal-700',
  'bg-warning-light text-warning-dark',
  'bg-brand-100 text-brand-800',
  'bg-success-light text-success-dark',
]

function toneFor(name: string) {
  let hash = 0
  for (let i = 0; i < name.length; i += 1) hash = (hash * 31 + name.charCodeAt(i)) % 997
  return PALETTE[hash % PALETTE.length]
}

export function Avatar({ name, size = 'md', className }: { name: string; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const sizes = {
    sm: 'h-7 w-7 text-[10px]',
    md: 'h-9 w-9 text-xs',
    lg: 'h-11 w-11 text-sm',
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full font-semibold ring-1 ring-inset ring-black/5',
        sizes[size],
        toneFor(name),
        className,
      )}
    >
      {initials(name)}
    </span>
  )
}
