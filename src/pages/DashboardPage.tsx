import { Link, useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  CreditCard,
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
import { ErrorState } from "@/components/ui/EmptyState";
import { SalesAreaChart } from "@/components/charts/SalesAreaChart";
import { useFetch } from "@/hooks/useFetch";
import { dashboardService, type DashboardData } from "@/services/dashboardService";
import { useAuth } from "@/contexts/AuthContext";
import { useBusiness } from "@/contexts/BusinessContext";
import type { RecentTransaction } from "@/types";
import { formatCurrency, formatDate } from "@/utils/format";

const QUICK_ACTIONS = [
  { to: "/sales/new", label: "Record a sale", hint: "Add items and take payment", icon: Receipt },
  { to: "/products/new", label: "Add a product", hint: "New stock with prices", icon: Package },
  { to: "/customers/new", label: "Add a customer", hint: "Track balances and history", icon: Users },
  { to: "/expenses/new", label: "Log an expense", hint: "Keep spending in view", icon: Wallet },
];

function StatGrid({ data }: { data: DashboardData }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <StatCard
        label="Total revenue"
        value={formatCurrency(data.revenue)}
        change={data.revenueChange}
        icon={<TrendingUp className="h-4 w-4" />}
        tone="brand"
        hint="vs previous 30 days"
      />
      <StatCard
        label="Total sales"
        value={String(data.orders)}
        change={data.ordersChange}
        icon={<Receipt className="h-4 w-4" />}
        tone="accent"
        hint="orders recorded"
      />
      <StatCard
        label="Total expenses"
        value={formatCurrency(data.expenses)}
        change={data.expensesChange}
        invertChange
        icon={<Wallet className="h-4 w-4" />}
        tone="amber"
        hint="last 30 days"
      />
      <StatCard
        label="Total products"
        value={String(data.products)}
        icon={<Package className="h-4 w-4" />}
        tone="sky"
        hint={`${data.lowStock} need restocking`}
      />
      <StatCard
        label="Low-stock products"
        value={String(data.lowStock)}
        icon={<AlertTriangle className="h-4 w-4" />}
        tone="violet"
        hint="at or below reorder level"
      />
      <StatCard
        label="Outstanding debts"
        value={formatCurrency(data.outstandingDebt)}
        icon={<CreditCard className="h-4 w-4" />}
        tone="rose"
        hint={`${data.customers} customers`}
      />
    </div>
  );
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
    {
      key: "customer",
      header: "Customer",
      render: (row: RecentTransaction) => row.customerName,
    },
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
      render: (row: RecentTransaction) => (
        <span className="text-ink-500">{formatDate(row.date)}</span>
      ),
    },
  ];

  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <div>
          <CardTitle>Recent transactions</CardTitle>
          <CardDescription>Latest sales recorded in this business</CardDescription>
        </div>
        <Link to="/sales" className="text-xs font-semibold text-brand-700 hover:underline">
          View all sales
        </Link>
      </CardHeader>
      <CardContent className="px-0 pb-0 pt-4">
        <DataTable
          columns={columns}
          rows={rows}
          keyFor={(row) => row.id}
          onRowClick={(row) => navigate(`/sales/${row.id}`)}
          emptyTitle="No sales yet"
          emptyDescription="Record your first sale and it will show up here."
        />
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { currentBusiness } = useBusiness();
  const { data, loading, error, reload } = useFetch(
    () => dashboardService.get(),
    [currentBusiness?.id],
  );

  const firstName = user?.name.split(" ")[0] ?? "there";

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Overview"
        title={`Welcome back, ${firstName}`}
        description={
          currentBusiness
            ? `Here is how ${currentBusiness.name} is doing over the last 30 days.`
            : "Here is how your business is doing."
        }
        actions={
          <>
            <Link to="/reports">
              <Button variant="secondary">View reports</Button>
            </Link>
            <Link to="/sales/new">
              <Button leftIcon={<Receipt className="h-4 w-4" />}>New sale</Button>
            </Link>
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
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-28 animate-pulse rounded-2xl bg-white shadow-card" />
          ))}
        </div>
      ) : (
        <>
          <StatGrid data={data} />

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <div>
                  <CardTitle>Sales overview</CardTitle>
                  <CardDescription>Revenue over the last six months</CardDescription>
                </div>
                <Link
                  to="/reports"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline"
                >
                  Full report <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </CardHeader>
              <CardContent>
                <SalesAreaChart data={data.series} />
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
                {QUICK_ACTIONS.map((action) => {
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
                        <span className="block text-[13px] font-semibold text-ink-800">
                          {action.label}
                        </span>
                        <span className="block text-[11px] text-ink-400">{action.hint}</span>
                      </span>
                      <ArrowRight className="h-4 w-4 text-ink-300 transition group-hover:text-brand-600" />
                    </Link>
                  );
                })}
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
                  <p className="py-6 text-center text-xs text-ink-400">Everything is well stocked.</p>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <RecentSalesCard rows={data.recentSales} />
            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Outstanding balances</CardTitle>
                  <CardDescription>Customers who still owe</CardDescription>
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
                      <span className="font-semibold text-rose-600">
                        {formatCurrency(customer.outstanding)}
                      </span>
                    </Link>
                  ))
                ) : (
                  <p className="py-6 text-center text-xs text-ink-400">No outstanding balances.</p>
                )}
              </CardContent>
            </Card>
          </div>

          <RecentSalesCard rows={data.recentSales} />
        </>
      )}
    </div>
  );
}
