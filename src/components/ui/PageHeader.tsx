import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { cn } from '../../lib/format'

export function PageHeader({
  title,
  description,
  actions,
  eyebrow,
}: {
  title: string
  description?: string
  actions?: ReactNode
  eyebrow?: ReactNode
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        {eyebrow ? <div className="mb-1.5">{eyebrow}</div> : null}
        <h1 className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">{title}</h1>
        {description ? <p className="mt-1 text-sm text-ink-muted">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  )
}

export function StatCard({
  label,
  value,
  icon: Icon,
  trend,
  hint,
  tone = 'brand',
}: {
  label: string
  value: string
  icon: LucideIcon
  trend?: { value: string; direction: 'up' | 'down'; positive?: boolean }
  hint?: string
  tone?: 'brand' | 'teal' | 'warning' | 'danger'
}) {
  const tones = {
    brand: 'bg-brand-50 text-brand',
    teal: 'bg-teal-50 text-teal-700',
    warning: 'bg-warning-light text-warning',
    danger: 'bg-danger-light text-danger',
  }
  return (
    <div className="rounded-xl border border-line bg-surface p-5 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] font-medium text-ink-muted">{label}</p>
        <span className={cn('flex h-9 w-9 items-center justify-center rounded-lg', tones[tone])}>
          <Icon className="h-[18px] w-[18px]" />
        </span>
      </div>
      <p className="mt-2.5 text-2xl font-semibold tracking-tight text-ink tabular-nums">{value}</p>
      <div className="mt-2 flex items-center gap-2 text-xs">
        {trend ? (
          <span
            className={cn(
              'inline-flex items-center gap-0.5 font-medium',
              trend.positive === false ? 'text-danger' : 'text-success-dark',
            )}
          >
            {trend.direction === 'up' ? (
              <ArrowUpRight className="h-3.5 w-3.5" />
            ) : (
              <ArrowDownRight className="h-3.5 w-3.5" />
            )}
            {trend.value}
          </span>
        ) : null}
        {hint ? <span className="text-ink-muted">{hint}</span> : null}
      </div>
    </div>
  )
}
