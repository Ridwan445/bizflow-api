import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CreditCard,
  FileText,
  Package,
  Plus,
  Receipt,
  Users,
  Wallet,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { MetricStrip } from "@/components/ui/Metric";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { PaymentBadge } from "@/components/ui/Badge";
import { DataTable } from "@/components/ui/Table";
import { EmptyState, ErrorState } from "@/components/ui/EmptyState";
import { Segmented } from "@/components/ui/Segmented";
import { Field, Input } from "@/components/ui/Input";
import { SalesAreaChart } from "@/components/charts/SalesAreaChart";
import { ActivityFeed } from "@/components/activity/ActivityFeed";
import { useFetch } from "@/hooks/useFetch";
import { dashboardService, type DashboardRange } from "@/services/dashboardService";
import { useAuth } from "@/contexts/AuthContext";
import { useBusiness } from "@/contexts/BusinessContext";
import type { Permission, RecentTransaction } from "@/types";
import { usePermissions } from "@/hooks/usePermissions";
import { formatCurrency, formatDate } from "@/utils/format";

const RANGES: { key: DashboardRange; label: string }[] = [
  { key: "today", label: "Today" },
  { key: "week", label: "Week" },
  { key: "month", label: "Month" },
  { key: "year", label: "Year" },
  { key: "custom", label: "Custom" },
];

const QUICK_ACTIONS: { to: string; label: string; permission: Permission; icon: typeof Receipt }[] = [
  { to: "/sales/new", label: "Record a sale", permission: "sales:write", icon: Receipt },
  { to: "/products/new", label: "Add a product", permission: "products:write", icon: Package },
  { to: "/customers/new", label: "Add a customer", permission: "customers:write", icon: Users },
  { to: "/expenses/new", label: "Record an expense", permission: "expenses:write", icon: Wallet },
  { to: "/invoices/new", label: "Create an invoice", permission: "invoices:write", icon: FileText },
];

function isoDaysAgo(days: number) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString().slice(0, 10);
}

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function todayLabel() {
  return new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function RecentSalesCard({ rows }: { rows: RecentTransaction[] }) {
  const navigate = useNavigate();
  const columns = [
    {
      key: "reference",
      header: "Reference",
      render: (row: RecentTransaction) => (
        <span className="font-medium text-ink-900">{row.reference}</span>
      ),
    },
    { key: "customer", header: "Customer", render: (row: RecentTransaction) => row.customerName },
    {
      key: "amount",
      header: "Amount",
      align: "right" as const,
      render: (row: RecentTransaction) => (
        <span className="font-medium text-ink-900">{formatCurrency(row.amount)}</span>
      ),
    },
    {
      key: "status",
      header: "Payment",
      render: (row: RecentTransaction) => <PaymentBadge status={row.status} />,
    },
    {
      key: "date",
      header: "Date",
      align: "right" as const,
      render: (row: RecentTransaction) => <span className="text-ink-500">{formatDate(row.date)}</span>,
    },
  ];

  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <div>
          <CardTitle>Recent sales</CardTitle>
          <CardDescription>The latest sales recorded in this business</CardDescription>
        </div>
        <Link to="/sales" className="text-xs font-medium text-brand-700 hover:underline">
          View all
        </Link>
      </CardHeader>
      <CardContent className="px-0 pb-0 pt-2">
        <DataTable
          columns={columns}
          rows={rows}
          keyFor={(row) => row.id}
          onRowClick={(row) => navigate(`/sales/${row.id}`)}
          emptyTitle="No sales recorded yet"
          emptyDescription="Record your first sale and it will appear here."
        />
      </CardContent>
    </Card>
  );
}

