import { ArrowDownLeft, ArrowUpRight, Pencil, RefreshCw, SlidersHorizontal } from 'lucide-react'
import type { Product } from '../../data/types'
import { Drawer } from '../ui/Overlay'
import { Button } from '../ui/Button'
import { ProductStatusBadge } from '../ui/Badge'
import { ProgressBar } from '../ui/ProgressBar'
import { productStatus } from '../../data/products'
import { useAppData } from '../../store/AppData'
import { formatCurrency, formatDateTime, formatNumber, relativeTime } from '../../lib/format'

export function ProductDetailDrawer({
  product,
  onClose,
  onEdit,
  onAdjust,
}: {
  product: Product | null
  onClose: () => void
  onEdit: (product: Product) => void
  onAdjust: (product: Product) => void
}) {
  const { movements } = useAppData()
  const status = product ? productStatus(product.quantity, product.reorderLevel) : 'In Stock'
  const margin = product && product.price > 0 ? (((product.price - product.cost) / product.price) * 100).toFixed(1) : '0.0'
  const history = product ? movements.filter((movement) => movement.productId === product.id).slice(0, 4) : []
  const stockPercent = product
    ? Math.min(100, (product.quantity / Math.max(1, product.reorderLevel * 3)) * 100)
    : 0

  return (
    <Drawer
      open={Boolean(product)}
      onClose={onClose}
      title="Product details"
      description={product?.sku}
      footer={
        product ? (
          <div className="flex gap-2">
            <Button variant="secondary" className="flex-1" onClick={() => onEdit(product)}>
              <Pencil className="h-4 w-4" />
              Edit product
            </Button>
            <Button className="flex-1" onClick={() => onAdjust(product)}>
              <SlidersHorizontal className="h-4 w-4" />
              Adjust stock
            </Button>
          </div>
        ) : undefined
      }
    >
      {product ? (
        <div className="space-y-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-canvas px-2 py-0.5 text-xs font-medium text-ink-muted ring-1 ring-inset ring-line">
                {product.category}
              </span>
              <ProductStatusBadge status={status} />
            </div>
            <h3 className="mt-2 text-lg font-semibold tracking-tight text-ink">{product.name}</h3>
            <p className="mt-0.5 text-xs text-ink-muted">SKU {product.sku}</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-line px-3.5 py-3">
              <p className="text-[11px] uppercase tracking-wide text-ink-muted">Selling price</p>
              <p className="mt-1 text-base font-semibold text-ink tabular-nums">{formatCurrency(product.price)}</p>
            </div>
            <div className="rounded-lg border border-line px-3.5 py-3">
              <p className="text-[11px] uppercase tracking-wide text-ink-muted">Cost price</p>
              <p className="mt-1 text-base font-semibold text-ink tabular-nums">{formatCurrency(product.cost)}</p>
            </div>
            <div className="rounded-lg border border-line px-3.5 py-3">
              <p className="text-[11px] uppercase tracking-wide text-ink-muted">Margin</p>
              <p className="mt-1 text-base font-semibold text-success-dark tabular-nums">{margin}%</p>
            </div>
            <div className="rounded-lg border border-line px-3.5 py-3">
              <p className="text-[11px] uppercase tracking-wide text-ink-muted">Reorder level</p>
              <p className="mt-1 text-base font-semibold text-ink tabular-nums">{formatNumber(product.reorderLevel)}</p>
            </div>
          </div>

          <div className="rounded-lg border border-line px-3.5 py-3.5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[11px] uppercase tracking-wide text-ink-muted">Stock on hand</p>
              <ProductStatusBadge status={status} />
            </div>
            <p className="mt-1 text-2xl font-semibold tracking-tight text-ink tabular-nums">
              {formatNumber(product.quantity)}{' '}
              <span className="text-sm font-normal text-ink-muted">units</span>
            </p>
            <ProgressBar
              className="mt-2.5"
              value={stockPercent}
              tone={status === 'Out of Stock' ? 'danger' : status === 'Low Stock' ? 'warning' : 'success'}
            />
            <p className="mt-1.5 text-[11px] text-ink-muted">
              {product.quantity <= product.reorderLevel
                ? `At or below the reorder level of ${product.reorderLevel} units.`
                : `${formatNumber(product.quantity - product.reorderLevel)} units above the reorder level.`}
            </p>
          </div>

          {product.variants?.length ? (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-muted">Variants</p>
              <ul className="divide-y divide-line rounded-lg border border-line">
                {product.variants.map((variant) => (
                  <li key={variant.id} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                    <span className="text-[13px] text-ink">{variant.label}</span>
                    <span className="text-[13px] font-medium text-ink tabular-nums">{formatNumber(variant.quantity)} units</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <dl className="space-y-2 rounded-lg bg-canvas/70 px-3.5 py-3 text-[13px]">
            <div className="flex justify-between gap-3">
              <dt className="text-ink-muted">Supplier</dt>
              <dd className="font-medium text-ink">{product.supplier}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-muted">Last updated</dt>
              <dd className="font-medium text-ink">{formatDateTime(product.updatedAt)}</dd>
            </div>
          </dl>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Recent movements</p>
              <span className="text-[11px] text-ink-faint">{history.length} shown</span>
            </div>
            {history.length === 0 ? (
              <p className="rounded-lg border border-dashed border-line px-3.5 py-4 text-xs text-ink-muted">
                No stock movements recorded for this product yet.
              </p>
            ) : (
              <ul className="divide-y divide-line rounded-lg border border-line">
                {history.map((movement) => {
                  const Icon = movement.type === 'IN' ? ArrowDownLeft : movement.type === 'OUT' ? ArrowUpRight : RefreshCw
                  const tone =
                    movement.type === 'IN' ? 'text-success' : movement.type === 'OUT' ? 'text-warning' : 'text-brand'
                  return (
                    <li key={movement.id} className="flex items-center gap-2.5 px-3.5 py-2.5">
                      <Icon className={`h-4 w-4 shrink-0 ${tone}`} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] text-ink">
                          {movement.type === 'IN' ? '+' : movement.type === 'OUT' ? '−' : 'Set to '}
                          {formatNumber(movement.quantity)} units
                        </p>
                        <p className="truncate text-[11px] text-ink-muted">
                          {movement.user} · {movement.notes}
                        </p>
                      </div>
                      <span className="shrink-0 text-[11px] text-ink-faint">{relativeTime(movement.date)}</span>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </div>
      ) : null}
    </Drawer>
  )
}
