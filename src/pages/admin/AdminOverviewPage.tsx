import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Building2, Receipt, TrendingUp, Users } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { DataTable } from "@/components/ui/Table";
import { BusinessStatusBadge, PlanBadge } from "@/components/admin/PlatformBadges";
import { RevenueByBusinessChart } from "@/components/charts/RevenueByBusinessChart";
import { useFetch } from "@/hooks/useFetch";
import { platformService } from "@/services/platformService";
import type { PlatformBusiness } from "@/types";
import { formatCurrency, formatDate, formatNumber } from "@/utils/format";

function shortName(name: string) {
  return name.length > 16 ? `${name.slice(0, 15)}…` : name;
}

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
        <p className="text-[11px] text-ink-400">{row.city}, {row.state}</p>
      </div>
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

export default function AdminOverviewPage() {
  const navigate = useNavigate();
  const { data, loading, error, reload } = useFetch(() => platformService.overview());

  const totals = data?.totals;
  const businesses = data?.businesses ?? [];
  const attention = businesses.filter((row) => row.status !== "ACTIVE");
  const chartData = businesses.slice(0, 6).map((row) => ({
    label: shortName(row.name),
    revenue: row.revenue,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Super admin"
        title="Platform overview"
        description="Every business running on BizFlow, in one place."
        actions={
          <Link to="/admin/businesses">
            <Button variant="secondary" leftIcon={<Building2 className="h-4 w-4" />}>
              All businesses
            </Button>
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Businesses"
          value={totals ? formatNumber(totals.businesses) : "—"}
          icon={<Building2 className="h-4 w-4" />}
          tone="brand"
          hint={totals ? `${totals.active} active · ${totals.trial} trial` : "loading"}
        />
        <StatCard
          label="Revenue · 30 days"
          value={totals ? formatCurrency(totals.revenue) : "—"}
          icon={<TrendingUp className="h-4 w-4" />}
          tone="accent"
          hint={totals ? `${totals.newThisMonth} new businesses this month` : "loading"}
        />
        <StatCard
          label="Orders · 30 days"
          value={totals ? formatNumber(totals.orders) : "—"}
          icon={<Receipt className="h-4 w-4" />}
          tone="sky"
          hint={totals ? `${formatNumber(totals.customers)} customers served` : "loading"}
        />
        <StatCard
          label="Team members"
          value={totals ? formatNumber(totals.members) : "—"}
          icon={<Users className="h-4 w-4" />}
          tone="violet"
          hint={totals ? `${totals.suspended} suspended account${totals.suspended === 1 ? "" : "s"}` : "loading"}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>Revenue by business</CardTitle>
              <CardDescription>Last 30 days, top 6 by revenue</CardDescription>
            </div>
            <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700">
              {totals ? formatCurrency(totals.revenue) : "—"} total
            </span>
          </CardHeader>
          <CardContent>
            {error ? (
              <p className="py-10 text-center text-sm text-ink-500">{error}</p>
            ) : chartData.length ? (
              <RevenueByBusinessChart data={chartData} />
            ) : (
              <div className="h-[260px] animate-pulse rounded-xl bg-ink-50" aria-hidden="true" />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Needs attention</CardTitle>
              <CardDescription>Trials and suspended accounts</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="h-12 animate-pulse rounded-xl bg-ink-50" />
                ))}
              </div>
            ) : attention.length ? (
              <ul className="divide-y divide-ink-100">
                {attention.map((row) => (
                  <li key={row.id}>
                    <Link
                      to={`/admin/businesses/${row.id}`}
                      className="-mx-1 flex items-center gap-3 rounded-xl px-1 py-3 transition hover:bg-ink-50"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-semibold text-ink-900">{row.name}</p>
                        <p className="truncate text-[11px] text-ink-500">
                          {row.ownerName} · last active {formatDate(row.lastActiveAt)}
                        </p>
                      </div>
                      <BusinessStatusBadge status={row.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-6 text-center text-xs text-ink-500">Every business is active.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>Top businesses</CardTitle>
              <CardDescription>Ranked by revenue in the last 30 days</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="px-0 pb-0 pt-2">
            <DataTable
              columns={COLUMNS}
              rows={businesses.slice(0, 6)}
              keyFor={(row) => row.id}
              loading={loading}
              error={error}
              onRetry={reload}
              onRowClick={(row) => navigate(`/admin/businesses/${row.id}`)}
              emptyTitle="No businesses yet"
              emptyDescription="Businesses appear here as soon as they sign up."
            />
          </CardContent>
          <CardFooter className="mt-2">
            <p className="text-[11px] text-ink-400">
              Showing {Math.min(6, businesses.length)} of {businesses.length || "—"} businesses
            </p>
            <Link
              to="/admin/businesses"
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-brand-700 transition hover:text-brand-800"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Newest businesses</CardTitle>
              <CardDescription>Most recent signups</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="h-11 animate-pulse rounded-xl bg-ink-50" />
                ))}
              </div>
            ) : (
              <ul className="divide-y divide-ink-100">
                {(data?.recentSignups ?? []).map((row) => (
                  <li key={row.id} className="flex items-center gap-3 py-3">
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/admin/businesses/${row.id}`}
                        className="block truncate text-[13px] font-semibold text-ink-900 transition hover:text-brand-700"
                      >
                        {row.name}
                      </Link>
                      <p className="truncate text-[11px] text-ink-500">
                        {row.type} · joined {formatDate(row.createdAt)}
                      </p>
                    </div>
                    <PlanBadge plan={row.plan} />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
