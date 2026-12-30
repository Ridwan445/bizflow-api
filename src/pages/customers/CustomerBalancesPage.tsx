import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CreditCard, TrendingUp, Users, Wallet } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { SearchInput } from "@/components/ui/SearchInput";
import { StatCard } from "@/components/ui/StatCard";
import { Avatar } from "@/components/ui/Avatar";
import { DataTable } from "@/components/ui/Table";
import type { Column } from "@/components/ui/Table";
import { useFetch } from "@/hooks/useFetch";
import { useBusiness } from "@/contexts/BusinessContext";
import { customerService } from "@/services/customerService";
import type { Customer } from "@/types";
import { formatCurrency, formatDate, formatNumber } from "@/utils/format";

/** One page big enough to total every outstanding balance in the workspace. */
const SUMMARY_PAGE_SIZE = 500;

export default function CustomerBalancesPage() {
  const navigate = useNavigate();
  const { currentBusiness } = useBusiness();
  const [search, setSearch] = useState("");

  const { data, loading, error, reload } = useFetch(
    () => customerService.list({ filter: "outstanding", page: 1, pageSize: SUMMARY_PAGE_SIZE }),
    [currentBusiness?.id],
  );

  /* The service filters to customers with a balance, but the page still guards
     the rule itself so a row can never show a cleared customer. */
  const owing = useMemo(
    () =>
      (data?.items ?? [])
        .filter((customer) => customer.outstanding > 0)
        .sort((a, b) => b.outstanding - a.outstanding),
    [data],
  );

  const query = search.trim().toLowerCase();
  const rows = useMemo(
    () =>
      query
        ? owing.filter(
            (customer) =>
              customer.name.toLowerCase().includes(query) ||
              (customer.phone ?? "").toLowerCase().includes(query),
          )
        : owing,
    [owing, query],
  );

  const totalOutstanding = owing.reduce((sum, customer) => sum + customer.outstanding, 0);
  const largest = owing[0];

  /* The cards stay blank until the figures behind them are real. */
  const summaryPending = loading || Boolean(error);

  const columns: Column<Customer>[] = [
    {
      key: "customer",
      header: "Customer",
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.name} size="sm" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink-900">{row.name}</p>
            <p className="truncate text-xs text-ink-500">{row.phone || row.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: "orders",
      header: "Orders",
      align: "right",
      render: (row) => <span className="font-medium text-ink-800">{row.orders}</span>,
    },
    {
      key: "totalSpent",
      header: "Total spent",
      align: "right",
      render: (row) => (
        <span className="font-semibold text-ink-900">{formatCurrency(row.totalSpent)}</span>
      ),
    },
    {
      key: "outstanding",
      header: "Outstanding",
      align: "right",
      render: (row) => (
        <span className="font-semibold text-rose-600">{formatCurrency(row.outstanding)}</span>
      ),
    },
    {
      key: "lastPurchaseAt",
      header: "Last purchase",
      render: (row) => (
        <span className="whitespace-nowrap text-ink-500">
          {row.lastPurchaseAt ? formatDate(row.lastPurchaseAt) : "—"}
        </span>
      ),
    },
  ];

  const searching = search.trim().length > 0;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Finance"
        title="Customer balances"
        description="Unpaid balances on recorded sales — what each customer still owes after any part payment."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Total outstanding"
          value={summaryPending ? "—" : formatCurrency(totalOutstanding)}
          icon={<Wallet className="h-4 w-4" />}
          tone="rose"
          hint={summaryPending ? undefined : "Owed across all customers"}
        />
        <StatCard
          label="Customers owing"
          value={summaryPending ? "—" : formatNumber(owing.length)}
          icon={<Users className="h-4 w-4" />}
          tone="amber"
          hint={summaryPending ? undefined : "With a balance above zero"}
        />
        <StatCard
          label="Largest balance"
          value={summaryPending ? "—" : formatCurrency(largest?.outstanding ?? 0)}
          icon={<TrendingUp className="h-4 w-4" />}
          tone="sky"
          hint={summaryPending ? undefined : (largest?.name ?? "No balances outstanding")}
        />
      </div>

      <Card>
        <div className="flex flex-col gap-3 border-b border-ink-100 p-4 sm:flex-row sm:items-center">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search by name or phone…"
            className="sm:max-w-xs"
          />
          {!summaryPending && owing.length > 0 ? (
            <p className="flex items-center gap-1.5 text-xs text-ink-400 sm:ml-auto">
              <CreditCard className="h-3.5 w-3.5" />
              {formatNumber(owing.length)} customer{owing.length === 1 ? "" : "s"} with an unpaid balance
            </p>
          ) : null}
        </div>

        <DataTable
          columns={columns}
          rows={rows}
          keyFor={(row) => row.id}
          loading={loading}
          error={error}
          onRetry={reload}
          onRowClick={(row) => navigate(`/customers/${row.id}`)}
          emptyTitle={searching ? "No matching balances" : "No outstanding balances"}
          emptyDescription={
            searching
              ? "Try a different name or phone number."
              : "Every customer has paid in full. Balances appear here when a sale is part-paid or unpaid."
          }
        />
      </Card>
    </div>
  );
}
