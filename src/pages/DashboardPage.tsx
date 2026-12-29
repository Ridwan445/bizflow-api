import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  FileText,
  Package,
  Receipt,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { PaymentBadge } from "@/components/ui/Badge";
import { DataTable } from "@/components/ui/Table";
import { EmptyState, ErrorState } from "@/components/ui/EmptyState";
import { Tabs } from "@/components/ui/Tabs";
import { Field, Input } from "@/components/ui/Input";
import { SalesAreaChart } from "@/components/charts/SalesAreaChart";
import { ActivityFeed } from "@/components/activity/ActivityFeed";
import { useFetch } from "@/hooks/useFetch";
import { dashboardService, type DashboardRange } from "@/services/dashboardService";
import { useAuth } from "@/contexts/AuthContext";
import { useBusiness } from "@/contexts/BusinessContext";
import type { RecentTransaction } from "@/types";
import { can, type Permission } from "@/utils/permissions";
import { formatCurrency, formatDate } from "@/utils/format";

const RANGES: { key: DashboardRange; label: string }[] = [
  { key: "today", label: "Today" },
  { key: "week", label: "This week" },
  { key: "month", label: "This month" },
  { key: "year", label: "This year" },
  { key: "custom", label: "Custom" },
];

const QUICK_ACTIONS: { to: string; label: string; hint: string; permission: Permission; icon: typeof Receipt }[] = [
  { to: "/sales/new", label: "Record a sale", hint: "Add items and take payment", permission: "sales:write", icon: Receipt },
  { to: "/products/new", label: "Add a product", hint: "New stock with prices", permission: "products:write", icon: Package },
  { to: "/customers/new", label: "Add a customer", hint: "Track balances and history", permission: "customers:write", icon: Users },
  { to: "/expenses/new", label: "Record an expense", hint: "Keep spending in view", permission: "expenses:write", icon: Wallet },
  { to: "/invoices/new", label: "Create an invoice", hint: "Bill a customer", permission: "invoices:write", icon: FileText },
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
      render: (row: RecentTransaction) => <span className="font-medium text-ink-900">{row.reference}</span>,
    },
    { key: "customer", header: "Customer", render: (row: RecentTransaction) => row.customerName },
    {
      key: "amount",
      header: "Amount",
      align: "right" as const,
      render: (row: RecentTransaction) => (
        <span className="font-semibold text-ink-900">{formatCurrency(row.amount)}</span>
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
        <Link to="/sales" className="text-xs font-semibold text-brand-700 hover:underline">
          View all
        </Link>
      </CardHeader>
      <CardContent className="px-0 pb-0 pt-4">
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

export default function DashboardPage() {
  const { user } = useAuth();
  const { currentBusiness } = useBusiness();
  const role = currentBusiness?.role ?? user?.role;

  const [range, setRange] = useState<DashboardRange>("month");
  const [from, setFrom] = useState(() => isoDaysAgo(30));
  const [to, setTo] = useState(() => new Date().toISOString().slice(0, 10));

  const { data, loading, error, reload } = useFetch(
    () => dashboardService.get({ range, from, to }),
    [range, from, to, currentBusiness?.id],
  );

  const firstName = user?.name.split(" ")[0] ?? "there";
  const actions = useMemo(
    () => QUICK_ACTIONS.filter((action) => can(role, action.permission)),
    [role],
  );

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
        description={
          currentBusiness
            ? `${currentBusiness.name} · ${todayLabel()}`
            : todayLabel()
        }
        actions={
          <>
            {can(role, "reports:view") ? (
              <Link to="/reports">
                <Button variant="secondary">View reports</Button>
              </Link>
            ) : null}
            {can(role, "sales:write") ? (
              <Link to="/sales/new">
                <Button leftIcon={<Receipt className="h-4 w-4" />}>Record sale</Button>
              </Link>
            ) : null}
          </>
        }
      />

      {error ? (
        <Card>
          <CardContent>
            <ErrorState message={error} onRetry={reload} />
          </CardContent>
        </Card>
      ) : loading || !data ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="h-28 animate-pulse rounded-2xl bg-white shadow-card" />
          ))}
        </div>
      ) : (
        <>
          {isEmptyWorkspace ? (
            <Card className="border-brand-100 bg-brand-50/40">
              <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white">
                  <CheckCircle2 className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink-900">
                    Your workspace is ready — let's add the first records
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-600">
                    Add your products, then record a sale. Every figure on this page comes from what
                    you enter, so nothing here is invented.
                  </p>
                </div>
                {can(role, "products:write") ? (
                  <Link to="/products/new">
                    <Button size="sm">Add first product</Button>
                  </Link>
                ) : null}
              </CardContent>
            </Card>
          ) : null}

          <Card>
            <CardContent className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-center gap-2 text-[13px] font-medium text-ink-600">
                <CalendarDays className="h-4 w-4 text-ink-400" />
                Sales period
              </div>
              <div className="flex flex-wrap items-end gap-3">
                <Tabs items={RANGES} value={range} onChange={(key) => setRange(key as DashboardRange)} />
                {range === "custom" ? (
                  <div className="flex items-end gap-2">
                    <Field label="From" htmlFor="dash-from">
                      <Input
                        id="dash-from"
                        type="date"
                        value={from}
                        onChange={(event) => setFrom(event.target.value)}
                      />
                    </Field>
                    <Field label="To" htmlFor="dash-to">
                      <Input
                        id="dash-to"
                        type="date"
                        value={to}
                        onChange={(event) => setTo(event.target.value)}
                      />
                    </Field>
                  </div>
                ) : null}
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Revenue"
              value={formatCurrency(data.stats.revenue)}
              change={data.changes.revenue ?? undefined}
              icon={<TrendingUp className="h-4 w-4" />}
              tone="brand"
              hint={data.periodLabel}
            />
            <StatCard
              label="Total sales"
              value={String(data.stats.sales)}
              change={data.changes.sales ?? undefined}
              icon={<Receipt className="h-4 w-4" />}
              tone="accent"
              hint="sales recorded"
            />
            <StatCard
              label="Expenses"
              value={formatCurrency(data.stats.expenses)}
              change={data.changes.expenses ?? undefined}
              invertChange
              icon={<Wallet className="h-4 w-4" />}
              tone="amber"
              hint={data.periodLabel}
            />
            <StatCard
              label="Profit"
              value={formatCurrency(data.stats.profit)}
              icon={<TrendingUp className="h-4 w-4" />}
              tone={data.stats.profit >= 0 ? "sky" : "rose"}
              hint="Revenue minus expenses"
            />
            <StatCard
              label="Products"
              value={String(data.stats.products)}
              icon={<Package className="h-4 w-4" />}
              tone="violet"
              hint="in your catalogue"
            />
            <StatCard
              label="Low stock"
              value={String(data.stats.lowStock)}
              icon={<AlertTriangle className="h-4 w-4" />}
              tone="amber"
              hint="at or below reorder level"
            />
            <StatCard
              label="Customers who owe you"
              value={formatCurrency(data.stats.outstanding)}
              icon={<CreditCard className="h-4 w-4" />}
              tone="rose"
              hint={`${data.stats.customers} customer${data.stats.customers === 1 ? "" : "s"}`}
            />
            <StatCard
              label="Customers"
              value={String(data.stats.customers)}
              icon={<Users className="h-4 w-4" />}
              tone="brand"
              hint="in this business"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <div>
                  <CardTitle>Sales performance</CardTitle>
                  <CardDescription>Revenue over {data.periodLabel.toLowerCase()}</CardDescription>
                </div>
                {can(role, "reports:view") ? (
                  <Link
                    to="/reports"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline"
                  >
                    Full report <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                ) : null}
              </CardHeader>
              <CardContent>
                {data.stats.sales ? (
                  <SalesAreaChart data={data.series.map((point) => ({ label: point.label, revenue: point.revenue }))} />
                ) : (
                  <EmptyState
                    title="No sales in this period"
                    description="Record a sale, or choose a different period to see earlier figures."
                    icon={<Receipt className="h-5 w-5" />}
                    action={
                      can(role, "sales:write") ? (
                        <Link to="/sales/new">
                          <Button size="sm">Record a sale</Button>
                        </Link>
                      ) : undefined
                    }
                  />
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Quick actions</CardTitle>
                  <CardDescription>Jump straight into the work</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="space-y-1.5 pt-2">
                {actions.length ? (
                  actions.map((action) => {
                    const Icon = action.icon;
                    return (
                      <Link
                        key={action.to}
                        to={action.to}
                        className="group flex items-center gap-3 rounded-xl px-2 py-2.5 transition hover:bg-ink-50"
                      >
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[13px] font-semibold text-ink-800">{action.label}</span>
                          <span className="block text-[11px] text-ink-400">{action.hint}</span>
                        </span>
                        <ArrowRight className="h-4 w-4 text-ink-300 transition group-hover:text-brand-600" />
                      </Link>
                    );
                  })
                ) : (
                  <p className="py-6 text-center text-xs text-ink-500">
                    Your role does not create records. Open the sections in the sidebar to see your work.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <RecentSalesCard rows={data.recentSales} />

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Low stock</CardTitle>
                  <CardDescription>Reorder before these run out</CardDescription>
                </div>
                <Link to="/inventory" className="text-xs font-semibold text-brand-700 hover:underline">
                  Manage
                </Link>
              </CardHeader>
              <CardContent className="pt-4">
                {data.lowStockProducts.length ? (
                  <ul className="space-y-2.5">
                    {data.lowStockProducts.map((product) => (
                      <li key={product.id} className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                          <AlertTriangle className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13px] font-medium text-ink-800">{product.name}</p>
                          <p className="text-[11px] text-ink-400">Reorder at {product.reorderLevel}</p>
                        </div>
                        <span className="rounded-md bg-amber-50 px-1.5 py-0.5 text-[11px] font-semibold text-amber-700">
                          {product.quantity} left
                        </span>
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

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <div>
                  <CardTitle>Recent activity</CardTitle>
                  <CardDescription>Sales, stock changes, payments and expenses</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="pt-2">
                <ActivityFeed events={data.activity} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Customers who owe you</CardTitle>
                  <CardDescription>Unpaid balances on recorded sales</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 pt-2">
                {data.outstandingCustomers.length ? (
                  data.outstandingCustomers.map((customer) => (
                    <Link
                      key={customer.id}
                      to={`/customers/${customer.id}`}
                      className="flex items-center justify-between gap-3 rounded-lg px-1 py-1.5 text-[13px] transition hover:bg-ink-50"
                    >
                      <span className="truncate text-ink-700">{customer.name}</span>
                      <span className="font-semibold text-rose-600">{formatCurrency(customer.outstanding)}</span>
                    </Link>
                  ))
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
