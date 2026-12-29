import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import type { PaymentMethod, SaleStatus } from '../../data/types'
import { Modal } from '../ui/Overlay'
import { Button } from '../ui/Button'
import { Input, Select } from '../ui/Field'
import { useAppData } from '../../store/AppData'
import { useToast } from '../ui/Toast'
import { formatCurrency, formatNumber, newId } from '../../lib/format'

interface Line {
  id: string
  productId: string
  quantity: string
}

const newLine = (productId: string): Line => ({ id: newId('line'), productId, quantity: '1' })

export function SaleFormModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { products, addSale } = useAppData()
  const { toast } = useToast()
  const [customer, setCustomer] = useState('')
  const [method, setMethod] = useState<PaymentMethod>('Cash')
  const [status, setStatus] = useState<SaleStatus>('Paid')
  const [lines, setLines] = useState<Line[]>([])
  const [errors, setErrors] = useState<{ customer?: string; lines?: string; form?: string }>({})

  useEffect(() => {
    if (!open) return
    setCustomer('')
    setMethod('Cash')
    setStatus('Paid')
    setLines(products.length ? [newLine(products[0].id)] : [])
    setErrors({})
  }, [open, products])

  const updateLine = (id: string, patch: Partial<Line>) => {
    setLines((current) => current.map((line) => (line.id === id ? { ...line, ...patch } : line)))
  }

  const total = lines.reduce((sum, line) => {
    const product = products.find((item) => item.id === line.productId)
    return sum + (product ? product.price * (Number(line.quantity) || 0) : 0)
  }, 0)

  const handleSubmit = () => {
    const nextErrors: typeof errors = {}
    if (!customer.trim()) nextErrors.customer = 'Enter a customer name or use Walk-in Customer.'
    if (lines.length === 0) nextErrors.lines = 'Add at least one product to the sale.'

    const requested = new Map<string, number>()
    for (const line of lines) {
      const quantity = Number(line.quantity)
      if (!line.quantity.trim() || Number.isNaN(quantity) || !Number.isInteger(quantity) || quantity <= 0) {
        nextErrors.lines = 'Every line needs a whole quantity above 0.'
        break
      }
      requested.set(line.productId, (requested.get(line.productId) ?? 0) + quantity)
    }
    if (!nextErrors.lines) {
      for (const [productId, quantity] of requested) {
        const product = products.find((item) => item.id === productId)
        if (!product) continue
        if (quantity > product.quantity) {
          nextErrors.lines = `Only ${formatNumber(product.quantity)} units of ${product.name} are available.`
          break
        }
      }
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const items = lines.map((line) => {
      const product = products.find((item) => item.id === line.productId)
      return {
        productId: line.productId,
        name: product?.name ?? 'Unknown product',
        quantity: Number(line.quantity),
        price: product?.price ?? 0,
      }
    })

    const sale = addSale({
      customer: customer.trim() || 'Walk-in Customer',
      items,
      method,
      status,
    })
    toast({
      title: 'Sale recorded',
      description: `${sale.reference} · ${formatCurrency(sale.amount)} · ${status.toLowerCase()}`,
    })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Record a new sale"
      description="Add products, set payment details and save the sale."
      size="lg"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-wide text-ink-muted">Total</p>
            <p className="text-lg font-semibold text-ink tabular-nums">{formatCurrency(total)}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>Save sale</Button>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Customer"
            placeholder="Walk-in Customer"
            value={customer}
            onChange={(event) => setCustomer(event.target.value)}
            error={errors.customer}
          />
          <Select label="Payment method" value={method} onChange={(event) => setMethod(event.target.value as PaymentMethod)}>
            <option value="Cash">Cash</option>
            <option value="Transfer">Transfer</option>
            <option value="POS">POS</option>
          </Select>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-[13px] font-medium text-ink">Items sold</p>
            <Button
              variant="secondary"
              size="sm"
              type="button"
              onClick={() => setLines((current) => [...current, newLine(products[0]?.id ?? '')])}
              disabled={products.length === 0}
            >
              <Plus className="h-3.5 w-3.5" />
              Add item
            </Button>
          </div>

          <div className="space-y-2">
            {lines.map((line) => {
              const product = products.find((item) => item.id === line.productId)
              return (
                <div key={line.id} className="rounded-lg border border-line p-2.5">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <select
                      aria-label="Product"
                      value={line.productId}
                      onChange={(event) => updateLine(line.id, { productId: event.target.value })}
                      className="h-9 w-full rounded-lg border border-line bg-surface px-2.5 text-[13px] text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
                    >
                      {products.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name} · {formatNumber(item.quantity)} in stock
                        </option>
                      ))}
                    </select>
                    <div className="flex items-center gap-2">
                      <input
                        aria-label="Quantity"
                        type="number"
                        min="1"
                        value={line.quantity}
                        onChange={(event) => updateLine(line.id, { quantity: event.target.value })}
                        className="h-9 w-20 rounded-lg border border-line px-2.5 text-[13px] tabular-nums text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
                      />
                      <span className="w-24 text-right text-[13px] font-medium text-ink tabular-nums">
                        {formatCurrency((product?.price ?? 0) * (Number(line.quantity) || 0))}
                      </span>
                      <button
                        type="button"
                        onClick={() => setLines((current) => current.filter((item) => item.id !== line.id))}
                        aria-label="Remove item"
                        disabled={lines.length === 1}
                        className="rounded-md p-1.5 text-ink-faint transition hover:bg-danger-light hover:text-danger disabled:opacity-40"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
          {errors.lines ? <p className="mt-1.5 text-xs font-medium text-danger">{errors.lines}</p> : null}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Payment status" value={status} onChange={(event) => setStatus(event.target.value as SaleStatus)}>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
            <option value="Refunded">Refunded</option>
          </Select>
          <div className="rounded-lg bg-canvas/70 px-3.5 py-2.5">
            <p className="text-[11px] uppercase tracking-wide text-ink-muted">Sale reference</p>
            <p className="mt-0.5 text-[13px] font-semibold text-ink">Assigned automatically</p>
          </div>
        </div>
      </div>
    </Modal>
  )
}
