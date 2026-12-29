import { useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, ArrowRight, CreditCard, FileText, TrendingUp, Wallet } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { DataTable } from "@/components/ui/Table";
import { ErrorState } from "@/components/ui/EmptyState";
import { Tabs } from "@/components/ui/Tabs";
import { useFetch } from "@/hooks/useFetch";
import { useAuth } from "@/contexts/AuthContext";
import { useBusiness } from "@/contexts/BusinessContext";
import { usePermissions } from "@/hooks/usePermissions";
import { dashboardService, type DashboardRange } from "@/services/dashboardService";
import { invoiceService, invoiceStatus } from "@/services/invoiceService";
import { paymentsService, type PaymentRecord } from "@/services/paymentsService";
import { formatCurrency, formatDate } from "@/utils/format";

const RANGES: { key: DashboardRange; label: string }[] = [
  { key: "today", label: "Today" },
  { key: "week", label: "This week" },
  { key: "month", label: "This month" },
  { key: "year", label: "This year" },
];

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

/**
 * The accountant workspace: money in, money out, what is still owed and the
 * reports that explain it. No stock, no team management, no business settings.
 */
export default function AccountantDashboard() {
  const { user } = useAuth();
  const { currentBusiness } = useBusiness();
  const { can } = usePermissions();

  const [range, setRange] = useState<DashboardRange>("month");

  const { data, loading, error, reload } = useFetch(
    () => dashboardService.get({ range }),
    [range, currentBusiness?.id],
  );
  const { data: invoices } = useFetch(
    () => invoiceService.list({ pageSize: 200 }),
    [currentBusiness?.id],
  );
  const { data: payments, loading: paymentsLoading } = useFetch(
    () => paymentsService.list({ pageSize: 5 }),
    [currentBusiness?.id],
  );

  const firstName = user?.name.split(" ")[0] ?? "there";
  const rows = invoices?.items ?? [];
  const openInvoices = rows.filter((invoice) => {
    const status = invoiceStatus(invoice);
    return status === "SENT" || status === "PARTIAL" || status === "OVERDUE";
  });
  const overdueInvoices = openInvoices.filter((invoice) => invoiceStatus(invoice) === "OVERDUE");
  const openValue = openInvoices.reduce(
    (total, invoice) => total + Math.max(invoice.total - invoice.amountPaid, 0),
    0,
  );
  const overdueValue = overdueInvoices.reduce(
    (total, invoice) => total + Math.max(invoice.total - invoice.amountPaid, 0),
    0,
  );

  const paymentColumns = [
    {
      key: "reference",
      header: "Reference",
      render: (row: PaymentRecord) => <span className="font-medium text-ink-900">{row.reference}</span>,
    },
    { key: "customer", header: "Customer", render: (row: PaymentRecord) => row.customerName },
    {
      key: "source",
      header: "From",
      render: (row: PaymentRecord) => (
        <span className="text-ink-500">{row.source === "SALE" ? "Sale" : "Invoice"}</span>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      align: "right" as const,
      render: (row: PaymentRecord) => (
        <span className="font-semibold text-ink-900">{formatCurrency(row.amount)}</span>
      ),
    },
    {
      key: "date",
      header: "Date",
      align: "right" as const,
      render: (row: PaymentRecord) => <span className="text-ink-500">{formatDate(row.date)}</span>,
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Finance"
        title={`${greeting()}, ${firstName}`}
        description={`${currentBusiness?.name ?? "This business"} · money in, money out and what is still owed`}
        actions={
          <>
            {can("reports:view") ? (
              <Link to="/reports">
                <Button variant="secondary">Financial reports</Button>
              </Link>
            ) : null}
            {can("invoices:write") ? (
              <Link to="/invoices/new">
                <Button leftIcon={<FileText className="h-4 w-4" />}>New invoice</Button>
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
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-28 animate-pulse rounded-2xl bg-white shadow-card" />
          ))}
        </div>
      ) : (
        <>
          <Card>
            <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[13px] font-medium text-ink-600">Financial period</p>
              <Tabs items={RANGES} value={range} onChange={(key) => setRange(key as DashboardRange)} />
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
              label="Outstanding"
              value={formatCurrency(data.stats.outstanding)}
              icon={<CreditCard className="h-4 w-4" />}
              tone="rose"
              hint="owed by customers"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <div>
                  <CardTitle>Recent payments</CardTitle>
                  <CardDescription>Money received against sales and invoices</CardDescription>
                </div>
                <Link to="/payments" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline">
                  All payments <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </CardHeader>
              <CardContent className="px-0 pb-0 pt-4">
                <DataTable
                  columns={paymentColumns}
                  rows={payments?.items ?? []}
                  keyFor={(row) => row.id}
                  loading={paymentsLoading}
                  emptyTitle="No payments recorded yet"
                  emptyDescription="Payments appear here when a sale or invoice is part-paid or paid."
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Invoices to collect</CardTitle>
                  <CardDescription>Sent, part-paid and overdue invoices</CardDescription>
                </div>
                {can("invoices:view") ? (
                  <Link to="/invoices" className="text-xs font-semibold text-brand-700 hover:underline">
                    Open
                  </Link>
                ) : null}
              </CardHeader>
              <CardContent className="space-y-4 pt-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">
                      Awaiting payment
                    </p>
                    <p className="mt-1 text-lg font-bold text-ink-900">{formatCurrency(openValue)}</p>
                  </div>
                  <span className="rounded-full bg-ink-100 px-2.5 py-1 text-[11px] font-semibold text-ink-600">
                    {openInvoices.length} invoice{openInvoices.length === 1 ? "" : "s"}
                  </span>
                </div>
                <div className="h-px bg-ink-100" />
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-400">
                      <AlertTriangle className="h-3.5 w-3.5 text-rose-500" /> Overdue
                    </p>
                    <p className="mt-1 text-lg font-bold text-rose-600">{formatCurrency(overdueValue)}</p>
                  </div>
                  <span className="rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-600">
                    {overdueInvoices.length} overdue
                  </span>
                </div>
                <p className="pt-1 text-[11px] leading-relaxed text-ink-400">
                  Balances are derived from the invoices recorded in this business.
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {can("expenses:view") ? (
              <Link
                to="/expenses"
                className="flex items-center gap-3 rounded-2xl border border-ink-200/70 bg-white p-4 transition hover:border-brand-200"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <Wallet className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[13px] font-semibold text-ink-900">Expenses</span>
                  <span className="block text-[11px] text-ink-500">Record and review spending</span>
                </span>
              </Link>
            ) : null}
            {can("customers:view") ? (
              <Link
                to="/balances"
                className="flex items-center gap-3 rounded-2xl border border-ink-200/70 bg-white p-4 transition hover:border-brand-200"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                  <CreditCard className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[13px] font-semibold text-ink-900">Customer balances</span>
                  <span className="block text-[11px] text-ink-500">Who still owes money</span>
                </span>
              </Link>
            ) : null}
            {can("reports:view") ? (
              <Link
                to="/reports"
                className="flex items-center gap-3 rounded-2xl border border-ink-200/70 bg-white p-4 transition hover:border-brand-200"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <TrendingUp className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[13px] font-semibold text-ink-900">Financial reports</span>
                  <span className="block text-[11px] text-ink-500">Revenue, expenses and profit</span>
                </span>
              </Link>
            ) : null}
          </div>
        </>
      )}
    </div>
  );
}
