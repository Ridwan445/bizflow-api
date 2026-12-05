import { useMemo, useState } from 'react'
import { Boxes, PackageSearch, Search, SlidersHorizontal, X } from 'lucide-react'
import { PageHeader } from '../components/ui/PageHeader'
import { Card, CardContent } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Field'
import { ProductStatusBadge } from '../components/ui/Badge'
import { ProgressBar } from '../components/ui/ProgressBar'
import { Tabs } from '../components/ui/Tabs'
import { Table, TBody, TD, TH, THead, TR } from '../components/ui/Table'
import { EmptyState, TableSkeleton } from '../components/ui/States'
import { StockAdjustModal } from '../components/stock/StockAdjustModal'
import { productStatus } from '../data/products'
import { useAppData } from '../store/AppData'
import { useDelayedLoading } from '../hooks/useDelayedLoading'
import { formatCurrency, formatNumber } from '../lib/format'

type Filter = 'all' | 'in' | 'low' | 'out'

export default function InventoryPage() {
  const { products } = useAppData()
  const loading = useDelayedLoading()
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')
  const [adjustOpen, setAdjustOpen] = useState(false)
  const [adjustId, setAdjustId] = useState<string | undefined>(undefined)

  const counts = useMemo(() => {
    let inStock = 0
    let low = 0
    let out = 0
    products.forEach((product) => {
      const status = productStatus(product.quantity, product.reorderLevel)
      if (status === 'In Stock') inStock += 1
      if (status === 'Low Stock') low += 1
      if (status === 'Out of Stock') out += 1
    })
    return { inStock, low, out }
  }, [products])

  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return products.filter((product) => {
      const status = productStatus(product.quantity, product.reorderLevel)
      const matchesFilter =
        filter === 'all' ||
        (filter === 'in' && status === 'In Stock') ||
        (filter === 'low' && status === 'Low Stock') ||
        (filter === 'out' && status === 'Out of Stock')
      const matchesQuery =
        !needle || product.name.toLowerCase().includes(needle) || product.sku.toLowerCase().includes(needle)
      return matchesFilter && matchesQuery
    })
  }, [products, filter, query])

  const totalUnits = products.reduce((sum, product) => sum + product.quantity, 0)
  const totalValue = products.reduce((sum, product) => sum + product.cost * product.quantity, 0)

  return (
    <div className="space-y-5">
      <PageHeader
        title="Inventory"
        description="Current stock across every product in your catalogue."
        actions={
          <Button
            onClick={() => {
              setAdjustId(undefined)
              setAdjustOpen(true)
            }}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Adjust stock
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-line bg-surface p-4 shadow-card">
          <p className="text-xs font-medium text-ink-muted">Units on hand</p>
          <p className="mt-1.5 text-xl font-semibold text-ink tabular-nums">{formatNumber(totalUnits)}</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4 shadow-card">
          <p className="text-xs font-medium text-ink-muted">Inventory value (cost)</p>
          <p className="mt-1.5 text-xl font-semibold text-ink tabular-nums">{formatCurrency(totalValue)}</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4 shadow-card">
          <p className="text-xs font-medium text-ink-muted">Low stock</p>
          <p className="mt-1.5 text-xl font-semibold text-warning-dark tabular-nums">{counts.low}</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4 shadow-card">
          <p className="text-xs font-medium text-ink-muted">Out of stock</p>
          <p className="mt-1.5 text-xl font-semibold text-danger-dark tabular-nums">{counts.out}</p>
        </div>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-3 border-b border-line py-4 lg:flex-row lg:items-center lg:justify-between">
          <Tabs
            value={filter}
            onChange={setFilter}
            items={[
              { value: 'all', label: 'All', count: products.length },
              { value: 'in', label: 'In stock', count: counts.inStock },
              { value: 'low', label: 'Low stock', count: counts.low },
              { value: 'out', label: 'Out of stock', count: counts.out },
            ]}
          />
          <Input
            wrapperClassName="w-full lg:max-w-xs"
            placeholder="Search product or SKU"
            aria-label="Search inventory"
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
        </CardContent>

        {loading ? (
          <TableSkeleton rows={6} columns={6} />
        ) : rows.length === 0 ? (
          <EmptyState
            icon={PackageSearch}
            title="No products in this view"
            description="Try another filter or clear the search to see your stock."
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  setFilter('all')
                  setQuery('')
                }}
              >
                Reset filters
              </Button>
            }
          />
        ) : (
          <Table minWidth="min-w-[760px]">
            <THead>
              <TH>Product</TH>
              <TH align="right">On hand</TH>
              <TH align="right">Reorder at</TH>
              <TH>Stock level</TH>
              <TH>Status</TH>
              <TH align="right">Actions</TH>
            </THead>
            <TBody>
              {rows.map((product) => (
                <TR key={product.id}>
                  <TD>
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-canvas text-ink-muted ring-1 ring-inset ring-line">
                        <Boxes className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-ink">{product.name}</p>
                        <p className="font-mono text-[11px] text-ink-muted">{product.sku}</p>
                      </div>
                    </div>
                  </TD>
                  <TD align="right" className="font-medium tabular-nums">
                    {formatNumber(product.quantity)}
                  </TD>
                  <TD align="right" className="text-ink-muted tabular-nums">
                    {product.reorderLevel}
                  </TD>
                  <TD>
                    <div className="w-32">
                      <ProgressBar
                        value={(product.quantity / Math.max(1, product.reorderLevel * 3)) * 100}
                        tone={
                          product.quantity === 0
                            ? 'danger'
                            : product.quantity <= product.reorderLevel
                              ? 'warning'
                              : 'success'
                        }
                      />
                    </div>
                  </TD>
                  <TD>
                    <ProductStatusBadge status={productStatus(product.quantity, product.reorderLevel)} />
                  </TD>
                  <TD align="right">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setAdjustId(product.id)
                        setAdjustOpen(true)
                      }}
                    >
                      Adjust
                    </Button>
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </Card>

      <StockAdjustModal
        open={adjustOpen}
        onClose={() => setAdjustOpen(false)}
        productId={adjustId}
        allowProductSelect={!adjustId}
      />
    </div>
  )
}
