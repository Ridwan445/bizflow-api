import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import type { Product } from '../../data/types'
import { CATEGORIES } from '../../data/products'
import { Modal } from '../ui/Overlay'
import { Button } from '../ui/Button'
import { Input, Select } from '../ui/Field'
import { useAppData } from '../../store/AppData'
import { useToast } from '../ui/Toast'
import { newId } from '../../lib/format'

interface VariantField {
  id: string
  label: string
  quantity: string
}

interface FormState {
  name: string
  sku: string
  category: string
  price: string
  cost: string
  quantity: string
  reorderLevel: string
  supplier: string
  variants: VariantField[]
}

const emptyForm: FormState = {
  name: '',
  sku: '',
  category: CATEGORIES[0],
  price: '',
  cost: '',
  quantity: '',
  reorderLevel: '',
  supplier: '',
  variants: [],
}

export function ProductFormModal({
  open,
  onClose,
  product,
}: {
  open: boolean
  onClose: () => void
  product?: Product | null
}) {
  const { products, addProduct, updateProduct } = useAppData()
  const { toast } = useToast()
  const [form, setForm] = useState<FormState>(emptyForm)
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({})

  useEffect(() => {
    if (!open) return
    setErrors({})
    if (product) {
      setForm({
        name: product.name,
        sku: product.sku,
        category: product.category,
        price: String(product.price),
        cost: String(product.cost),
        quantity: String(product.quantity),
        reorderLevel: String(product.reorderLevel),
        supplier: product.supplier,
        variants: (product.variants ?? []).map((variant) => ({
          id: variant.id,
          label: variant.label,
          quantity: String(variant.quantity),
        })),
      })
    } else {
      setForm(emptyForm)
    }
  }, [open, product])

  const updateField = (field: keyof FormState, value: string) => {
    setForm((current) => ({ ...current, [field]: value }))
  }

  const addVariant = () => {
    setForm((current) => ({
      ...current,
      variants: [...current.variants, { id: newId('var'), label: '', quantity: '0' }],
    }))
  }

  const updateVariant = (id: string, field: 'label' | 'quantity', value: string) => {
    setForm((current) => ({
      ...current,
      variants: current.variants.map((variant) => (variant.id === id ? { ...variant, [field]: value } : variant)),
    }))
  }

  const removeVariant = (id: string) => {
    setForm((current) => ({ ...current, variants: current.variants.filter((variant) => variant.id !== id) }))
  }

  const handleSubmit = () => {
    const nextErrors: Partial<Record<keyof FormState, string>> = {}
    if (!form.name.trim()) nextErrors.name = 'Enter the product name.'
    if (!form.sku.trim()) nextErrors.sku = 'Enter a SKU.'
    else if (products.some((item) => item.sku.toLowerCase() === form.sku.trim().toLowerCase() && item.id !== product?.id)) {
      nextErrors.sku = 'That SKU is already used by another product.'
    }

    const price = Number(form.price)
    if (!form.price.trim() || Number.isNaN(price) || price <= 0) nextErrors.price = 'Enter a selling price above 0.'
    const cost = Number(form.cost)
    if (!form.cost.trim() || Number.isNaN(cost) || cost < 0) nextErrors.cost = 'Enter a valid cost price.'
    const quantity = Number(form.quantity)
    if (!form.quantity.trim() || Number.isNaN(quantity) || !Number.isInteger(quantity) || quantity < 0) {
      nextErrors.quantity = 'Enter a whole number of 0 or more.'
    }
    const reorderLevel = Number(form.reorderLevel)
    if (!form.reorderLevel.trim() || Number.isNaN(reorderLevel) || !Number.isInteger(reorderLevel) || reorderLevel < 0) {
      nextErrors.reorderLevel = 'Enter a whole number of 0 or more.'
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const input = {
      name: form.name.trim(),
      sku: form.sku.trim().toUpperCase(),
      category: form.category,
      price,
      cost,
      quantity,
      reorderLevel,
      supplier: form.supplier.trim() || 'Unassigned',
      variants: form.variants
        .filter((variant) => variant.label.trim())
        .map((variant) => ({ id: variant.id, label: variant.label.trim(), quantity: Number(variant.quantity) || 0 })),
    }

    if (product) {
      updateProduct(product.id, input)
      toast({ title: 'Product updated', description: `${input.name} has been saved.` })
    } else {
      addProduct(input)
      toast({ title: 'Product created', description: `${input.name} is now in your catalogue.` })
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={product ? 'Edit product' : 'Add product'}
      description={product ? 'Update the details for this product.' : 'Add a new product to your catalogue.'}
      size="lg"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>{product ? 'Save changes' : 'Create product'}</Button>
        </div>
      }
    >
      <div className="space-y-4">
        <Input
          label="Product name"
          placeholder="e.g. Morning Brew Coffee 250g"
          value={form.name}
          onChange={(event) => updateField('name', event.target.value)}
          error={errors.name}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="SKU"
            placeholder="BF-BEV-004"
            value={form.sku}
            onChange={(event) => updateField('sku', event.target.value.toUpperCase())}
            error={errors.sku}
          />
          <Select
            label="Category"
            value={form.category}
            onChange={(event) => updateField('category', event.target.value)}
          >
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </Select>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Selling price (₦)"
            type="number"
            min="0"
            value={form.price}
            onChange={(event) => updateField('price', event.target.value)}
            error={errors.price}
          />
          <Input
            label="Cost price (₦)"
            type="number"
            min="0"
            value={form.cost}
            onChange={(event) => updateField('cost', event.target.value)}
            error={errors.cost}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Quantity in stock"
            type="number"
            min="0"
            value={form.quantity}
            onChange={(event) => updateField('quantity', event.target.value)}
            error={errors.quantity}
          />
          <Input
            label="Reorder level"
            type="number"
            min="0"
            value={form.reorderLevel}
            onChange={(event) => updateField('reorderLevel', event.target.value)}
            error={errors.reorderLevel}
            hint="Low stock alerts trigger at or below this number."
          />
        </div>

        <Input
          label="Supplier"
          placeholder="Supplier name"
          value={form.supplier}
          onChange={(event) => updateField('supplier', event.target.value)}
        />

        <div className="rounded-lg border border-line">
          <div className="flex items-center justify-between gap-3 border-b border-line px-3.5 py-2.5">
            <div>
              <p className="text-[13px] font-medium text-ink">Variants</p>
              <p className="text-[11px] text-ink-muted">Optional — for sizes, colours or packs.</p>
            </div>
            <Button variant="secondary" size="sm" onClick={addVariant} type="button">
              <Plus className="h-3.5 w-3.5" />
              Add variant
            </Button>
          </div>
          {form.variants.length === 0 ? (
            <p className="px-3.5 py-3 text-xs text-ink-muted">No variants added.</p>
          ) : (
            <div className="space-y-2 p-3">
              {form.variants.map((variant) => (
                <div key={variant.id} className="flex items-center gap-2">
                  <input
                    aria-label="Variant label"
                    placeholder="e.g. Medium · Black"
                    value={variant.label}
                    onChange={(event) => updateVariant(variant.id, 'label', event.target.value)}
                    className="h-9 flex-1 rounded-lg border border-line px-2.5 text-[13px] text-ink placeholder:text-ink-faint focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
                  />
                  <input
                    type="number"
                    min="0"
                    aria-label="Variant quantity"
                    value={variant.quantity}
                    onChange={(event) => updateVariant(variant.id, 'quantity', event.target.value)}
                    className="h-9 w-20 rounded-lg border border-line px-2.5 text-[13px] text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
                  />
                  <button
                    type="button"
                    onClick={() => removeVariant(variant.id)}
                    aria-label="Remove variant"
                    className="rounded-md p-1.5 text-ink-faint transition hover:bg-danger-light hover:text-danger"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}
