import { useMemo, useState } from 'react'
import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Plus, RefreshCw, Search, X } from 'lucide-react'
import { PageHeader } from '../components/ui/PageHeader'
import { Card, CardContent } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input, Select } from '../components/ui/Field'
import { Badge } from '../components/ui/Badge'
import { Table, TBody, TD, TH, THead, TR } from '../components/ui/Table'
import { EmptyState, TableSkeleton } from '../components/ui/States'
import { StockAdjustModal } from '../components/stock/StockAdjustModal'
import type { MovementType } from '../data/types'
import { useAppData } from '../store/AppData'
import { useDelayedLoading } from '../hooks/useDelayedLoading'
import { formatDateTime, formatNumber } from '../lib/format'

const TYPE_META: Record<MovementType, { label: string; tone: 'success' | 'warning' | 'brand'; icon: typeof ArrowDownLeft }> = {
  IN: { label: 'Stock in', tone: 'success', icon: ArrowDownLeft },
  OUT: { label: 'Stock out', tone: 'warning', icon: ArrowUpRight },
  ADJUSTMENT: { label: 'Adjustment', tone: 'brand', icon: RefreshCw },
}

export default function StockMovementsPage() {
  const { movements } = useAppData()
  const loading = useDelayedLoading()
  const [type, setType] = useState<'all' | MovementType>('all')
  const [range, setRange] = useState<'all' | '7' | '30'>('all')
  const [query, setQuery] = useState('')
  const [adjustOpen, setAdjustOpen] = useState(false)

  const reference = useMemo(
    () => Math.max(Date.now(), ...movements.map((movement) => Date.parse(movement.date))),
    [movements],
  )

  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase()
    const cutoff = range === 'all' ? null : reference - Number(range) * 86400000
    return movements.filter((movement) => {
      const matchesType = type === 'all' || movement.type === type
      const matchesRange = cutoff === null || Date.parse(movement.date) >= cutoff
      const matchesQuery =
        !needle ||
        movement.productName.toLowerCase().includes(needle) ||
        movement.user.toLowerCase().includes(needle) ||
        movement.notes.toLowerCase().includes(needle)
      return matchesType && matchesRange && matchesQuery
    })
  }, [movements, type, range, query, reference])

  const totals = useMemo(() => {
    const cutoff = range === 'all' ? null : reference - Number(range) * 86400000
    const scoped = movements.filter((movement) => cutoff === null || Date.parse(movement.date) >= cutoff)
    const stockIn = scoped.filter((movement) => movement.type === 'IN').reduce((sum, movement) => sum + movement.quantity, 0)
    const stockOut = scoped.filter((movement) => movement.type === 'OUT').reduce((sum, movement) => sum + movement.quantity, 0)
    const adjustments = scoped.filter((movement) => movement.type === 'ADJUSTMENT').length
    return { stockIn, stockOut, adjustments }
  }, [movements, range, reference])

  return (
    <div className="space-y-5">
      <PageHeader
        title="Stock movements"
        description="A complete audit trail of additions, reductions and count corrections."
        actions={
          <Button onClick={() => setAdjustOpen(true)}>
            <Plus className="h-4 w-4" />
            Record movement
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-line bg-surface p-4 shadow-card">
          <div className="flex items-center gap-2 text-xs font-medium text-ink-muted">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-success-light text-success-dark">
              <ArrowDownLeft className="h-3.5 w-3.5" />
            </span>
            Units received
          </div>
          <p className="mt-2 text-xl font-semibold text-ink tabular-nums">+{formatNumber(totals.stockIn)}</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4 shadow-card">
          <div className="flex items-center gap-2 text-xs font-medium text-ink-muted">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-warning-light text-warning-dark">
              <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
            Units removed
          </div>
          <p className="mt-1.5 text-xl font-semibold text-ink tabular-nums">−{formatNumber(totals.stockOut)}</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4 shadow-card">
          <div className="flex items-center gap-2 text-xs font-medium text-ink-muted">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-brand-50 text-brand">
              <RefreshCw className="h-3.5 w-3.5" />
            </span>
            Adjustments
          </div>
          <p className="mt-1.5 text-xl font-semibold text-ink tabular-nums">{totals.adjustments}</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4 shadow-card">
          <div className="flex items-center gap-2 text-xs font-medium text-ink-muted">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-brand-50 text-brand">
              <ArrowLeftRight className="h-4 w-4" />
            </span>
            Net change
          </div>
          <p className="mt-1.5 text-xl font-semibold text-ink tabular-nums">
            {totals.stockIn - totals.stockOut >= 0 ? '+' : '−'}
            {formatNumber(Math.abs(totals.stockIn - totals.stockOut))} units
          </p>
        </div>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-3 border-b border-line py-4 lg:flex-row lg:items-center">
          <Input
            wrapperClassName="w-full lg:max-w-sm"
            placeholder="Search by product or note"
            aria-label="Search stock movements"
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
              aria-label="Filter by movement type"
              value={type}
              onChange={(event) => setType(event.target.value as typeof type)}
              wrapperClassName="sm:w-44"
            >
              <option value="all">All movements</option>
              <option value="IN">Stock in</option>
              <option value="OUT">Stock out</option>
              <option value="ADJUSTMENT">Adjustments</option>
            </Select>
            <Select
              aria-label="Filter by date"
              value={range}
              onChange={(event) => setRange(event.target.value as typeof range)}
              wrapperClassName="sm:w-40"
            >
              <option value="all">All time</option>
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
            </Select>
          </div>
          <p className="text-xs text-ink-muted lg:ml-auto">
            {rows.length} movement{rows.length === 1 ? '' : 's'} shown
          </p>
        </CardContent>

        {loading ? (
          <TableSkeleton rows={7} columns={6} />
        ) : rows.length === 0 ? (
          <EmptyState
            icon={ArrowLeftRight}
            title="No movements match your filters"
            description="Adjust the type or date range, or record a new stock movement."
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  setType('all')
                  setRange('all')
                  setQuery('')
                }}
              >
                Reset filters
              </Button>
            }
          />
        ) : (
          <Table minWidth="min-w-[820px]">
            <THead>
              <TH>Date</TH>
              <TH>Product</TH>
              <TH>Type</TH>
              <TH align="right">Quantity</TH>
              <TH>Recorded by</TH>
              <TH>Notes</TH>
            </THead>
            <TBody>
              {rows.map((movement) => {
                const meta = TYPE_META[movement.type]
                const Icon = meta.icon
                return (
                  <TR key={movement.id}>
                    <TD className="whitespace-nowrap text-ink-muted">{formatDateTime(movement.date)}</TD>
                    <TD>
                      <p className="font-medium text-ink">{movement.productName}</p>
                    </TD>
                    <TD>
                      <Badge tone={meta.tone}>
                        <Icon className="h-3 w-3" />
                        {meta.label}
                      </Badge>
                    </TD>
                    <TD align="right" className="font-semibold tabular-nums">
                      {movement.type === 'IN' ? '+' : movement.type === 'OUT' ? '−' : ''}
                      {formatNumber(movement.quantity)}
                      {movement.type === 'ADJUSTMENT' ? <span className="ml-1 text-[11px] font-normal text-ink-muted">set</span> : null}
                    </TD>
                    <TD className="whitespace-nowrap text-ink-muted">{movement.user}</TD>
                    <TD className="max-w-[240px] truncate text-ink-muted" >
                      {movement.notes}
                    </TD>
                  </TR>
                )
              })}
            </TBody>
          </Table>
        )}
      </Card>

      <StockAdjustModal open={adjustOpen} onClose={() => setAdjustOpen(false)} allowProductSelect />
    </div>
  )
}
