import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { DataTable } from "@/components/ui/Table";
import { SearchInput } from "@/components/ui/SearchInput";
import { Tabs } from "@/components/ui/Tabs";
import { BusinessStatusBadge, PlanBadge } from "@/components/admin/PlatformBadges";
import { useFetch } from "@/hooks/useFetch";
import { platformService } from "@/services/platformService";
import type { BusinessStatus, PlatformBusiness } from "@/types";
import { formatCurrency, formatNumber } from "@/utils/format";

type StatusFilter = "ALL" | BusinessStatus;

const COLUMNS = [
  {
    key: "business",
    header: "Business",
    render: (row: PlatformBusiness) => (
      <div>
        <p className="font-semibold text-ink-900">{row.name}</p>
        <p className="text-[11px] text-ink-500">{row.type}</p>
      </div>
    ),
  },
  {
    key: "owner",
    header: "Owner",
    render: (row: PlatformBusiness) => (
      <div>
        <p className="text-[13px] text-ink-800">{row.ownerName}</p>
        <p className="text-[11px] text-ink-400">{row.ownerEmail}</p>
      </div>
    ),
  },
  {
    key: "location",
    header: "Location",
    render: (row: PlatformBusiness) => (
      <span className="text-[13px] text-ink-600">
        {row.city}, {row.state}
      </span>
    ),
  },
  {
    key: "plan",
    header: "Plan",
    render: (row: PlatformBusiness) => <PlanBadge plan={row.plan} />,
  },
  {
    key: "team",
    header: "Team",
    align: "right" as const,
    render: (row: PlatformBusiness) => (
      <span className="text-[13px] text-ink-600">{formatNumber(row.memberCount)}</span>
    ),
  },
  {
    key: "revenue",
    header: "Revenue · 30d",
    align: "right" as const,
    render: (row: PlatformBusiness) => (
      <span className="font-semibold text-ink-900">{formatCurrency(row.revenue)}</span>
    ),
  },
  {
    key: "status",
    header: "Status",
    render: (row: PlatformBusiness) => <BusinessStatusBadge status={row.status} />,
  },
];

export default function AdminBusinessesPage() {
  const navigate = useNavigate();
  const { data, loading, error, reload } = useFetch(() => platformService.list());
  const [term, setTerm] = useState("");
  const [status, setStatus] = useState<StatusFilter>("ALL");

  const rows = data ?? [];

  const filtered = useMemo(() => {
    const query = term.trim().toLowerCase();
    return rows.filter((row) => {
      if (status !== "ALL" && row.status !== status) return false;
      if (!query) return true;
      return [row.name, row.ownerName, row.ownerEmail, row.type, row.city, row.state]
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
        title="Businesses"
        description="Every business on the platform, with its owner, plan and trading figures."
      />

      <Card>
        <div className="flex flex-col gap-3 px-5 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <SearchInput
            value={term}
            onChange={setTerm}
            placeholder="Search business, owner or city…"
            className="sm:max-w-sm"
          />
          <p className="text-[11px] text-ink-400">
            {filtered.length} of {rows.length || "—"} businesses
          </p>
        </div>

        <div className="px-5 pt-2">
          <Tabs
            value={status}
            onChange={(key) => setStatus(key as StatusFilter)}
            items={[
              { key: "ALL", label: "All", count: count("ALL") },
              { key: "ACTIVE", label: "Active", count: count("ACTIVE") },
              { key: "TRIAL", label: "Trial", count: count("TRIAL") },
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
            onRowClick={(row) => navigate(`/admin/businesses/${row.id}`)}
            emptyTitle="No businesses match this view"
            emptyDescription="Try another search term or status filter."
          />
        </div>
      </Card>
    </div>
  );
}
