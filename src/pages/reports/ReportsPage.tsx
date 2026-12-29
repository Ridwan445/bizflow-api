import { useState } from "react";
import type { ReactNode } from "react";
import {
  Banknote,
  Boxes,
  Coins,
  Receipt,
  Scale,
  ShoppingCart,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Tabs } from "@/components/ui/Tabs";
import { StatCard } from "@/components/ui/StatCard";
import { DataTable, type Column } from "@/components/ui/Table";
import { Field, Input } from "@/components/ui/Input";
import { ErrorState } from "@/components/ui/EmptyState";
import { StockBadge } from "@/components/ui/Badge";
import { SalesAreaChart } from "@/components/charts/SalesAreaChart";
import { ProfitLineChart } from "@/components/charts/ProfitLineChart";
import { CategoryDonutChart } from "@/components/charts/CategoryDonutChart";
import { useFetch } from "@/hooks/useFetch";
import { useBusiness } from "@/contexts/BusinessContext";
import {
  reportService,
  type ExpenseReport,
  type InventoryReport,
  type ProfitReport,
  type SalesReport,
} from "@/services/reportService";
import { cn, formatCurrency, formatDate, formatNumber } from "@/utils/format";
import type { Product } from "@/types";

const TABS = [
  { key: "sales", label: "Sales" },
  { key: "inventory", label: "Inventory" },
  { key: "expenses", label: "Expenses" },
  { key: "profit", label: "Profit" },
];

type ReportTab = (typeof TABS)[number]["key"];

type ReportData =
  | { kind: "sales"; report: SalesReport }
  | { kind: "inventory"; report: InventoryReport }
  | { kind: "expenses"; report: ExpenseReport }
  | { kind: "profit"; report: ProfitReport };

type ProfitRow = ProfitReport["series"][number];

function isoDaysAgo(days: number) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString().slice(0, 10);
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function ReportSkeleton() {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((index) => (
          <div key={index} className="h-28 animate-pulse rounded-2xl border border-ink-200/70 bg-white shadow-card" />
        ))}
      </div>
      <div className="h-72 animate-pulse rounded-2xl border border-ink-200/70 bg-white shadow-card" />
      <div className="h-56 animate-pulse rounded-2xl border border-ink-200/70 bg-white shadow-card" />
    </div>
  );
}

function ChartFallback({ children }: { children: string }) {
  return <p className="py-12 text-center text-xs text-ink-400">{children}</p>;
}

function Panel({
  title,
  description,
  className,
  contentClassName,
  children,
}: {
  title: string;
  description?: string;
  className?: string;
  contentClassName?: string;
  children: ReactNode;
}) {
  return (
    <Card className={className}>
      <CardHeader>
        <div>
          <CardTitle>{title}</CardTitle>
          {description ? <CardDescription>{description}</CardDescription> : null}
        </div>
      </CardHeader>
      <CardContent className={contentClassName}>{children}</CardContent>
    </Card>
  );
}

