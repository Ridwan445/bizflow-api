import { useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, ArrowRight, FileText, Plus } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { MetricStrip } from "@/components/ui/Metric";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { DataTable } from "@/components/ui/Table";
import { ErrorState } from "@/components/ui/EmptyState";
import { Segmented } from "@/components/ui/Segmented";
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
  { key: "week", label: "Week" },
  { key: "month", label: "Month" },
  { key: "year", label: "Year" },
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
        <span className="font-medium text-ink-900">{formatCurrency(row.amount)}</span>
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
            <Segmented
              items={RANGES.map((item) => ({ key: item.key, label: item.label }))}
              value={range}
              onChange={(key) => setRange(key as DashboardRange)}
            />
            {can("invoices:write") ? (
              <Link to="/invoices/new">
                <Button size="sm" leftIcon={<Plus className="h-3.5 w-3.5" />}>
                  New invoice
                </Button>
              </Link>
            ) : null}
          </>
        }
      />

      {error ? (
        <Card>
          <ErrorState message={error} onRetry={reload} />
        </Card>
      ) : loading || !data ? (
        <div className="h-[104px] animate-pulse rounded-lg border border-line bg-white" />
      ) : (
        <>
          <MetricStrip
            items={[
              { label: "Revenue", value: formatCurrency(data.stats.revenue), hint: data.periodLabel },
              { label: "Expenses", value: formatCurrency(data.stats.expenses), hint: data.periodLabel },
              {
                label: "Profit",
                value: formatCurrency(data.stats.profit),
                hint: "Revenue − expenses",
                tone: data.stats.profit < 0 ? "negative" : "default",
              },
              { label: "Outstanding", value: formatCurrency(data.stats.outstanding), hint: "owed by customers" },
            ]}
          />

          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <div>
                  <CardTitle>Recent payments</CardTitle>
                  <CardDescription>Money received against sales and invoices</CardDescription>
                </div>
                <Link
                  to="/payments"
                  className="inline-flex items-center gap-1 text-xs font-medium text-brand-700 hover:underline"
                >
                  All payments <ArrowRight className="h-3 w-3" />
                </Link>
              </CardHeader>
              <CardContent className="px-0 pb-0 pt-2">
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
                  <CardDescription>Sent, part-paid and overdue</CardDescription>
                </div>
                {can("invoices:view") ? (
                  <Link to="/invoices" className="text-xs font-medium text-brand-700 hover:underline">
                    Open
                  </Link>
                ) : null}
              </CardHeader>
              <dl className="divide-y divide-line">
                <div className="flex items-start justify-between px-4 py-3 sm:px-5">
                  <div>
                    <dt className="text-2xs uppercase tracking-[0.06em] text-ink-500">Awaiting payment</dt>
                    <dd className="tnum mt-1 text-lg font-semibold text-ink-900">
                      {formatCurrency(openValue)}
                    </dd>
                  </div>
                  <span className="tnum text-xs text-ink-500">{openInvoices.length} invoices</span>
                </div>
                <div className="flex items-start justify-between px-4 py-3 sm:px-5">
                  <div>
                    <dt className="flex items-center gap-1.5 text-2xs uppercase tracking-[0.06em] text-ink-500">
                      <AlertTriangle className="h-3 w-3 text-rose-500" /> Overdue
                    </dt>
                    <dd className="tnum mt-1 text-lg font-semibold text-rose-600">
                      {formatCurrency(overdueValue)}
                    </dd>
                  </div>
                  <span className="tnum text-xs text-rose-600">{overdueInvoices.length} overdue</span>
                </div>
              </dl>
              <p className="border-t border-line px-4 py-2.5 text-2xs leading-relaxed text-ink-400 sm:px-5">
                Balances are derived from the invoices recorded in this business.
              </p>
            </Card>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-4">
            <span className="text-2xs uppercase tracking-[0.08em] text-ink-400">Go to</span>
            {can("expenses:view") ? (
              <Link to="/expenses" className="text-sm text-ink-600 hover:text-ink-900 hover:underline">
                Expenses
              </Link>
            ) : null}
            {can("customers:view") ? (
              <Link to="/balances" className="text-sm text-ink-600 hover:text-ink-900 hover:underline">
                Customer balances
              </Link>
            ) : null}
            {can("reports:view") ? (
              <Link to="/reports" className="text-sm text-ink-600 hover:text-ink-900 hover:underline">
                Financial reports
              </Link>
            ) : null}
            {can("invoices:view") ? (
              <Link to="/invoices" className="text-sm text-ink-600 hover:text-ink-900 hover:underline">
                Invoices
              </Link>
            ) : null}
            <Link
              to="/sales"
              className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-brand-700 hover:underline"
            >
              <FileText className="h-3.5 w-3.5" /> Sales records
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
