import { useEffect, useState } from 'react'
import { ArrowDownLeft, ArrowUpRight, RefreshCw } from 'lucide-react'
import type { MovementType } from '../../data/types'
import { Modal } from '../ui/Overlay'
import { Button } from '../ui/Button'
import { Input, Select, Textarea } from '../ui/Field'
import { Tabs } from '../ui/Tabs'
import { useAppData } from '../../store/AppData'
import { useAuth } from '../../lib/auth'
import { useToast } from '../ui/Toast'
import { formatNumber } from '../../lib/format'

const TYPES: { value: MovementType; label: string }[] = [
  { value: 'IN', label: 'Stock in' },
  { value: 'OUT', label: 'Stock out' },
  { value: 'ADJUSTMENT', label: 'Adjustment' },
]

export function StockAdjustModal({
  open,
  onClose,
  productId,
  allowProductSelect = false,
}: {
  open: boolean
  onClose: () => void
  productId?: string
  allowProductSelect?: boolean
}) {
  const { products, adjustStock } = useAppData()
  const { user } = useAuth()
  const { toast } = useToast()

  const [selectedId, setSelectedId] = useState(productId ?? products[0]?.id ?? '')
  const [type, setType] = useState<MovementType>('IN')
  const [quantity, setQuantity] = useState('')
  const [note, setNote] = useState('')
  const [errors, setErrors] = useState<{ product?: string; quantity?: string }>({})

  useEffect(() => {
    if (!open) return
    setSelectedId(productId ?? products[0]?.id ?? '')
    setType('IN')
    setQuantity('')
    setNote('')
    setErrors({})
  }, [open, productId, products])

  const product = products.find((item) => item.id === selectedId)

  const handleSubmit = () => {
    const nextErrors: typeof errors = {}
    if (!selectedId) nextErrors.product = 'Select a product.'
    const amount = Number(quantity)
    if (!quantity.trim() || Number.isNaN(amount) || !Number.isInteger(amount) || amount <= 0) {
      nextErrors.quantity = 'Enter a whole number greater than 0.'
    } else if (type === 'OUT' && product && amount > product.quantity) {
      nextErrors.quantity = `Only ${product.quantity} units available.`
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0 || !product) return

    adjustStock({
      productId: product.id,
      type,
      quantity: amount,
      note: note.trim(),
      user: user?.name ?? 'Team member',
    })
    toast({
      title: 'Stock updated',
      description:
        type === 'IN'
          ? `${formatNumber(amount)} units added to ${product.name}.`
          : type === 'OUT'
            ? `${formatNumber(amount)} units removed from ${product.name}.`
            : `${product.name} stock set to ${formatNumber(amount)} units.`,
    })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Adjust stock"
      description="Record a stock addition, reduction or count correction."
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>Save movement</Button>
        </div>
      }
    >
      <div className="space-y-4">
        {allowProductSelect ? (
          <Select
            label="Product"
            value={selectedId}
            onChange={(event) => setSelectedId(event.target.value)}
            error={errors.product}
          >
            {products.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} · {item.sku}
              </option>
            ))}
          </Select>
        ) : (
          <div className="rounded-lg border border-line bg-canvas/70 px-3.5 py-3">
            <p className="text-[13px] font-semibold text-ink">{product?.name}</p>
            <p className="mt-0.5 text-xs text-ink-muted">
              {product?.sku} · {formatNumber(product?.quantity ?? 0)} units currently in stock
            </p>
          </div>
        )}

        <div>
          <p className="mb-1.5 text-[13px] font-medium text-ink">Movement type</p>
          <Tabs items={TYPES} value={type} onChange={setType} className="w-full" />
        </div>

        <Input
          label={type === 'ADJUSTMENT' ? 'New stock count' : 'Quantity'}
          type="number"
          min="1"
          step="1"
          inputMode="numeric"
          placeholder="0"
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
          error={errors.quantity}
          hint={
            product
              ? type === 'IN'
                ? `After saving: ${formatNumber(product.quantity + (Number(quantity) || 0))} units`
                : type === 'OUT'
                  ? `Available: ${formatNumber(product.quantity)} units`
                  : 'The on-hand count will be replaced with this value.'
              : undefined
          }
        />

        <Textarea
          label="Note"
          placeholder="Reason for this movement, supplier, or reference…"
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />

        <div className="flex items-center gap-2 rounded-lg bg-brand-50/60 px-3 py-2 text-[11px] text-brand-700">
          {type === 'IN' ? (
            <ArrowDownLeft className="h-3.5 w-3.5" />
          ) : type === 'OUT' ? (
            <ArrowUpRight className="h-3.5 w-3.5" />
          ) : (
            <RefreshCw className="h-3.5 w-3.5" />
          )}
          This is a frontend demo — the movement is saved locally for this session.
        </div>
      </div>
    </Modal>
  )
}