export default function OwnerDashboard() {
  const { user } = useAuth();
  const { currentBusiness } = useBusiness();
  const { can } = usePermissions();

  const [range, setRange] = useState<DashboardRange>("month");
  const [from, setFrom] = useState(() => isoDaysAgo(30));
  const [to, setTo] = useState(() => new Date().toISOString().slice(0, 10));

  const { data, loading, error, reload } = useFetch(
    () => dashboardService.get({ range, from, to }),
    [range, from, to, currentBusiness?.id],
  );

  const firstName = user?.name.split(" ")[0] ?? "there";
  const actions = useMemo(() => QUICK_ACTIONS.filter((action) => can(action.permission)), [can]);

  const isEmptyWorkspace =
    !loading &&
    data !== null &&
    data.stats.products === 0 &&
    data.stats.sales === 0 &&
    data.stats.customers === 0 &&
    data.stats.expenses === 0;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Overview"
        title={`${greeting()}, ${firstName}`}
        description={currentBusiness ? `${currentBusiness.name} · ${todayLabel()}` : todayLabel()}
        actions={
          <>
            <Segmented
              items={RANGES.map((item) => ({ key: item.key, label: item.label }))}
              value={range}
              onChange={(key) => setRange(key as DashboardRange)}
            />
            {can("reports:view") ? (
              <Link to="/reports" className="hidden sm:block">
                <Button variant="secondary" size="sm">
                  Reports
                </Button>
              </Link>
            ) : null}
            {can("sales:write") ? (
              <Link to="/sales/new">
                <Button size="sm" leftIcon={<Plus className="h-3.5 w-3.5" />}>
                  New sale
                </Button>
              </Link>
            ) : null}
          </>
        }
      />

      {range === "custom" ? (
        <div className="flex flex-wrap items-end gap-2 rounded-lg border border-line bg-white px-4 py-3">
          <CalendarDays className="mb-2 h-4 w-4 text-ink-400" />
          <Field label="From" htmlFor="dash-from" className="w-36">
            <Input id="dash-from" type="date" value={from} onChange={(event) => setFrom(event.target.value)} />
          </Field>
          <Field label="To" htmlFor="dash-to" className="w-36">
            <Input id="dash-to" type="date" value={to} onChange={(event) => setTo(event.target.value)} />
          </Field>
        </div>
      ) : null}

      {error ? (
        <Card>
          <ErrorState message={error} onRetry={reload} />
        </Card>
      ) : loading || !data ? (
        <div className="space-y-4">
          <div className="h-[104px] animate-pulse rounded-lg border border-line bg-white" />
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="h-72 animate-pulse rounded-lg border border-line bg-white lg:col-span-2" />
            <div className="h-72 animate-pulse rounded-lg border border-line bg-white" />
          </div>
        </div>
      ) : (
        <>
          {isEmptyWorkspace ? (
            <div className="flex flex-col gap-3 rounded-lg border border-brand-100 bg-brand-50/50 px-4 py-3.5 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-ink-900">Your workspace is ready</p>
                <p className="mt-0.5 text-xs leading-relaxed text-ink-600">
                  Add your products, then record a sale. Every figure here comes from what you enter.
                </p>
              </div>
              {can("products:write") ? (
                <Link to="/products/new">
                  <Button size="sm" variant="secondary">
                    Add first product
                  </Button>
                </Link>
              ) : null}
            </div>
          ) : null}

          <MetricStrip
            items={[
              {
                label: "Revenue",
                value: formatCurrency(data.stats.revenue),
                hint: data.periodLabel,
              },
              { label: "Sales", value: String(data.stats.sales), hint: "recorded" },
              { label: "Expenses", value: formatCurrency(data.stats.expenses), hint: data.periodLabel },
              {
                label: "Profit",
                value: formatCurrency(data.stats.profit),
                hint: "Revenue − expenses",
                tone: data.stats.profit < 0 ? "negative" : "default",
              },
              {
                label: "Outstanding",
                value: formatCurrency(data.stats.outstanding),
                hint: `${data.stats.customers} customer${data.stats.customers === 1 ? "" : "s"}`,
              },
            ]}
          />

          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <div>
                  <CardTitle>Sales performance</CardTitle>
                  <CardDescription>Revenue over {data.periodLabel.toLowerCase()}</CardDescription>
                </div>
                {can("reports:view") ? (
                  <Link
                    to="/reports"
                    className="inline-flex items-center gap-1 text-xs font-medium text-brand-700 hover:underline"
                  >
                    Full report <ArrowRight className="h-3 w-3" />
                  </Link>
                ) : null}
              </CardHeader>
              <CardContent>
                {data.stats.sales ? (
                  <SalesAreaChart
                    data={data.series.map((point) => ({ label: point.label, revenue: point.revenue }))}
                  />
                ) : (
                  <EmptyState
                    title="No sales in this period"
                    description="Record a sale, or choose a different period to see earlier figures."
                    icon={<Receipt className="h-[18px] w-[18px]" />}
                    action={
                      can("sales:write") ? (
                        <Link to="/sales/new">
                          <Button size="sm">Record a sale</Button>
                        </Link>
                      ) : undefined
                    }
                  />
                )}
              </CardContent>
            </Card>

            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>At a glance</CardTitle>
                </CardHeader>
                <dl className="divide-y divide-line">
                  {[
                    { label: "Products", value: String(data.stats.products), to: "/products" },
                    { label: "Low stock", value: String(data.stats.lowStock), to: "/inventory" },
                    { label: "Customers", value: String(data.stats.customers), to: "/customers" },
                  ].map((row) => (
                    <div key={row.label} className="flex items-center justify-between px-4 py-2.5 sm:px-5">
                      <dt className="text-sm text-ink-500">{row.label}</dt>
                      <dd className="flex items-center gap-2">
                        <span className="tnum text-sm font-medium text-ink-900">{row.value}</span>
                        <Link to={row.to} aria-label={`Open ${row.label}`} className="text-ink-300 hover:text-brand-700">
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </dd>
                    </div>
                  ))}
                </dl>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Quick actions</CardTitle>
                </CardHeader>
                <div className="p-1.5">
                  {actions.length ? (
                    actions.map((action) => {
                      const Icon = action.icon;
                      return (
                        <Link
                          key={action.to}
                          to={action.to}
                          className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-ink-700 transition-colors hover:bg-ink-50 hover:text-ink-900"
                        >
                          <Icon className="h-4 w-4 text-ink-400" strokeWidth={1.75} />
                          <span className="flex-1 truncate">{action.label}</span>
                          <ArrowRight className="h-3.5 w-3.5 text-ink-300" />
                        </Link>
                      );
                    })
                  ) : (
                    <p className="px-2.5 py-4 text-xs leading-relaxed text-ink-500">
                      Your role does not create records. Use the sidebar to open your sections.
                    </p>
                  )}
                </div>
              </Card>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <RecentSalesCard rows={data.recentSales} />

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Low stock</CardTitle>
                  <CardDescription>Reorder before these run out</CardDescription>
                </div>
                <Link to="/inventory" className="text-xs font-medium text-brand-700 hover:underline">
                  Manage
                </Link>
              </CardHeader>
              <CardContent className="pt-2">
                {data.lowStockProducts.length ? (
                  <ul className="divide-y divide-line">
                    {data.lowStockProducts.map((product) => (
                      <li key={product.id} className="flex items-center gap-2 py-2.5">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm text-ink-800">{product.name}</p>
                          <p className="text-2xs text-ink-400">Reorder at {product.reorderLevel}</p>
                        </div>
                        <span className="tnum text-xs font-medium text-amber-700">{product.quantity} left</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="py-6 text-center text-xs text-ink-500">
                    {data.stats.products
                      ? "Every product is above its reorder level."
                      : "Add products to start tracking stock levels."}
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <div>
                  <CardTitle>Recent activity</CardTitle>
                  <CardDescription>Sales, stock changes, payments and expenses</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="pt-3">
                <ActivityFeed events={data.activity} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Customers who owe you</CardTitle>
                  <CardDescription>Unpaid balances on recorded sales</CardDescription>
                </div>
                <CreditCard className="h-4 w-4 text-ink-300" />
              </CardHeader>
              <CardContent className="pt-1">
                {data.outstandingCustomers.length ? (
                  <ul className="divide-y divide-line">
                    {data.outstandingCustomers.map((customer) => (
                      <li key={customer.id}>
                        <Link
                          to={`/customers/${customer.id}`}
                          className="flex items-center justify-between gap-3 py-2.5 text-sm transition-colors hover:text-ink-900"
                        >
                          <span className="truncate text-ink-700">{customer.name}</span>
                          <span className="tnum font-medium text-rose-600">
                            {formatCurrency(customer.outstanding)}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="py-6 text-center text-xs text-ink-500">
                    Nothing outstanding. Part-paid and unpaid sales appear here.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
