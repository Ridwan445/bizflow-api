import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertTriangle, FileText, Plus, Wallet } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { SearchInput } from "@/components/ui/SearchInput";
import { StatCard } from "@/components/ui/StatCard";
import { Tabs } from "@/components/ui/Tabs";
import { DataTable, type Column } from "@/components/ui/Table";
import { Pagination } from "@/components/ui/Pagination";
import { useFetch } from "@/hooks/useFetch";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useAuth } from "@/contexts/AuthContext";
import { useBusiness } from "@/contexts/BusinessContext";
import { invoiceService, invoiceStatus } from "@/services/invoiceService";
import { INVOICE_STATUS_LABELS } from "@/types";
import type { Invoice, InvoiceStatus } from "@/types";
import { can } from "@/utils/permissions";
import { cn, formatCurrency, formatDate, formatNumber } from "@/utils/format";

type StatusFilter = "ALL" | InvoiceStatus;

const PAGE_SIZE = 8;
/** One page big enough to total the whole workspace for the tab counts and stat cards. */
const SUMMARY_PAGE_SIZE = 500;

const STATUS_FILTERS: StatusFilter[] = ["ALL", "DRAFT", "SENT", "PARTIAL", "PAID", "OVERDUE", "CANCELLED"];

type BadgeTone = "neutral" | "info" | "warning" | "success" | "danger";

const STATUS_TONES: Record<InvoiceStatus, BadgeTone> = {
  DRAFT: "neutral",
  SENT: "info",
  PARTIAL: "warning",
  PAID: "success",
  OVERDUE: "danger",
  CANCELLED: "neutral",
};

function InvoiceStatusBadge({ invoice }: { invoice: Invoice }) {
  const status = invoiceStatus(invoice);
  return <Badge tone={STATUS_TONES[status]}>{INVOICE_STATUS_LABELS[status]}</Badge>;
}

