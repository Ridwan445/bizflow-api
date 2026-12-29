import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CreditCard, Receipt, Wallet } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Field, Select } from "@/components/ui/Input";
import { SearchInput } from "@/components/ui/SearchInput";
import { StatCard } from "@/components/ui/StatCard";
import { DataTable, type Column } from "@/components/ui/Table";
import { Pagination } from "@/components/ui/Pagination";
import { useFetch } from "@/hooks/useFetch";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useBusiness } from "@/contexts/BusinessContext";
import { paymentsService, type PaymentRecord, type PaymentSourceFilter } from "@/services/paymentsService";
import { formatCurrency, formatDate, formatNumber } from "@/utils/format";

const PAGE_SIZE = 8;

export default function PaymentsPage() {
  const navigate = useNavigate();
  const { currentBusiness } = useBusiness();

  const [search, setSearch] = useState("");
  const [source, setSource] = useState<PaymentSourceFilter>("ALL");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(PAGE_SIZE);

  const debouncedSearch = useDebouncedValue(search);

  const { data, loading, error, reload } = useFetch(
    () => paymentsService.list({ search: debouncedSearch, source, page, pageSize }),
    [currentBusiness?.id, debouncedSearch, source, page, pageSize],
  );

  const { data: totals, loading: totalsLoading, error: totalsError } = useFetch(
    () => paymentsService.totals(),
    [currentBusiness?.id],
  );

  /* The tiles stay blank until the figures behind them are real. */
  const totalsPending = totalsLoading || Boolean(totalsError);

  const resetPage = () => setPage(1);

  const columns: Column<PaymentRecord>[] = [
    {
      key: "date",
      header: "Date",
      render: (payment) => (
        <span className="whitespace-nowrap text-ink-500">{formatDate(payment.date)}</span>
      ),
    },
    {
      key: "reference",
      header: "Reference",
      render: (payment) => <span className="font-semibold text-ink-900">{payment.reference}</span>,
    },
    {
      key: "customer",
      header: "Customer",
      render: (payment) => <span className="text-ink-700">{payment.customerName}</span>,
    },
    {
      key: "source",
      header: "Source",
      render: (payment) => (
        <Badge tone={payment.source === "SALE" ? "brand" : "info"}>
          {payment.source === "SALE" ? "Sale" : "Invoice"}
        </Badge>
      ),
    },
    {
      key: "method",
      header: "Method",
      render: (payment) => <span className="text-ink-600">{payment.method}</span>,
    },
    {
      key: "amount",
      header: "Amount",
      align: "right",
      render: (payment) => (
        <span className="font-semibold text-ink-900">{formatCurrency(payment.amount)}</span>
      ),
    },
  ];

  const total = data?.total ?? 0;
  const filtering = Boolean(debouncedSearch) || source !== "ALL";

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Finance"
        title="Payments"
        description="Money received against sales and invoices, with what customers still owe."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Total received"
          value={totalsPending ? "—" : formatCurrency(totals?.received ?? 0)}
          icon={<Wallet className="h-4 w-4" />}
          tone="brand"
          hint="Collected on sales and invoices"
        />
        <StatCard
          label="Outstanding balances"
          value={totalsPending ? "—" : formatCurrency(totals?.outstanding ?? 0)}
          icon={<CreditCard className="h-4 w-4" />}
          tone="amber"
          hint="Still owed by customers"
        />
        <StatCard
          label="Payments recorded"
          value={totalsPending ? "—" : formatNumber(totals?.count ?? 0)}
          icon={<Receipt className="h-4 w-4" />}
          tone="accent"
          hint="Part-paid and fully paid"
        />
      </div>

      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Search" className="sm:col-span-2">
            <SearchInput
              value={search}
              onChange={(value) => {
                setSearch(value);
                resetPage();
              }}
              placeholder="Search reference or customer…"
            />
          </Field>
          <Field label="Source" htmlFor="payment-source">
            <Select
              id="payment-source"
              value={source}
              onChange={(event) => {
                setSource(event.target.value as PaymentSourceFilter);
                resetPage();
              }}
            >
              <option value="ALL">All</option>
              <option value="SALE">Sales</option>
              <option value="INVOICE">Invoices</option>
            </Select>
          </Field>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <DataTable
          columns={columns}
          rows={data?.items ?? []}
          keyFor={(payment) => payment.id}
          loading={loading}
          error={error}
          onRetry={reload}
          onRowClick={(payment) =>
            navigate(payment.source === "SALE" ? `/sales/${payment.sourceId}` : `/invoices/${payment.sourceId}`)
          }
          emptyTitle={filtering ? "No payments match these filters" : "No payments recorded yet"}
          emptyDescription={
            filtering
              ? "Try a different search term or source."
              : "Payments appear here when a sale or invoice is part-paid or paid."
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
