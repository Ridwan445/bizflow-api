import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Eye, Plus, Receipt, Search, ShoppingCart, TrendingUp, Wallet, X } from 'lucide-react'
import { PageHeader } from '../components/ui/PageHeader'
import { Card, CardContent } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input, Select } from '../components/ui/Field'
import { SaleStatusBadge } from '../components/ui/Badge'
import { Table, TBody, TD, TH, THead, TR } from '../components/ui/Table'
import { EmptyState, TableSkeleton } from '../components/ui/States'
import { SaleFormModal } from '../components/sales/SaleFormModal'
import { SaleDetailDrawer } from '../components/sales/SaleDetailDrawer'
import { useAppData } from '../store/AppData'
import { useDelayedLoading } from '../hooks/useDelayedLoading'
import { formatCurrency, formatDate, formatTime } from '../lib/format'

export default function SalesPage() {
  const { sales } = useAppData()
  const loading = useDelayedLoading()
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [formOpen, setFormOpen] = useState(false)
  const [detailId, setDetailId] = useState<string | null>(null)

  useEffect(() => {
    if (searchParams.get('new') !== '1') return
    setFormOpen(true)
    const next = new URLSearchParams(searchParams)
    next.delete('new')
    setSearchParams(next, { replace: true })
  }, [searchParams, setSearchParams])

  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return sales.filter((sale) => {
      const matchesQuery =
        !needle ||
        sale.reference.toLowerCase().includes(needle) ||
        sale.customer.toLowerCase().includes(needle) ||
        sale.items.some((item) => item.name.toLowerCase().includes(needle))
      const matchesStatus = status === 'all' || sale.status === status
      return matchesQuery && matchesStatus
    })
  }, [sales, query, status])

  const summary = useMemo(() => {
    const paid = sales.filter((sale) => sale.status === 'Paid').reduce((sum, sale) => sum + sale.amount, 0)
    const pending = sales.filter((sale) => sale.status === 'Pending').reduce((sum, sale) => sum + sale.amount, 0)
    const total = sales.filter((sale) => sale.status !== 'Refunded').reduce((sum, sale) => sum + sale.amount, 0)
    const average = sales.length ? total / sales.length : 0
    return { paid, pending, total, average }
  }, [sales])

  const detailSale = sales.find((sale) => sale.id === detailId) ?? null

  return (
    <div className="space-y-5">
      <PageHeader
        title="Sales"
        description="Record sales, track payment status and review your history."
        actions={
          <Button onClick={() => setFormOpen(true)}>
            <Plus className="h-4 w-4" />
            Record new sale
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-line bg-surface p-4 shadow-card">
          <div className="flex items-center gap-2 text-xs font-medium text-ink-muted">
            <TrendingUp className="h-3.5 w-3.5 text-brand" />
            Total sales
          </div>
          <p className="mt-1.5 text-xl font-semibold text-ink tabular-nums">{formatCurrency(summary.total)}</p>
          <p className="mt-0.5 text-[11px] text-ink-muted">{sales.length} recorded sales</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4 shadow-card">
          <div className="flex items-center gap-2 text-xs font-medium text-ink-muted">
            <Wallet className="h-3.5 w-3.5 text-success" />
            Paid
          </div>
          <p className="mt-1.5 text-xl font-semibold text-ink tabular-nums">{formatCurrency(summary.paid)}</p>
          <p className="mt-0.5 text-[11px] text-ink-muted">{sales.filter((sale) => sale.status === 'Paid').length} settled</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4 shadow-card">
          <div className="flex items-center gap-2 text-xs font-medium text-ink-muted">
            <Receipt className="h-3.5 w-3.5 text-warning" />
            Pending payment
          </div>
          <p className="mt-1.5 text-xl font-semibold text-ink tabular-nums">{formatCurrency(summary.pending)}</p>
          <p className="mt-0.5 text-[11px] text-ink-muted">{sales.filter((sale) => sale.status === 'Pending').length} awaiting payment</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4 shadow-card">
          <div className="flex items-center gap-2 text-xs font-medium text-ink-muted">
            <ShoppingCart className="h-3.5 w-3.5 text-teal" />
            Average order
          </div>
          <p className="mt-1.5 text-xl font-semibold text-ink tabular-nums">{formatCurrency(summary.average)}</p>
          <p className="mt-0.5 text-[11px] text-ink-muted">Across all sales</p>
        </div>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-3 border-b border-line py-4 lg:flex-row lg:items-center">
          <Input
            wrapperClassName="w-full lg:max-w-sm"
            placeholder="Search reference, customer or product"
            aria-label="Search sales"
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
          <Select
            aria-label="Filter by payment status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            wrapperClassName="sm:w-44"
          >
            <option value="all">All payments</option>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
            <option value="Refunded">Refunded</option>
          </Select>
          <p className="text-xs text-ink-muted lg:ml-auto">
            Showing <span className="font-semibold text-ink">{rows.length}</span> of {sales.length} sales
          </p>
        </CardContent>

        {loading ? (
          <TableSkeleton rows={7} columns={6} />
        ) : rows.length === 0 ? (
          <EmptyState
            icon={ShoppingCart}
            title="No sales match your filters"
            description="Try another search or record a new sale."
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  setQuery('')
                  setStatus('all')
                }}
              >
                Reset filters
              </Button>
            }
          />
        ) : (
          <Table minWidth="min-w-[820px]">
            <THead>
              <TH>Reference</TH>
              <TH>Date</TH>
              <TH>Customer</TH>
              <TH>Items</TH>
              <TH align="right">Amount</TH>
              <TH>Payment</TH>
              <TH align="right">Actions</TH>
            </THead>
            <TBody>
              {rows.map((sale) => (
                <TR key={sale.id} onClick={() => setDetailId(sale.id)}>
                  <TD className="whitespace-nowrap font-mono text-xs font-semibold text-ink">{sale.reference}</TD>
                  <TD className="whitespace-nowrap text-ink-muted">
                    {formatDate(sale.date)} · {formatTime(sale.date)}
                  </TD>
                  <TD className="max-w-[180px] truncate text-ink">{sale.customer}</TD>
                  <TD>
                    <span className="text-ink">{sale.items.reduce((sum, item) => sum + item.quantity, 0)} items</span>
                    <span className="ml-2 hidden max-w-[200px] truncate align-bottom text-xs text-ink-muted xl:inline-block">
                      {sale.items.map((item) => item.name).join(', ')}
                    </span>
                  </TD>
                  <TD align="right" className="font-medium tabular-nums">
                    {formatCurrency(sale.amount)}
                  </TD>
                  <TD>
                    <SaleStatusBadge status={sale.status} />
                  </TD>
                  <TD align="right">
                    <div onClick={(event) => event.stopPropagation()} className="flex justify-end">
                      <Button variant="ghost" size="icon" aria-label={`View ${sale.reference}`} onClick={() => setDetailId(sale.id)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </Card>

      <SaleFormModal open={formOpen} onClose={() => setFormOpen(false)} />
      <SaleDetailDrawer sale={detailSale} onClose={() => setDetailId(null)} />
    </div>
  )
}
