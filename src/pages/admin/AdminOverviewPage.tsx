import { Link } from "react-router-dom";
import {
  ArrowRight,
  Ban,
  Building2,
  ShieldCheck,
  TrendingUp,
  Users,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState, ErrorState } from "@/components/ui/EmptyState";
import { BusinessStatusBadge, PlanBadge } from "@/components/admin/PlatformBadges";
import { ActivityFeed } from "@/components/activity/ActivityFeed";
import { RevenueByBusinessChart } from "@/components/charts/RevenueByBusinessChart";
import { useFetch } from "@/hooks/useFetch";
import { platformService } from "@/services/platformService";
import { formatCurrency, formatDate, formatNumber } from "@/utils/format";

function shortName(name: string) {
  return name.length > 16 ? `${name.slice(0, 15)}…` : name;
}

function ListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-3" aria-hidden="true">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="h-12 animate-pulse rounded-xl bg-ink-50" />
      ))}
    </div>
  );
}

export default function AdminOverviewPage() {
  const { data, loading, error, reload } = useFetch(() => platformService.overview());

  const totals = data?.totals;
  const businesses = data?.businesses ?? [];
  const recentSignups = data?.recentSignups ?? [];
  const recentActivity = data?.recentActivity ?? [];

  const attention = businesses.filter((row) => row.status !== "ACTIVE");
  const chartData = businesses.slice(0, 6).map((row) => ({
    label: shortName(row.name),
    revenue: row.revenue,
  }));
  const showChart = loading || chartData.length > 0;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Super admin"
        title="Platform overview"
        description="Every business and account running on BizFlow, in one place."
        actions={
          <Link to="/admin/businesses">
            <Button variant="secondary" leftIcon={<Building2 className="h-4 w-4" />}>
              All businesses
            </Button>
          </Link>
        }
      />

      {error ? (
        <Card>
          <ErrorState message={error} onRetry={reload} />
        </Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Registered users"
              value={totals ? formatNumber(totals.users) : "—"}
              icon={<Users className="h-4 w-4" />}
              tone="violet"
              hint={totals ? "people with a BizFlow login" : "loading"}
            />
            <StatCard
              label="Registered businesses"
              value={totals ? formatNumber(totals.businesses) : "—"}
              icon={<Building2 className="h-4 w-4" />}
              tone="brand"
              hint={
                totals
                  ? `${totals.active} active · ${totals.trial} on trial`
                  : "loading"
              }
            />
            <StatCard
              label="Revenue · 30 days"
              value={totals ? formatCurrency(totals.revenue) : "—"}
              icon={<TrendingUp className="h-4 w-4" />}
              tone="accent"
              hint={
                totals
                  ? `${formatNumber(totals.orders)} orders · ${formatNumber(totals.customers)} customers`
                  : "loading"
              }
            />
            <StatCard
              label="Suspended businesses"
              value={totals ? formatNumber(totals.suspended) : "—"}
              icon={<Ban className="h-4 w-4" />}
              tone="rose"
              hint={totals ? "blocked from signing in" : "loading"}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {showChart ? (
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
                  {loading ? (
                    <div className="h-[260px] animate-pulse rounded-xl bg-ink-50" aria-hidden="true" />
                  ) : (
                    <RevenueByBusinessChart data={chartData} />
                  )}
                </CardContent>
              </Card>
            ) : null}

            <Card className={showChart ? undefined : "lg:col-span-3"}>
              <CardHeader>
                <div>
                  <CardTitle>Needs attention</CardTitle>
                  <CardDescription>Trials and suspended businesses</CardDescription>
                </div>
                {attention.length ? (
                  <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700">
                    {attention.length} to review
                  </span>
                ) : null}
              </CardHeader>
              <CardContent className="pt-2">
                {loading ? (
                  <ListSkeleton rows={3} />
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
                ) : businesses.length ? (
                  <p className="py-6 text-center text-xs text-ink-500">
                    Every business is active — nothing needs review.
                  </p>
                ) : (
                  <EmptyState
                    className="py-8"
                    title="No businesses yet"
                    description="Trial and suspended businesses appear here once they sign up."
                  />
                )}
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Newest businesses</CardTitle>
                  <CardDescription>Most recent signups on the platform</CardDescription>
                </div>
                {totals?.newThisMonth ? (
                  <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700">
                    {formatNumber(totals.newThisMonth)} new this month
                  </span>
                ) : null}
              </CardHeader>
              <CardContent className="pt-2">
                {loading ? (
                  <ListSkeleton rows={4} />
                ) : recentSignups.length ? (
                  <ul className="divide-y divide-ink-100">
                    {recentSignups.map((row) => (
                      <li key={row.id} className="flex items-center gap-3 py-3">
                        <div className="min-w-0 flex-1">
                          <Link
                            to={`/admin/businesses/${row.id}`}
                            className="block truncate text-[13px] font-semibold text-ink-900 transition hover:text-brand-700"
                          >
                            {row.name}
                          </Link>
                          <p className="truncate text-[11px] text-ink-500">
                            {row.type} · {row.ownerName} · joined {formatDate(row.createdAt)}
                          </p>
                        </div>
                        <PlanBadge plan={row.plan} />
                      </li>
                    ))}
                  </ul>
                ) : (
                  <EmptyState
                    className="py-8"
                    title="No businesses yet"
                    description="Businesses appear here as soon as they sign up."
                  />
                )}
              </CardContent>
              {recentSignups.length ? (
                <CardFooter className="mt-2">
                  <p className="text-[11px] text-ink-400">
                    {recentSignups.length} of {businesses.length} businesses
                  </p>
                  <Link
                    to="/admin/businesses"
                    className="inline-flex items-center gap-1 text-[12px] font-semibold text-brand-700 transition hover:text-brand-800"
                  >
                    View all
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </CardFooter>
              ) : null}
            </Card>

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Recent platform activity</CardTitle>
                  <CardDescription>Signups, status changes and platform actions</CardDescription>
                </div>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink-100 text-ink-500">
                  <ShieldCheck className="h-4 w-4" />
                </span>
              </CardHeader>
              <CardContent className="pt-2">
                {loading ? (
                  <ListSkeleton rows={4} />
                ) : (
                  <ActivityFeed
                    events={recentActivity}
                    showBusiness
                    emptyTitle="No platform activity yet"
                    emptyDescription="Signups, suspensions and settings changes will appear here as they happen."
                  />
                )}
              </CardContent>
              {recentActivity.length ? (
                <CardFooter className="mt-2">
                  <p className="text-[11px] text-ink-400">Latest {recentActivity.length} events</p>
                  <Link
                    to="/admin/activity"
                    className="inline-flex items-center gap-1 text-[12px] font-semibold text-brand-700 transition hover:text-brand-800"
                  >
                    Full log
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </CardFooter>
              ) : null}
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
