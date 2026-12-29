import type { ReactNode } from 'react'
import { cn } from '../../lib/format'
import type { MemberStatus, PaymentMethod, ProductStatus, SaleStatus } from '../../data/types'

type Tone = 'neutral' | 'brand' | 'teal' | 'success' | 'warning' | 'danger'

const TONES: Record<Tone, string> = {
  neutral: 'bg-canvas text-ink-muted ring-line',
  brand: 'bg-brand-50 text-brand-700 ring-brand-100',
  teal: 'bg-teal-50 text-teal-700 ring-teal-100',
  success: 'bg-success-light text-success-dark ring-success/20',
  warning: 'bg-warning-light text-warning-dark ring-warning/20',
  danger: 'bg-danger-light text-danger-dark ring-danger/20',
}

const DOTS: Record<Tone, string> = {
  neutral: 'bg-ink-faint',
  brand: 'bg-brand',
  teal: 'bg-teal',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
}

export function Badge({
  children,
  tone = 'neutral',
  dot = false,
  className,
}: {
  children: ReactNode
  tone?: Tone
  dot?: boolean
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset',
        TONES[tone],
        className,
      )}
    >
      {dot ? <span className={cn('h-1.5 w-1.5 rounded-full', DOTS[tone])} /> : null}
      {children}
    </span>
  )
}

const PRODUCT_TONES: Record<ProductStatus, Tone> = {
  'In Stock': 'success',
  'Low Stock': 'warning',
  'Out of Stock': 'danger',
}

export function ProductStatusBadge({ status }: { status: ProductStatus }) {
  return (
    <Badge tone={PRODUCT_TONES[status]} dot>
      {status}
    </Badge>
  )
}

const SALE_TONES: Record<SaleStatus, Tone> = {
  Paid: 'success',
  Pending: 'warning',
  Refunded: 'neutral',
}

export function SaleStatusBadge({ status }: { status: SaleStatus }) {
  return (
    <Badge tone={SALE_TONES[status]} dot>
      {status}
    </Badge>
  )
}

const MEMBER_TONES: Record<MemberStatus, Tone> = {
  Active: 'success',
  Invited: 'brand',
  Suspended: 'danger',
}

export function MemberStatusBadge({ status }: { status: MemberStatus }) {
  return (
    <Badge tone={MEMBER_TONES[status]} dot>
      {status}
    </Badge>
  )
}

const ROLE_TONES: Record<string, Tone> = {
  OWNER: 'brand',
  ADMIN: 'teal',
  ACCOUNTANT: 'warning',
  STAFF: 'neutral',
}

export function RoleBadge({ role }: { role: string }) {
  return <Badge tone={ROLE_TONES[role] ?? 'neutral'}>{role.charAt(0) + role.slice(1).toLowerCase()}</Badge>
}

export function MethodBadge({ method }: { method: PaymentMethod }) {
  return <Badge tone="neutral">{method}</Badge>
}
