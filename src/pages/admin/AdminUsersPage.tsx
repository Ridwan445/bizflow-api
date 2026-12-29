import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { DataTable } from "@/components/ui/Table";
import { SearchInput } from "@/components/ui/SearchInput";
import { Tabs } from "@/components/ui/Tabs";
import { AccountStatusBadge } from "@/components/admin/PlatformBadges";
import { useFetch } from "@/hooks/useFetch";
import { platformService } from "@/services/platformService";
import type { AccountStatus, PlatformUser } from "@/types";
import { ROLE_LABELS } from "@/types";
import { formatDate } from "@/utils/format";

type StatusFilter = "ALL" | AccountStatus;

const COLUMNS = [
  {
    key: "account",
    header: "Account",
    render: (row: PlatformUser) => (
      <div>
        <p className="font-semibold text-ink-900">
          {row.name}
          {row.isSuperAdmin ? (
            <span className="ml-2 rounded-full bg-ink-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-ink-500">
              Platform admin
            </span>
          ) : null}
        </p>
        <p className="text-[11px] text-ink-500">{row.email}</p>
      </div>
    ),
  },
  {
    key: "businesses",
    header: "Businesses",
    render: (row: PlatformUser) =>
      row.businesses.length ? (
        <ul className="space-y-0.5">
          {row.businesses.map((business) => (
            <li key={business.id} className="text-[12px] text-ink-700">
              {business.name}
              <span className="text-ink-400"> · {ROLE_LABELS[business.role]}</span>
            </li>
          ))}
        </ul>
      ) : (
        <span className="text-[12px] text-ink-400">No business yet</span>
      ),
  },
  {
    key: "status",
    header: "Status",
    render: (row: PlatformUser) => <AccountStatusBadge status={row.status} />,
  },
  {
    key: "created",
    header: "Created",
    align: "right" as const,
    render: (row: PlatformUser) => <span className="text-ink-500">{formatDate(row.createdAt)}</span>,
  },
];

export default function AdminUsersPage() {
  const navigate = useNavigate();
  const { data, loading, error, reload } = useFetch(() => platformService.users());
  const [term, setTerm] = useState("");
  const [status, setStatus] = useState<StatusFilter>("ALL");

  const rows = data ?? [];

  const filtered = useMemo(() => {
    const query = term.trim().toLowerCase();
    return rows.filter((row) => {
      if (status !== "ALL" && row.status !== status) return false;
      if (!query) return true;
      return [
        row.name,
        row.email,
        row.phone ?? "",
        ...row.businesses.map((business) => `${business.name} ${ROLE_LABELS[business.role]}`),
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
  }, [rows, status, term]);

  const count = (value: StatusFilter) =>
    value === "ALL" ? rows.length : rows.filter((row) => row.status === value).length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Super admin"
        title="Users"
        description="Every account on the platform, with the businesses it belongs to."
      />

      <Card>
        <div className="flex flex-col gap-3 px-5 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <SearchInput
            value={term}
            onChange={setTerm}
            placeholder="Search name, email or business…"
            className="sm:max-w-sm"
          />
          <p className="text-[11px] text-ink-400">
            {filtered.length} of {rows.length || "—"} accounts
          </p>
        </div>

        <div className="px-5 pt-2">
          <Tabs
            value={status}
            onChange={(key) => setStatus(key as StatusFilter)}
            items={[
              { key: "ALL", label: "All", count: count("ALL") },
              { key: "ACTIVE", label: "Active", count: count("ACTIVE") },
              { key: "SUSPENDED", label: "Suspended", count: count("SUSPENDED") },
            ]}
          />
        </div>

        <div className="mt-2">
          <DataTable
            columns={COLUMNS}
            rows={filtered}
            keyFor={(row) => row.id}
            loading={loading}
            error={error}
            onRetry={reload}
            onRowClick={(row) => navigate(`/admin/users/${row.id}`)}
            emptyTitle={rows.length ? "No accounts match this view" : "No accounts yet"}
            emptyDescription={
              rows.length
                ? "Try another search term or status filter."
                : "Accounts appear here as soon as someone signs up for BizFlow."
            }
          />
        </div>
      </Card>
    </div>
  );
}
