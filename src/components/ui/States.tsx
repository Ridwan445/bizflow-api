import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../../lib/format'

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon
  title: string
  description?: string
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex flex-col items-center justify-center px-6 py-14 text-center', className)}>
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-canvas text-ink-faint ring-1 ring-line">
        <Icon className="h-5 w-5" />
      </div>
      <p className="mt-3 text-sm font-semibold text-ink">{title}</p>
      {description ? <p className="mt-1 max-w-sm text-xs leading-relaxed text-ink-muted">{description}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  )
}

export function TableSkeleton({ rows = 5, columns = 5 }: { rows?: number; columns?: number }) {
  return (
    <div className="w-full overflow-hidden" aria-label="Loading data" role="status">
      <div className="flex gap-4 border-b border-line bg-canvas/60 px-4 py-3">
        {Array.from({ length: columns }).map((_, index) => (
          <div key={index} className="h-2.5 flex-1 animate-pulse rounded bg-line" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, row) => (
        <div key={row} className="flex gap-4 border-b border-line px-4 py-4 last:border-0">
          {Array.from({ length: columns }).map((_, column) => (
            <div
              key={column}
              className="h-3 flex-1 animate-pulse rounded bg-line/80"
              style={{ animationDelay: `${(row * columns + column) * 40}ms` }}
            />
          ))}
        </div>
      ))}
    </div>
  )
}

export function CardSkeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-xl border border-line bg-surface', className)} />
}
