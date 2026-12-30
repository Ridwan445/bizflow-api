import { Link } from "react-router-dom";
import { AlertTriangle, Boxes, Package, Receipt, ShoppingCart, Users } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { MetricStrip, type MetricItem } from "@/components/ui/Metric";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { PaymentBadge } from "@/components/ui/Badge";
import { DataTable } from "@/components/ui/Table";
import { EmptyState } from "@/components/ui/EmptyState";
import { useFetch } from "@/hooks/useFetch";
import { useAuth } from "@/contexts/AuthContext";
import { useBusiness } from "@/contexts/BusinessContext";
import { usePermissions } from "@/hooks/usePermissions";
import { dashboardService } from "@/services/dashboardService";
import { saleService } from "@/services/saleService";
import type { Sale } from "@/types";
import { formatCurrency, formatDate } from "@/utils/format";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function todayLabel() {
  return new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

/**
 * The staff workspace: only what someone needs while serving customers today.
 * Every block below is tied to a permission — if the owner has not granted a
 * section, it is not rendered at all, not shown disabled or locked.
 */
export default function StaffDashboard() {
  const { user } = useAuth();
  const { currentBusiness } = useBusiness();
  const { can } = usePermissions();

  const showSales = can("sales:view");
  const showInventory = can("inventory:view");
  const showProducts = can("products:view");
  const showCustomers = can("customers:view");

  const today = todayIso();
  const firstName = user?.name.split(" ")[0] ?? "there";

  const { data: overview } = useFetch(
    () => (showInventory ? dashboardService.get({ range: "today" }) : Promise.resolve(null)),
    [currentBusiness?.id, showInventory],
  );
  const { data: sales, loading: salesLoading, error: salesError, reload } = useFetch(
    () =>
      showSales
        ? saleService.list({ from: today, to: today, pageSize: 100 })
        : Promise.resolve({ items: [] as Sale[] }),
    [currentBusiness?.id, today, showSales],
  );

  const mySales = (sales?.items ?? []).filter((sale) => sale.createdBy === user?.name);
  const collected = mySales.reduce((total, sale) => total + sale.amountPaid, 0);
  const lowStock = overview?.lowStockProducts ?? [];

  const metrics: MetricItem[] = [];
  if (showSales) {
    metrics.push(
      { label: "My sales today", value: String(mySales.length), hint: "recorded by you" },
      { label: "Collected today", value: formatCurrency(collected), hint: "payments you took" },
    );
  }
  if (showInventory) {
    metrics.push({
      label: "Low stock",
      value: String(overview?.stats.lowStock ?? 0),
      hint: "items to check",
    });
  }

  const hasWorkspace = showSales || showInventory || showProducts || showCustomers;

  const columns = [
    {
      key: "reference",
      header: "Reference",
      render: (row: Sale) => <span className="font-medium text-ink-900">{row.reference}</span>,
    },
    { key: "customer", header: "Customer", render: (row: Sale) => row.customerName },
    {
      key: "amount",
      header: "Amount",
      align: "right" as const,
      render: (row: Sale) => <span className="font-medium text-ink-900">{formatCurrency(row.total)}</span>,
    },
    { key: "status", header: "Payment", render: (row: Sale) => <PaymentBadge status={row.status} /> },
    {
      key: "time",
      header: "Date",
      align: "right" as const,
      render: (row: Sale) => <span className="text-ink-500">{formatDate(row.createdAt)}</span>,
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="My dashboard"
        title={`${greeting()}, ${firstName}`}
        description={`${currentBusiness?.name ?? "Your business"} · ${todayLabel()}`}
        actions={
          can("sales:write") ? (
            <Link to="/sales/new">
              <Button size="sm" leftIcon={<ShoppingCart className="h-3.5 w-3.5" />}>
                Start a sale
              </Button>
            </Link>
          ) : undefined
        }
      />

      {!hasWorkspace ? (
        <Card>
          <EmptyState
            title="No sections have been shared with you yet"
            description="The business owner decides what your account can open. Ask them to grant the sections you need, then reload this page."
            icon={<Users className="h-[18px] w-[18px]" />}
            action={
              <Link to="/settings/profile">
                <Button variant="secondary" size="sm">
                  View my profile
                </Button>
              </Link>
            }
          />
        </Card>
      ) : null}

      {metrics.length ? <MetricStrip items={metrics} /> : null}

      {hasWorkspace ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {can("sales:write") ? (
            <Link
              to="/sales/new"
              className="flex items-center gap-2.5 rounded-lg border border-line bg-white px-4 py-3.5 transition-colors hover:border-brand-200 hover:bg-brand-50/40"
            >
              <ShoppingCart className="h-4 w-4 text-brand-700" strokeWidth={1.75} />
              <span className="min-w-0">
                <span className="block text-sm font-medium text-ink-900">Start a sale</span>
                <span className="block text-2xs text-ink-500">Take an order and payment</span>
              </span>
            </Link>
          ) : null}
          {showProducts ? (
            <Link
              to="/products"
              className="flex items-center gap-2.5 rounded-lg border border-line bg-white px-4 py-3.5 transition-colors hover:border-brand-200"
            >
              <Package className="h-4 w-4 text-ink-400" strokeWidth={1.75} />
              <span className="min-w-0">
                <span className="block text-sm font-medium text-ink-900">Products</span>
                <span className="block text-2xs text-ink-500">Check prices and details</span>
              </span>
            </Link>
          ) : null}
          {showInventory ? (
            <Link
              to="/inventory"
              className="flex items-center gap-2.5 rounded-lg border border-line bg-white px-4 py-3.5 transition-colors hover:border-brand-200"
            >
              <Boxes className="h-4 w-4 text-ink-400" strokeWidth={1.75} />
              <span className="min-w-0">
                <span className="block text-sm font-medium text-ink-900">Inventory</span>
                <span className="block text-2xs text-ink-500">See what is on the shelf</span>
              </span>
            </Link>
          ) : null}
          {showCustomers ? (
            <Link
              to="/customers"
              className="flex items-center gap-2.5 rounded-lg border border-line bg-white px-4 py-3.5 transition-colors hover:border-brand-200"
            >
              <Users className="h-4 w-4 text-ink-400" strokeWidth={1.75} />
              <span className="min-w-0">
                <span className="block text-sm font-medium text-ink-900">Customers</span>
                <span className="block text-2xs text-ink-500">Find details before a sale</span>
              </span>
            </Link>
          ) : null}
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-3">
        {showSales ? (
          <Card className={showInventory ? "lg:col-span-2" : "lg:col-span-3"}>
            <CardHeader>
              <div>
                <CardTitle>My recent sales</CardTitle>
                <CardDescription>Sales you recorded today</CardDescription>
              </div>
              <Link to="/sales" className="text-xs font-medium text-brand-700 hover:underline">
                All sales
              </Link>
            </CardHeader>
            <CardContent className="px-0 pb-0 pt-2">
              <DataTable
                columns={columns}
                rows={mySales.slice(0, 6)}
                keyFor={(row) => row.id}
                loading={salesLoading}
                error={salesError}
                onRetry={reload}
                emptyTitle="No sales yet today"
                emptyDescription="Sales you record appear here with their payment status."
              />
            </CardContent>
          </Card>
        ) : null}

        {showInventory ? (
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Low stock</CardTitle>
                <CardDescription>Tell the owner what needs restocking</CardDescription>
              </div>
              <Link to="/inventory" className="text-xs font-medium text-brand-700 hover:underline">
                Open
              </Link>
            </CardHeader>
            <CardContent className="pt-2">
              {lowStock.length ? (
                <ul className="divide-y divide-line">
                  {lowStock.map((product) => (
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
                <p className="py-6 text-center text-xs text-ink-500">Nothing is running low right now.</p>
              )}
            </CardContent>
          </Card>
        ) : null}
      </div>

      {showSales && !showInventory ? (
        <p className="flex items-center gap-1.5 text-2xs text-ink-400">
          <Receipt className="h-3.5 w-3.5" />
          Only the sections your business has given you access to are shown here.
        </p>
      ) : null}
    </div>
  );
}
