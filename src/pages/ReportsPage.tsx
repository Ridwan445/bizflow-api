import { useMemo, useState } from 'react'
import { ArrowDownLeft, ArrowUpRight, BarChart3, Boxes, Download, Package, RefreshCw, TrendingUp, Wallet } from 'lucide-react'
import { PageHeader } from '../components/ui/PageHeader'
import { Card, CardContent, CardHeader } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Select } from '../components/ui/Field'
import { Badge } from '../components/ui/Badge'
import { Table, TBody, TD, TH, THead, TR } from '../components/ui/Table'
import { SalesChart } from '../components/charts/SalesChart'
import { useToast } from '../components/ui/Toast'
import { useAppData } from '../store/AppData'
import { productStatus } from '../data/products'
import { monthlySales } from '../data/analytics'
import { formatCompactCurrency, formatCurrency, formatNumber } from '../lib/format'

type Range = 'month' | 'quarter' | 'year'

export default function ReportsPage() {
  const { products, movements } = useAppData()
  const { toast } = useToast()
  const [range, setRange] = useState<Range>('year')

  const months = useMemo(() => {
    if (range === 'month') return monthlySales.slice(-1)
    if (range === 'quarter') return monthlySales.slice(-3)
    return monthlySales
  }, [range])

  const revenue = months.reduce((sum, point) => sum + point.value, 0)
  const unitsSold = Math.round(revenue / 5200)

  const movementTotals = useMemo(() => {
    return movements.reduce(
      (totals, movement) => {
        if (movement.type === 'IN') totals.stockIn += movement.quantity
        if (movement.type === 'OUT') totals.stockOut += movement.quantity
        if (movement.type === 'ADJUSTMENT') totals.adjustments += 1
        return totals
      },
      { stockIn: 0, stockOut: 0, adjustments: 0 },
    )
  }, [movements])

  const categoryRows = useMemo(() => {
    const map = new Map<string, { products: number; units: number; value: number; low: number }>()
    products.forEach((product) => {
      const entry = map.get(product.category) ?? { products: 0, units: 0, value: 0, low: 0 }
      entry.products += 1
      entry.units += product.quantity
      entry.value += product.price * product.quantity
      if (productStatus(product.quantity, product.reorderLevel) !== 'In Stock') entry.low += 1
      map.set(product.category, entry)
    })
    return [...map.entries()]
      .map(([category, entry]) => ({ category, ...entry }))
      .sort((a, b) => b.value - a.value)
  }, [products])

  const totalRetailValue = categoryRows.reduce((sum, row) => sum + row.value, 0)

  return (
    <div className="space-y-5">
      <PageHeader
        title="Reports"
        description="Sales, inventory and stock movement summaries for your business."
        actions={
          <>
            <Select
              aria-label="Report period"
              value={range}
              onChange={(event) => setRange(event.target.value as Range)}
              wrapperClassName="w-44"
            >
              <option value="month">This month</option>
              <option value="quarter">Last 3 months</option>
              <option value="year">This year</option>
            </Select>
            <Button
              variant="secondary"
              onClick={() =>
                toast({
                  title: 'Report export started',
                  description: 'Demo export — connect the API to download a CSV.',
                  variant: 'info',
                })
              }
            >
              <Download className="h-4 w-4" />
              Export
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-line bg-surface p-4 shadow-card">
          <div className="flex items-center gap-2 text-xs font-medium text-ink-muted">
            <TrendingUp className="h-3.5 w-3.5 text-brand" />
            Revenue
          </div>
          <p className="mt-1.5 text-xl font-semibold text-ink tabular-nums">{formatCurrency(revenue)}</p>
          <p className="mt-0.5 text-[11px] text-ink-muted">{months.length} month{months.length === 1 ? '' : 's'} included</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4 shadow-card">
          <div className="flex items-center gap-2 text-xs font-medium text-ink-muted">
            <Package className="h-3.5 w-3.5 text-teal" />
            Units sold (est.)
          </div>
          <p className="mt-1.5 text-xl font-semibold text-ink tabular-nums">{formatNumber(unitsSold)}</p>
          <p className="mt-0.5 text-[11px] text-ink-muted">Based on sample sales data</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4 shadow-card">
          <div className="flex items-center gap-2 text-xs font-medium text-ink-muted">
            <ArrowDownLeft className="h-3.5 w-3.5 text-success" />
            Stock received
          </div>
          <p className="mt-1.5 text-xl font-semibold text-ink tabular-nums">{formatNumber(movementTotals.stockIn)}</p>
          <p className="mt-0.5 text-[11px] text-ink-muted">units recorded in</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4 shadow-card">
          <div className="flex items-center gap-2 text-xs font-medium text-ink-muted">
            <ArrowUpRight className="h-3.5 w-3.5 text-warning" />
            Stock issued
          </div>
          <p className="mt-1.5 text-xl font-semibold text-ink tabular-nums">{formatNumber(movementTotals.stockOut)}</p>
          <p className="mt-0.5 text-[11px] text-ink-muted">units recorded out</p>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Sales summary" description="Monthly revenue for the selected period" />
          <CardContent>
            <SalesChart data={months} variant="bar" height={250} />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-brand" />
                Revenue by month
              </span>
              <span>
                Average month:{' '}
                <span className="font-semibold text-ink tabular-nums">
                  {formatCurrency(months.length ? revenue / months.length : 0)}
                </span>
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader title="Stock movement summary" description="All recorded movements" />
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between rounded-lg border border-line px-3.5 py-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-md bg-success-light text-success-dark">
                  <ArrowDownLeft className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[13px] font-medium text-ink">Stock in</p>
                  <p className="text-[11px] text-ink-muted">Additions and deliveries</p>
                </div>
              </div>
              <span className="text-sm font-semibold text-ink tabular-nums">{formatNumber(movementTotals.stockIn)}</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-line px-3.5 py-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-md bg-warning-light text-warning-dark">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[13px] font-medium text-ink">Stock out</p>
                  <p className="text-[11px] text-ink-muted">Sales and write-offs</p>
                </div>
              </div>
              <span className="text-sm font-semibold text-ink tabular-nums">{formatNumber(movementTotals.stockOut)}</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-line px-3.5 py-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-md bg-brand-50 text-brand">
                  <RefreshCw className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[13px] font-medium text-ink">Adjustments</p>
                  <p className="text-[11px] text-ink-muted">Count corrections</p>
                </div>
              </div>
              <span className="text-sm font-semibold text-ink tabular-nums">{movementTotals.adjustments}</span>
            </div>
            <div className="rounded-lg bg-canvas/70 px-3.5 py-3">
              <p className="text-[11px] uppercase tracking-wide text-ink-muted">Net movement</p>
              <p className="mt-0.5 text-lg font-semibold text-ink tabular-nums">
                {movementTotals.stockIn - movementTotals.stockOut >= 0 ? '+' : '−'}
                {formatNumber(Math.abs(movementTotals.stockIn - movementTotals.stockOut))} units
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Inventory summary"
          description="Stock by category"
          action={
            <Badge tone="neutral">
              <Wallet className="h-3 w-3" />
              {formatCompactCurrency(totalRetailValue)} retail
            </Badge>
          }
        />
        <CardContent className="p-0">
          <Table minWidth="min-w-[680px]">
            <THead>
              <TH>Category</TH>
              <TH align="right">Products</TH>
              <TH align="right">Units</TH>
              <TH align="right">Retail value</TH>
              <TH>Needs attention</TH>
            </THead>
            <TBody>
              {categoryRows.map((row) => (
                <TR key={row.category}>
                  <TD className="font-medium text-ink">{row.category}</TD>
                  <TD align="right" className="tabular-nums">{row.products}</TD>
                  <TD align="right" className="tabular-nums">{formatNumber(row.units)}</TD>
                  <TD align="right" className="tabular-nums">{formatCurrency(row.value)}</TD>
                  <TD>
                    {row.low > 0 ? (
                      <Badge tone="warning">{row.low} low / out</Badge>
                    ) : (
                      <Badge tone="success">Healthy</Badge>
                    )}
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </CardContent>
      </Card>

      <div className="flex items-start gap-2 rounded-xl border border-line bg-surface px-4 py-3 text-xs text-ink-muted shadow-card">
        <BarChart3 className="mt-0.5 h-4 w-4 shrink-0 text-ink-faint" />
        Reports use sample data in this demo. Figures will come from the BizFlow API once the frontend is connected to the
        Node.js backend.
      </div>
    </div>
  )
}
