import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Eye, Package, PackageSearch, Pencil, Plus, Search, SlidersHorizontal, X } from 'lucide-react'
import { PageHeader } from '../components/ui/PageHeader'
import { Card, CardContent } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input, Select } from '../components/ui/Field'
import { ProductStatusBadge } from '../components/ui/Badge'
import { ActionMenu } from '../components/ui/Popover'
import { Table, TBody, TD, TH, THead, TR } from '../components/ui/Table'
import { EmptyState, TableSkeleton } from '../components/ui/States'
import { ProductFormModal } from '../components/products/ProductFormModal'
import { ProductDetailDrawer } from '../components/products/ProductDetailDrawer'
import { StockAdjustModal } from '../components/stock/StockAdjustModal'
import { CATEGORIES, productStatus } from '../data/products'
import type { Product } from '../data/types'
import { useAppData } from '../store/AppData'
import { useDelayedLoading } from '../hooks/useDelayedLoading'
import { formatCurrency, formatNumber } from '../lib/format'

export default function ProductsPage() {
  const { products } = useAppData()
  const loading = useDelayedLoading()
  const [searchParams, setSearchParams] = useSearchParams()

  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [status, setStatus] = useState('all')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)
  const [detailId, setDetailId] = useState<string | null>(null)
  const [adjustId, setAdjustId] = useState<string | null>(null)

  useEffect(() => {
    if (searchParams.get('new') !== '1') return
    setEditing(null)
    setFormOpen(true)
    const next = new URLSearchParams(searchParams)
    next.delete('new')
    setSearchParams(next, { replace: true })
  }, [searchParams, setSearchParams])

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return products.filter((product) => {
      const matchesQuery =
        !needle ||
        product.name.toLowerCase().includes(needle) ||
        product.sku.toLowerCase().includes(needle) ||
        product.supplier.toLowerCase().includes(needle)
      const matchesCategory = category === 'all' || product.category === category
      const productState = productStatus(product.quantity, product.reorderLevel)
      const matchesStatus = status === 'all' || productState === status
      return matchesQuery && matchesCategory && matchesStatus
    })
  }, [products, query, category, status])

  const detailProduct = products.find((product) => product.id === detailId) ?? null
  const hasFilters = Boolean(query) || category !== 'all' || status !== 'all'

  const clearFilters = () => {
    setQuery('')
    setCategory('all')
    setStatus('all')
  }

  const openEdit = (product: Product) => {
    setDetailId(null)
    setEditing(product)
    setFormOpen(true)
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Products"
        description="Your full product catalogue, pricing and stock at a glance."
        actions={
          <Button
            onClick={() => {
              setEditing(null)
              setFormOpen(true)
            }}
          >
            <Plus className="h-4 w-4" />
            Add product
          </Button>
        }
      />

      <Card>
        <CardContent className="flex flex-col gap-3 border-b border-line py-4 lg:flex-row lg:items-center">
          <Input
            wrapperClassName="w-full lg:max-w-sm"
            placeholder="Search by name, SKU or supplier"
            aria-label="Search products"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
            rightSlot={
              query ? (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="rounded-md p-1.5 text-ink-faint hover:bg-canvas hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : undefined
            }
          />
          <div className="flex flex-col gap-3 sm:flex-row">
            <Select
              aria-label="Filter by category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              wrapperClassName="sm:w-44"
            >
              <option value="all">All categories</option>
              {CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
            <Select
              aria-label="Filter by status"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              wrapperClassName="sm:w-44"
            >
              <option value="all">All statuses</option>
              <option value="In Stock">In stock</option>
              <option value="Low Stock">Low stock</option>
              <option value="Out of Stock">Out of stock</option>
            </Select>
          </div>
          <p className="text-xs text-ink-muted lg:ml-auto">
            Showing <span className="font-semibold text-ink">{filtered.length}</span> of {products.length} products
          </p>
        </CardContent>

        {loading ? (
          <TableSkeleton rows={6} columns={6} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={PackageSearch}
            title="No products match your filters"
            description="Try a different search term or clear the filters to see the full catalogue."
            action={
              hasFilters ? (
                <Button variant="secondary" onClick={clearFilters}>
                  Clear filters
                </Button>
              ) : (
                <Button onClick={() => setFormOpen(true)}>
                  <Plus className="h-4 w-4" />
                  Add your first product
                </Button>
              )
            }
          />
        ) : (
          <Table minWidth="min-w-[880px]">
            <THead>
              <TH>Product</TH>
              <TH>SKU</TH>
              <TH>Category</TH>
              <TH align="right">Selling price</TH>
              <TH align="right">Quantity</TH>
              <TH>Status</TH>
              <TH align="right">Actions</TH>
            </THead>
            <TBody>
              {filtered.map((product) => (
                <TR key={product.id} onClick={() => setDetailId(product.id)}>
                  <TD>
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand">
                        <Package className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-ink">{product.name}</p>
                        <p className="text-[11px] text-ink-muted">
                          {product.variants?.length
                            ? `${product.variants.length} variants`
                            : product.supplier}
                        </p>
                      </div>
                    </div>
                  </TD>
                  <TD className="whitespace-nowrap font-mono text-xs text-ink-muted">{product.sku}</TD>
                  <TD className="whitespace-nowrap text-ink-muted">{product.category}</TD>
                  <TD align="right" className="font-medium tabular-nums">
                    {formatCurrency(product.price)}
                  </TD>
                  <TD align="right" className="tabular-nums">
                    {formatNumber(product.quantity)}
                  </TD>
                  <TD>
                    <ProductStatusBadge status={productStatus(product.quantity, product.reorderLevel)} />
                  </TD>
                  <TD align="right">
                    <div onClick={(event) => event.stopPropagation()} className="flex justify-end">
                      <ActionMenu
                        items={[
                          { label: 'View details', icon: Eye, onSelect: () => setDetailId(product.id) },
                          { label: 'Edit product', icon: Pencil, onSelect: () => openEdit(product) },
                          {
                            label: 'Adjust stock',
                            icon: SlidersHorizontal,
                            onSelect: () => {
                              setDetailId(null)
                              setAdjustId(product.id)
                            },
                          },
                        ]}
                      />
                    </div>
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </Card>

      <ProductFormModal open={formOpen} onClose={() => setFormOpen(false)} product={editing} />

      <ProductDetailDrawer
        product={detailProduct}
        onClose={() => setDetailId(null)}
        onEdit={openEdit}
        onAdjust={(product) => {
          setDetailId(null)
          setAdjustId(product.id)
        }}
      />

      <StockAdjustModal open={Boolean(adjustId)} onClose={() => setAdjustId(null)} productId={adjustId ?? undefined} />
    </div>
  )
}
