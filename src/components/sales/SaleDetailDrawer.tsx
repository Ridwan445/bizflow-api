import type { Sale } from '../../data/types'
import { Drawer } from '../ui/Overlay'
import { Button } from '../ui/Button'
import { MethodBadge, SaleStatusBadge } from '../ui/Badge'
import { formatCurrency, formatDateTime } from '../../lib/format'

export function SaleDetailDrawer({ sale, onClose }: { sale: Sale | null; onClose: () => void }) {
  return (
    <Drawer
      open={Boolean(sale)}
      onClose={onClose}
      title="Sale details"
      description={sale?.reference}
      footer={
        <Button variant="secondary" className="w-full" onClick={onClose}>
          Close
        </Button>
      }
    >
      {sale ? (
        <div className="space-y-5">
          <div className="rounded-lg border border-line px-3.5 py-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-mono text-sm font-semibold text-ink">{sale.reference}</p>
                <p className="mt-0.5 text-xs text-ink-muted">{formatDateTime(sale.date)}</p>
              </div>
              <SaleStatusBadge status={sale.status} />
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-line pt-2.5 text-[13px]">
              <span className="text-ink-muted">Customer</span>
              <span className="font-medium text-ink">{sale.customer}</span>
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[13px]">
              <span className="text-ink-muted">Payment</span>
              <MethodBadge method={sale.method} />
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-muted">Items sold</p>
            <ul className="divide-y divide-line rounded-lg border border-line">
              {sale.items.map((item) => (
                <li key={`${sale.id}-${item.productId}`} className="px-3.5 py-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[13px] font-medium text-ink">{item.name}</p>
                    <p className="text-[13px] font-semibold text-ink tabular-nums">
                      {formatCurrency(item.price * item.quantity)}
                    </p>
                  </div>
                  <p className="mt-0.5 text-[11px] text-ink-muted">
                    {item.quantity} × {formatCurrency(item.price)}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg bg-canvas/70 px-3.5 py-3">
            <div className="flex items-center justify-between text-[13px] text-ink-muted">
              <span>Items</span>
              <span className="tabular-nums">{sale.items.reduce((sum, item) => sum + item.quantity, 0)}</span>
            </div>
            <div className="mt-1.5 flex items-center justify-between text-base font-semibold text-ink">
              <span>Total</span>
              <span className="tabular-nums">{formatCurrency(sale.amount)}</span>
            </div>
          </div>

          <p className="rounded-lg border border-dashed border-line px-3.5 py-3 text-[11px] leading-relaxed text-ink-muted">
            Demo data — this sale is stored in the browser only and is not synced to a backend.
          </p>
        </div>
      ) : null}
    </Drawer>
  )
}