export default function ReportsPage() {
  const { currentBusiness } = useBusiness();
  const [tab, setTab] = useState<ReportTab>("sales");
  const [from, setFrom] = useState(() => isoDaysAgo(180));
  const [to, setTo] = useState(() => todayIso());

  const { data, loading, error, reload } = useFetch(async (): Promise<ReportData> => {
    const range = { from: from || undefined, to: to || undefined };
    switch (tab) {
      case "sales":
        return { kind: "sales", report: await reportService.sales(range) };
      case "inventory":
        return { kind: "inventory", report: await reportService.inventory() };
      case "expenses":
        return { kind: "expenses", report: await reportService.expenses(range) };
      default:
        return { kind: "profit", report: await reportService.profit(range) };
    }
  }, [tab, from, to, currentBusiness?.id]);

  const lowStockColumns: Column<Product>[] = [
    {
      key: "product",
      header: "Product",
      render: (row) => (
        <div>
          <p className="font-semibold text-ink-900">{row.name}</p>
          <p className="mt-0.5 text-xs text-ink-400">{row.category}</p>
        </div>
      ),
    },
    { key: "sku", header: "SKU", render: (row) => <span className="text-ink-600">{row.sku}</span> },
    {
      key: "quantity",
      header: "Quantity",
      align: "right",
      render: (row) => <StockBadge quantity={row.quantity} reorderLevel={row.reorderLevel} />,
    },
    {
      key: "reorder",
      header: "Reorder level",
      align: "right",
      render: (row) => <span className="text-ink-600">{formatNumber(row.reorderLevel)}</span>,
    },
  ];

  const profitColumns: Column<ProfitRow>[] = [
    { key: "label", header: "Month", render: (row) => <span className="font-medium text-ink-900">{row.label}</span> },
    {
      key: "revenue",
      header: "Revenue",
      align: "right",
      render: (row) => <span className="text-ink-700">{formatCurrency(row.revenue)}</span>,
    },
    {
      key: "expenses",
      header: "Expenses",
      align: "right",
      render: (row) => <span className="text-ink-700">{formatCurrency(row.expenses)}</span>,
    },
    {
      key: "profit",
      header: "Profit",
      align: "right",
      render: (row) => (
        <span className={cn("font-semibold", row.profit >= 0 ? "text-emerald-600" : "text-rose-600")}>
          {formatCurrency(row.profit)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Insights"
        title="Reports"
        description="Revenue, stock and spending across the selected period."
      />

      <Card>
        <CardContent className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <Tabs items={TABS} value={tab} onChange={(key) => setTab(key as ReportTab)} />
          <div className="flex flex-wrap items-end gap-3">
            <Field label="From" htmlFor="report-from">
              <Input id="report-from" type="date" value={from} onChange={(event) => setFrom(event.target.value)} disabled={tab === "inventory"} />
            </Field>
            <Field label="To" htmlFor="report-to" hint={tab === "inventory" ? "Inventory ignores the date range" : undefined}>
              <Input id="report-to" type="date" value={to} onChange={(event) => setTo(event.target.value)} disabled={tab === "inventory"} />
            </Field>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <ReportSkeleton />
      ) : error ? (
        <Card>
          <ErrorState message={error} onRetry={reload} />
        </Card>
      ) : data?.kind === "sales" ? (
        <SalesSection report={data.report} from={from} to={to} />
      ) : data?.kind === "inventory" ? (
        <InventorySection report={data.report} columns={lowStockColumns} />
      ) : data?.kind === "expenses" ? (
        <ExpensesSection report={data.report} />
      ) : data?.kind === "profit" ? (
        <ProfitSection report={data.report} columns={profitColumns} />
      ) : null}
    </div>
  );
}

function SalesSection({ report, from, to }: { report: SalesReport; from: string; to: string }) {
  // The service returns a month series even when nothing was sold, so only chart real activity.
  const hasSales = report.series.some((point) => point.revenue > 0 || point.orders > 0);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Revenue" value={formatCurrency(report.revenue)} icon={<Banknote className="h-4 w-4" />} tone="brand" hint={`${formatNumber(report.units)} units sold`} />
        <StatCard label="Orders" value={formatNumber(report.orders)} icon={<ShoppingCart className="h-4 w-4" />} tone="accent" />
        <StatCard label="Average order" value={formatCurrency(report.averageOrder)} icon={<Scale className="h-4 w-4" />} tone="sky" />
        <StatCard label="Outstanding" value={formatCurrency(report.outstanding)} icon={<Wallet className="h-4 w-4" />} tone="rose" hint="Awaiting payment" />
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-3">
        <Panel title="Revenue trend" description={`${formatDate(from)} – ${formatDate(to)}`} className="xl:col-span-2">
          {hasSales ? (
            <SalesAreaChart data={report.series.map((point) => ({ label: point.label, revenue: point.revenue }))} />
          ) : (
            <ChartFallback>No sales recorded in this period. Record a sale or widen the date range.</ChartFallback>
          )}
        </Panel>

        <div className="space-y-4">
          <Panel title="Top products" description="Best sellers by revenue" contentClassName="space-y-3">
            {report.topProducts.slice(0, 6).map((product) => (
              <div key={product.name} className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink-800">{product.name}</p>
                  <p className="text-xs text-ink-400">{formatNumber(product.units)} units</p>
                </div>
                <span className="text-sm font-semibold text-ink-900">{formatCurrency(product.revenue)}</span>
              </div>
            ))}
            {!report.topProducts.length && <ChartFallback>No products sold in this period.</ChartFallback>}
          </Panel>

          <Panel title="Revenue by category" description="Share of revenue in the period">
            {report.byCategory.length ? (
              <CategoryDonutChart data={report.byCategory} />
            ) : (
              <ChartFallback>No categories to chart yet.</ChartFallback>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}

function InventorySection({ report, columns }: { report: InventoryReport; columns: Column<Product>[] }) {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Products" value={formatNumber(report.totalProducts)} icon={<Boxes className="h-4 w-4" />} tone="brand" />
        <StatCard label="Units in stock" value={formatNumber(report.totalUnits)} icon={<Coins className="h-4 w-4" />} tone="accent" />
        <StatCard label="Stock value at cost" value={formatCurrency(report.stockValue)} icon={<Banknote className="h-4 w-4" />} tone="sky" />
        <StatCard label="Retail value" value={formatCurrency(report.retailValue)} icon={<TrendingUp className="h-4 w-4" />} tone="violet" />
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-3">
        <Panel title="Low stock" description="At or below their reorder level" className="xl:col-span-2">
          <DataTable
            columns={columns}
            rows={report.lowStock}
            keyFor={(row) => row.id}
            emptyTitle="Nothing low on stock"
            emptyDescription="Every product is above its reorder level."
          />
        </Panel>

        <Panel title="Stock by category" description="Value held per category">
          {report.byCategory.length ? (
            <CategoryDonutChart data={report.byCategory.map((entry) => ({ name: entry.name, value: entry.value }))} />
          ) : (
            <ChartFallback>No stock to chart yet.</ChartFallback>
          )}
        </Panel>
      </div>
    </div>
  );
}

function ExpensesSection({ report }: { report: ExpenseReport }) {
  const total = report.byCategory.reduce((sum, entry) => sum + entry.value, 0);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total spend" value={formatCurrency(report.total)} icon={<Wallet className="h-4 w-4" />} tone="brand" />
        <StatCard label="Entries" value={formatNumber(report.entries)} icon={<Receipt className="h-4 w-4" />} tone="accent" />
        <StatCard label="Average per entry" value={formatCurrency(report.average)} icon={<Scale className="h-4 w-4" />} tone="amber" />
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-2">
        <Panel title="Spend by category" description="Where the money went">
          {report.byCategory.length ? (
            <CategoryDonutChart data={report.byCategory} />
          ) : (
            <ChartFallback>No expenses recorded in this period.</ChartFallback>
          )}
        </Panel>

        <Panel title="Category breakdown" description="Amount and share of total spending" contentClassName="divide-y divide-ink-100">
          {report.byCategory.map((entry) => (
            <div key={entry.name} className="flex items-center justify-between gap-3 py-2.5">
              <span className="text-sm font-medium text-ink-800">{entry.name}</span>
              <span className="flex items-baseline gap-2">
                <span className="text-sm font-semibold text-ink-900">{formatCurrency(entry.value)}</span>
                <span className="text-xs text-ink-400">
                  {total ? Math.round((entry.value / total) * 100) : 0}%
                </span>
              </span>
            </div>
          ))}
          {!report.byCategory.length && <ChartFallback>No categories to show.</ChartFallback>}
        </Panel>
      </div>
    </div>
  );
}

function ProfitSection({ report, columns }: { report: ProfitReport; columns: Column<ProfitRow>[] }) {
  // The service always returns a month series, so check for actual activity before charting.
  const hasActivity = report.series.some((point) => point.revenue > 0 || point.expenses > 0);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Revenue" value={formatCurrency(report.revenue)} icon={<Banknote className="h-4 w-4" />} tone="brand" />
        <StatCard label="Expenses" value={formatCurrency(report.expenses)} icon={<Wallet className="h-4 w-4" />} tone="rose" invertChange />
        <StatCard label="Profit" value={formatCurrency(report.profit)} icon={<TrendingUp className="h-4 w-4" />} tone="accent" hint={report.profit >= 0 ? "In the black" : "Trading at a loss"} />
        <StatCard label="Margin" value={`${report.margin.toFixed(1)}%`} icon={<Scale className="h-4 w-4" />} tone="sky" hint="Profit as a share of revenue" />
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-3">
        <Panel title="Revenue vs expenses" description="Month by month performance" className="xl:col-span-2">
          {hasActivity ? (
            <ProfitLineChart data={report.series.map((point) => ({ label: point.label, revenue: point.revenue, expenses: point.expenses }))} />
          ) : (
            <ChartFallback>No revenue or expenses recorded in this period. Record a sale or an expense to see the trend.</ChartFallback>
          )}
        </Panel>

        <Panel title="Monthly breakdown" description="Profit per month">
          <DataTable
            columns={columns}
            rows={hasActivity ? report.series : []}
            keyFor={(row) => row.label}
            emptyTitle="No months to show"
            emptyDescription="No sales or expenses recorded in this period."
          />
        </Panel>
      </div>
    </div>
  );
}
