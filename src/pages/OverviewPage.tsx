import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  Boxes,
  Building2,
  Package,
  Plus,
  RefreshCw,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import { PageHeader, StatCard } from '../components/ui/PageHeader'
import { Card, CardContent, CardHeader } from '../components/ui/Card'
import { Badge, ProductStatusBadge, SaleStatusBadge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Tabs } from '../components/ui/Tabs'
import { Table, TBody, TD, TH, THead, TR } from '../components/ui/Table'
import { EmptyState } from '../components/ui/States'
import { SalesChart } from '../components/charts/SalesChart'
import { useAuth } from '../lib/auth'
import { useAppData } from '../store/AppData'
import { productStatus } from '../data/products'
import { salesSeries } from '../data/analytics'
import { formatCurrency, formatDate, formatTime, relativeTime } from '../lib/format'

export default function OverviewPage() {
  const { user } = useAuth()
  const { products, sales, movements } = useAppData()
  const navigate = useNavigate()
  const [range, setRange] = useState<'7D' | '30D' | '12M'>('30D')

  const stats = useMemo(() => {
    const inventoryValue = products.reduce((sum, product) => sum + product.cost * product.quantity, 0)
    const lowStock = products.filter((product) => productStatus(product.quantity, product.reorderLevel) !== 'In Stock')
    const totalSales = sales.filter((sale) => sale.status !== 'Refunded').reduce((sum, sale) => sum + sale.amount, 0)
    return { inventoryValue, lowStock, totalSales }
  }, [products, sales])

  const recentSales = sales.slice(0, 5)
  const alerts = [...stats.lowStock].sort((a, b) => a.quantity - b.quantity).slice(0, 4)
  const activity = movements.slice(0, 5)
  const firstName = user?.name.split(' ')[0] ?? 'there'
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const series = salesSeries(range)

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted">
            <Building2 className="h-3.5 w-3.5 text-ink-faint" />
            {user?.businessName}
          </span>
        }
        title={`${greeting}, ${firstName}`}
        description={`Here's how your business is performing. ${today}.`}
        actions={
          <>
            <Button variant="secondary" onClick={() => navigate('/products?new=1')}>
              <Plus className="h-4 w-4" />
              Add product
            </Button>
            <Button variant="teal" onClick={() => navigate('/sales?new=1')}>
              <TrendingUp className="h-4 w-4" />
              Record sale
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total products"
          value={String(products.length)}
          icon={Package}
          trend={{ value: '+2', direction: 'up' }}
          hint="added this month"
        />
        <StatCard
          label="Inventory value"
          value={formatCurrency(stats.inventoryValue)}
          icon={Wallet}
          tone="teal"
          trend={{ value: '+6.8%', direction: 'up' }}
          hint="vs last month"
        />
        <StatCard
          label="Low stock items"
          value={String(stats.lowStock.length)}
          icon={AlertTriangle}
          tone="warning"
          trend={{ value: `${stats.lowStock.filter((item) => item.quantity === 0).length} out of stock`, direction: 'down', positive: false }}
        />
        <StatCard
          label="Total sales"
          value={formatCurrency(stats.totalSales)}
          icon={TrendingUp}
          trend={{ value: '+12.4%', direction: 'up' }}
          hint="vs last month"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title="Sales overview"
            description="Revenue across recorded sales"
            action={
              <Tabs
                value={range}
                onChange={setRange}
                items={[
                  { value: '7D', label: '7D' },
                  { value: '30D', label: '30D' },
                  { value: '12M', label: '12M' },
                ]}
              />
            }
          />
          <CardContent className="pt-4">
            <SalesChart data={series} height={250} />
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-brand" />
                Revenue
              </span>
              <span>
                Period total:{' '}
                <span className="font-semibold text-ink tabular-nums">
                  {formatCurrency(series.reduce((sum, point) => sum + point.value, 0))}
                </span>
              </span>
              <span className="hidden sm:inline">Hover the chart for daily figures</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader
            title="Low stock alerts"
            description="Products at or below reorder level"
            action={
              <Link to="/inventory" className="text-xs font-semibold text-brand hover:underline">
                View inventory
              </Link>
            }
          />
          <CardContent className="p-0">
            {alerts.length === 0 ? (
              <EmptyState icon={Boxes} title="All products are healthy" description="No products are below their reorder level." />
            ) : (
              <ul className="divide-y divide-line">
                {alerts.map((product) => (
                  <li key={product.id} className="flex items-center gap-3 px-5 py-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-warning-light text-warning-dark">
                      <Package className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium text-ink">{product.name}</p>
                      <p className="truncate text-[11px] text-ink-muted">
                        {product.sku} · {product.quantity} left · reorder at {product.reorderLevel}
                      </p>
                    </div>
                    <div className="shrink-0">
                      <ProductStatusBadge status={productStatus(product.quantity, product.reorderLevel)} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title="Recent sales"
            description="Latest transactions across the business"
            action={
              <Link to="/sales" className="text-xs font-semibold text-brand hover:underline">
                View all
              </Link>
            }
          />
          <CardContent className="p-0">
            <Table minWidth="min-w-[620px]">
              <THead>
                <TH>Sale ref</TH>
                <TH>Date</TH>
                <TH>Items</TH>
                <TH align="right">Amount</TH>
                <TH>Status</TH>
              </THead>
              <TBody>
                {recentSales.map((sale) => (
                  <TR key={sale.id} onClick={() => navigate('/sales')}>
                    <TD className="font-medium text-ink">{sale.reference}</TD>
                    <TD className="whitespace-nowrap text-ink-muted">
                      {formatDate(sale.date)} · {formatTime(sale.date)}
                    </TD>
                    <TD>
                      <span className="text-ink">{sale.items.length} item{sale.items.length === 1 ? '' : 's'}</span>
                      <span className="ml-2 hidden max-w-[180px] truncate align-bottom text-xs text-ink-muted xl:inline-block">
                        {sale.items.map((item) => item.name).join(', ')}
                      </span>
                    </TD>
                    <TD align="right" className="font-medium tabular-nums">
                      {formatCurrency(sale.amount)}
                    </TD>
                    <TD>
                      <SaleStatusBadge status={sale.status} />
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader
            title="Recent stock activity"
            description="Additions and reductions"
            action={
              <Link to="/stock-movements" className="text-xs font-semibold text-brand hover:underline">
                View all
              </Link>
            }
          />
          <CardContent className="p-0">
            <ul className="divide-y divide-line">
              {activity.map((movement) => {
                const tone =
                  movement.type === 'IN'
                    ? 'bg-success-light text-success-dark'
                    : movement.type === 'OUT'
                      ? 'bg-warning-light text-warning-dark'
                      : 'bg-brand-50 text-brand'
                const Icon = movement.type === 'IN' ? ArrowDownLeft : movement.type === 'OUT' ? ArrowUpRight : RefreshCw
                return (
                  <li key={movement.id} className="flex items-center gap-3 px-5 py-3">
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${tone}`}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium text-ink">{movement.productName}</p>
                      <p className="truncate text-[11px] text-ink-muted">
                        {movement.type === 'IN' ? '+' : movement.type === 'OUT' ? '−' : 'Set to '}
                        {movement.quantity} units · {movement.user}
                      </p>
                    </div>
                    <span className="shrink-0 text-[11px] text-ink-faint">{relativeTime(movement.date)}</span>
                  </li>
                )
              })}
            </ul>
            <div className="border-t border-line px-5 py-3">
              <Badge tone="neutral">Sample data for demonstration</Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
