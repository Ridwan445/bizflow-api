import { Link } from "react-router-dom";
import { AlertTriangle, Boxes, Package, Receipt, ShoppingCart, Users } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { PaymentBadge } from "@/components/ui/Badge";
import { DataTable } from "@/components/ui/Table";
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
 * No profit figures, expenses, reports or team settings.
 */
export default function StaffDashboard() {
  const { user } = useAuth();
  const { currentBusiness } = useBusiness();
  const { can } = usePermissions();

  const today = todayIso();
  const firstName = user?.name.split(" ")[0] ?? "there";

  const { data: overview } = useFetch(
    () => dashboardService.get({ range: "today" }),
    [currentBusiness?.id],
  );
  const { data: sales, loading: salesLoading, error: salesError, reload } = useFetch(
    () => saleService.list({ from: today, to: today, pageSize: 100 }),
    [currentBusiness?.id, today],
  );

  const mySales = (sales?.items ?? []).filter((sale) => sale.createdBy === user?.name);
  const collected = mySales.reduce((total, sale) => total + sale.amountPaid, 0);
  const lowStock = overview?.lowStockProducts ?? [];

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
      render: (row: Sale) => <span className="font-semibold text-ink-900">{formatCurrency(row.total)}</span>,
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
              <Button leftIcon={<ShoppingCart className="h-4 w-4" />}>Start a sale</Button>
            </Link>
          ) : undefined
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="My sales today"
          value={String(mySales.length)}
          icon={<Receipt className="h-4 w-4" />}
          tone="brand"
          hint="recorded by you"
        />
        <StatCard
          label="Collected today"
          value={formatCurrency(collected)}
          icon={<ShoppingCart className="h-4 w-4" />}
          tone="accent"
          hint="payments you took"
        />
        <StatCard
          label="Low stock"
          value={String(overview?.stats.lowStock ?? 0)}
          icon={<AlertTriangle className="h-4 w-4" />}
          tone="amber"
          hint="items to check"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {can("sales:write") ? (
          <Link
            to="/sales/new"
            className="flex items-center gap-3 rounded-2xl border border-brand-100 bg-brand-50/50 p-4 transition hover:border-brand-200 hover:bg-brand-50"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white">
              <ShoppingCart className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-[13px] font-semibold text-ink-900">Sales / POS</span>
              <span className="block text-[11px] text-ink-500">Take an order and payment</span>
            </span>
          </Link>
        ) : null}
        {can("products:view") ? (
          <Link
            to="/products"
            className="flex items-center gap-3 rounded-2xl border border-ink-200/70 bg-white p-4 transition hover:border-brand-200"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink-100 text-ink-600">
              <Package className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-[13px] font-semibold text-ink-900">Products</span>
              <span className="block text-[11px] text-ink-500">Check prices and details</span>
            </span>
          </Link>
        ) : null}
        {can("inventory:view") ? (
          <Link
            to="/inventory"
            className="flex items-center gap-3 rounded-2xl border border-ink-200/70 bg-white p-4 transition hover:border-brand-200"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink-100 text-ink-600">
              <Boxes className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-[13px] font-semibold text-ink-900">Inventory</span>
              <span className="block text-[11px] text-ink-500">See what is on the shelf</span>
            </span>
          </Link>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>My recent sales</CardTitle>
              <CardDescription>Sales you recorded today</CardDescription>
            </div>
            {can("sales:view") ? (
              <Link to="/sales" className="text-xs font-semibold text-brand-700 hover:underline">
                All sales
              </Link>
            ) : null}
          </CardHeader>
          <CardContent className="px-0 pb-0 pt-4">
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

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Low stock</CardTitle>
              <CardDescription>Tell the owner what needs restocking</CardDescription>
            </div>
            {can("inventory:view") ? (
              <Link to="/inventory" className="text-xs font-semibold text-brand-700 hover:underline">
                Open
              </Link>
            ) : null}
          </CardHeader>
          <CardContent className="pt-4">
            {lowStock.length ? (
              <ul className="space-y-2.5">
                {lowStock.map((product) => (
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
                Nothing is running low right now.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {can("customers:view") ? (
        <Card>
          <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <Users className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[13px] font-semibold text-ink-900">Looking for a customer?</p>
                <p className="text-[11px] text-ink-500">Find their details before you ring up a sale.</p>
              </div>
            </div>
            <Link to="/customers">
              <Button variant="secondary" size="sm">
                Open customers
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