export default function InvoicesPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { currentBusiness } = useBusiness();
  const role = currentBusiness?.role ?? user?.role;
  const canWrite = can(role, "invoices:write");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("ALL");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(PAGE_SIZE);

  const debouncedSearch = useDebouncedValue(search);

  const { data, loading, error, reload } = useFetch(
    () => invoiceService.list({ search: debouncedSearch, status, page, pageSize }),
    [currentBusiness?.id, debouncedSearch, status, page, pageSize],
  );

  /* Counts and the summary cards cover every invoice matching the search, not
     just the rows on the current page. */
  const { data: allInvoices, loading: summaryLoading, error: summaryError } = useFetch(
    () =>
      invoiceService.list({
        search: debouncedSearch,
        status: "ALL",
        page: 1,
        pageSize: SUMMARY_PAGE_SIZE,
      }),
    [currentBusiness?.id, debouncedSearch],
  );

  const summary = useMemo(() => {
    const rows = allInvoices?.items ?? [];
    const counts: Record<StatusFilter, number> = {
      ALL: rows.length,
      DRAFT: 0,
      SENT: 0,
      PARTIAL: 0,
      PAID: 0,
      OVERDUE: 0,
      CANCELLED: 0,
    };
    let totalInvoiced = 0;
    let paid = 0;
    let outstanding = 0;
    let overdue = 0;

    rows.forEach((invoice) => {
      const derived = invoiceStatus(invoice);
      counts[derived] += 1;
      if (derived === "CANCELLED") return;
      totalInvoiced += invoice.total;
      paid += invoice.amountPaid;
      if (derived === "OVERDUE") overdue += 1;
      if (derived !== "DRAFT") outstanding += Math.max(invoice.total - invoice.amountPaid, 0);
    });

    return { counts, totalInvoiced, paid, outstanding, overdue };
  }, [allInvoices]);

  /* The summary cards stay blank until the figures behind them are real. */
  const summaryPending = summaryLoading || Boolean(summaryError);

  const resetPage = () => setPage(1);

  const columns: Column<Invoice>[] = [
    {
      key: "number",
      header: "Invoice",
      render: (invoice) => <span className="font-semibold text-ink-900">{invoice.number}</span>,
    },
    {
      key: "customer",
      header: "Customer",
      render: (invoice) => <span className="text-ink-700">{invoice.customerName}</span>,
    },
    {
      key: "issueDate",
      header: "Issued",
      render: (invoice) => (
        <span className="whitespace-nowrap text-ink-500">{formatDate(invoice.issueDate)}</span>
      ),
    },
    {
      key: "dueDate",
      header: "Due",
      render: (invoice) => (
        <span
          className={cn(
            "whitespace-nowrap",
            invoiceStatus(invoice) === "OVERDUE" ? "font-semibold text-rose-600" : "text-ink-500",
          )}
        >
          {formatDate(invoice.dueDate)}
        </span>
      ),
    },
    {
      key: "total",
      header: "Total",
      align: "right",
      render: (invoice) => (
        <span className="font-semibold text-ink-900">{formatCurrency(invoice.total)}</span>
      ),
    },
    {
      key: "balance",
      header: "Balance",
      align: "right",
      render: (invoice) => {
        const balance = Math.max(invoice.total - invoice.amountPaid, 0);
        return (
          <div>
            <p className={cn("font-semibold", balance > 0 ? "text-ink-900" : "text-emerald-600")}>
              {formatCurrency(balance)}
            </p>
            {invoice.amountPaid > 0 ? (
              <p className="mt-0.5 text-xs text-ink-400">{formatCurrency(invoice.amountPaid)} paid</p>
            ) : null}
          </div>
        );
      },
    },
    {
      key: "status",
      header: "Status",
      render: (invoice) => <InvoiceStatusBadge invoice={invoice} />,
    },
  ];

  const total = data?.total ?? 0;
  const filtered = Boolean(debouncedSearch) || status !== "ALL";
  const invoiceCountLabel = `${formatNumber(summary.counts.ALL)} invoice${
    summary.counts.ALL === 1 ? "" : "s"
  }`;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Money"
        title="Invoices"
        description="Bill a customer, send the invoice and follow what has been paid and what is still owed."
        actions={
          canWrite ? (
            <Link to="/invoices/new">
              <Button leftIcon={<Plus className="h-4 w-4" />}>New invoice</Button>
            </Link>
          ) : undefined
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total invoiced"
          value={summaryPending ? "—" : formatCurrency(summary.totalInvoiced)}
          icon={<FileText className="h-4 w-4" />}
          tone="brand"
          hint={summaryPending ? undefined : `Across ${invoiceCountLabel}`}
        />
        <StatCard
          label="Paid"
          value={summaryPending ? "—" : formatCurrency(summary.paid)}
          icon={<Wallet className="h-4 w-4" />}
          tone="accent"
          hint="Received from customers"
        />
        <StatCard
          label="Outstanding"
          value={summaryPending ? "—" : formatCurrency(summary.outstanding)}
          icon={<Wallet className="h-4 w-4" />}
          tone="amber"
          hint="Still owed on sent invoices"
        />
        <StatCard
          label="Overdue"
          value={summaryPending ? "—" : formatNumber(summary.overdue)}
          icon={<AlertTriangle className="h-4 w-4" />}
          tone="rose"
          hint="Past their due date"
        />
      </div>

      <Card className="p-4">
        <div className="space-y-3">
          <SearchInput
            value={search}
            onChange={(value) => {
              setSearch(value);
              resetPage();
            }}
            placeholder="Search invoice number or customer…"
            className="sm:max-w-sm"
          />
          <Tabs
            value={status}
            onChange={(key) => {
              setStatus(key as StatusFilter);
              resetPage();
            }}
            items={STATUS_FILTERS.map((key) => ({
              key,
              label: key === "ALL" ? "All" : INVOICE_STATUS_LABELS[key],
              count: summaryPending ? undefined : summary.counts[key],
            }))}
          />
        </div>
      </Card>

      <Card className="overflow-hidden">
        <DataTable
          columns={columns}
          rows={data?.items ?? []}
          keyFor={(invoice) => invoice.id}
          loading={loading}
          error={error}
          onRetry={reload}
          onRowClick={(invoice) => navigate(`/invoices/${invoice.id}`)}
          emptyTitle={filtered ? "No invoices match these filters" : "No invoices yet"}
          emptyDescription={
            filtered
              ? "Try a different search term or status."
              : "Create an invoice to bill a customer and track what has been paid."
          }
          emptyAction={
            filtered || !canWrite ? undefined : (
              <Link to="/invoices/new">
                <Button size="sm" leftIcon={<Plus className="h-4 w-4" />}>
                  New invoice
                </Button>
              </Link>
            )
          }
          footer={
            total > 0 ? (
              <Pagination
                page={data?.page ?? page}
                pageSize={data?.pageSize ?? pageSize}
                total={total}
                onPageChange={setPage}
                onPageSizeChange={(size) => {
                  setPageSize(size);
                  resetPage();
                }}
              />
            ) : null
          }
        />
      </Card>
    </div>
  );
}
