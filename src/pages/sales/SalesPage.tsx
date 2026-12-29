import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Receipt } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { PaymentBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select } from "@/components/ui/Input";
import { SearchInput } from "@/components/ui/SearchInput";
import { DataTable, type Column } from "@/components/ui/Table";
import { Pagination } from "@/components/ui/Pagination";
import { useFetch } from "@/hooks/useFetch";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useBusiness } from "@/contexts/BusinessContext";
import { useAuth } from "@/contexts/AuthContext";
import { saleService } from "@/services/saleService";
import type { Sale } from "@/types";
import { formatCurrency, formatDate } from "@/utils/format";
import { can } from "@/utils/permissions";

type StatusFilter = "ALL" | "PAID" | "PARTIAL" | "UNPAID";

const PAGE_SIZE = 8;

export default function SalesPage() {
  const navigate = useNavigate();
  const { currentBusiness } = useBusiness();
  const { user } = useAuth();
  const role = currentBusiness?.role ?? user?.role;
  const canWrite = can(role, "sales:write");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("ALL");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(PAGE_SIZE);

  const debouncedSearch = useDebouncedValue(search);

  const { data, loading, error, reload } = useFetch(
    () =>
      saleService.list({
        search: debouncedSearch,
        status,
        from: from || undefined,
        to: to || undefined,
        page,
        pageSize,
      }),
    [currentBusiness?.id, debouncedSearch, status, from, to, page, pageSize],
  );

  const resetPage = () => setPage(1);

  const columns: Column<Sale>[] = [
    {
      key: "reference",
      header: "Reference",
      render: (sale) => <span className="font-semibold text-ink-900">{sale.reference}</span>,
    },
    {
      key: "customer",
      header: "Customer",
      render: (sale) => <span className="text-ink-700">{sale.customerName}</span>,
    },
    {
      key: "total",
      header: "Total",
      align: "right",
      render: (sale) => <span className="font-semibold text-ink-900">{formatCurrency(sale.total)}</span>,
    },
    {
      key: "status",
      header: "Payment",
      render: (sale) => <PaymentBadge status={sale.status} />,
    },
    {
      key: "method",
      header: "Method",
      render: (sale) => <span className="text-ink-600">{sale.paymentMethod}</span>,
    },
    {
      key: "date",
      header: "Date",
      align: "right",
      render: (sale) => <span className="whitespace-nowrap text-ink-500">{formatDate(sale.createdAt)}</span>,
    },
  ];

  const total = data?.total ?? 0;
  const isEmpty = !loading && !error && (data?.items.length ?? 0) === 0;
  const filtering = Boolean(debouncedSearch) || status !== "ALL" || Boolean(from) || Boolean(to);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Sales"
        title="Sales"
        description="Every recorded sale, payment status and balance in one place."
        actions={
          canWrite ? (
            <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => navigate("/sales/new")}>
              New sale
            </Button>
          ) : undefined
        }
      />

      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Search">
            <SearchInput
              value={search}
              onChange={(value) => {
                setSearch(value);
                resetPage();
              }}
              placeholder="Reference or customer…"
            />
          </Field>
          <Field label="Status" htmlFor="sale-status">
            <Select
              id="sale-status"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as StatusFilter);
                resetPage();
              }}
            >
              <option value="ALL">All statuses</option>
              <option value="PAID">Paid</option>
              <option value="PARTIAL">Part paid</option>
              <option value="UNPAID">Unpaid</option>
            </Select>
          </Field>
          <Field label="From" htmlFor="sale-from">
            <Input
              id="sale-from"
              type="date"
              value={from}
              onChange={(event) => {
                setFrom(event.target.value);
                resetPage();
              }}
            />
          </Field>
          <Field label="To" htmlFor="sale-to">
            <Input
              id="sale-to"
              type="date"
              value={to}
              onChange={(event) => {
                setTo(event.target.value);
                resetPage();
              }}
            />
          </Field>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <DataTable
          columns={columns}
          rows={data?.items ?? []}
          keyFor={(sale) => sale.id}
          loading={loading}
          error={error}
          onRetry={reload}
          emptyTitle={isEmpty && !filtering ? "No sales recorded yet" : "No sales found"}
          emptyDescription={
            filtering
              ? "No sales match these filters. Try adjusting them."
              : canWrite
                ? "Record your first sale and it will show up here."
                : "No sales have been recorded in this business yet."
          }
          emptyAction={
            canWrite && !filtering ? (
              <Button size="sm" leftIcon={<Receipt className="h-4 w-4" />} onClick={() => navigate("/sales/new")}>
                Record a sale
              </Button>
            ) : undefined
          }
          onRowClick={(sale) => navigate(`/sales/${sale.id}`)}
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
