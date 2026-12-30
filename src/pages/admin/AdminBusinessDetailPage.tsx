import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Ban,
  Building2,
  CheckCircle2,
  Receipt,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { StatCard } from "@/components/ui/StatCard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { DataTable } from "@/components/ui/Table";
import { PaymentBadge } from "@/components/ui/Badge";
import { ErrorState } from "@/components/ui/EmptyState";
import { BusinessStatusBadge, PlanBadge } from "@/components/admin/PlatformBadges";
import { useFetch } from "@/hooks/useFetch";
import { useToast } from "@/contexts/ToastContext";
import { platformService } from "@/services/platformService";
import type { BusinessStatus, RecentTransaction } from "@/types";
import { formatCurrency, formatDate, formatDateTime, formatNumber } from "@/utils/format";

const SALES_COLUMNS = [
  {
    key: "reference",
    header: "Reference",
    render: (row: RecentTransaction) => <span className="font-medium text-ink-900">{row.reference}</span>,
  },
  {
    key: "customer",
    header: "Customer",
    render: (row: RecentTransaction) => row.customerName,
  },
  {
    key: "amount",
    header: "Amount",
    align: "right" as const,
    render: (row: RecentTransaction) => (
      <span className="font-semibold text-ink-900">{formatCurrency(row.amount)}</span>
    ),
  },
  {
    key: "status",
    header: "Payment",
    render: (row: RecentTransaction) => <PaymentBadge status={row.status} />,
  },
  {
    key: "date",
    header: "Date",
    align: "right" as const,
    render: (row: RecentTransaction) => <span className="text-ink-500">{formatDate(row.date)}</span>,
  },
];

function DetailSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-16 animate-pulse rounded-lg border border-line bg-white" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-28 animate-pulse rounded-lg border border-line bg-white" />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-lg border border-line bg-white" />
    </div>
  );
}

export default function AdminBusinessDetailPage() {
  const { id = "" } = useParams();
  const { data, loading, error, reload } = useFetch(() => platformService.get(id), [id]);
  const { push } = useToast();
  const [busy, setBusy] = useState(false);

  const business = data?.business;
  const recentSales = data?.recentSales ?? [];

  const toggleAccess = async () => {
    if (!business) return;
    const next: BusinessStatus = business.status === "SUSPENDED" ? "ACTIVE" : "SUSPENDED";
    setBusy(true);
    try {
      await platformService.setStatus(business.id, next);
      push({
        title: next === "SUSPENDED" ? "Access suspended" : "Access restored",
        description:
          next === "SUSPENDED"
            ? `${business.name} can no longer sign in. Its data is kept.`
            : `${business.name} can sign in again.`,
        variant: next === "SUSPENDED" ? "info" : "success",
      });
      reload();
    } catch (cause) {
      push({
        title: "Could not update access",
        description: cause instanceof Error ? cause.message : "Please try again.",
        variant: "error",
      });
    } finally {
      setBusy(false);
    }
  };

  const profileRows = business
    ? [
        { label: "Owner", value: business.ownerName },
        { label: "Owner email", value: business.ownerEmail },
        { label: "Business email", value: business.email },
        { label: "Phone", value: business.phone },
        { label: "Location", value: `${business.city}, ${business.state}` },
        { label: "Country", value: business.country },
        { label: "Currency", value: business.currency },
        { label: "Joined", value: formatDate(business.createdAt) },
        { label: "Last active", value: formatDateTime(business.lastActiveAt) },
      ]
    : [];

  return (
    <div className="space-y-6">
      <Link
        to="/admin/businesses"
        className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-ink-500 transition hover:text-ink-800"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        All businesses
      </Link>

      {loading ? (
        <DetailSkeleton />
      ) : error || !business ? (
        <Card>
          <ErrorState message={error ?? "This business could not be found."} onRetry={reload} />
        </Card>
      ) : (
        <>
          <div className="flex items-start gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-brand-700 text-white">
              <Building2 className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-ink-900 sm:text-2xl">
                  {business.name}
                </h1>
                <BusinessStatusBadge status={business.status} />
                <PlanBadge plan={business.plan} />
              </div>
              <p className="mt-1 text-sm text-ink-500">
                {business.type} · {business.city}, {business.state} · joined{" "}
                {formatDate(business.createdAt)}
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Revenue · 30 days"
              value={formatCurrency(business.revenue)}
              icon={<TrendingUp className="h-4 w-4" />}
              tone="brand"
              hint={`${formatCurrency(business.expenses)} expenses`}
            />
            <StatCard
              label="Orders · 30 days"
              value={formatNumber(business.orderCount)}
              icon={<Receipt className="h-4 w-4" />}
              tone="accent"
              hint="sales recorded"
            />
            <StatCard
              label="Customers"
              value={formatNumber(business.customerCount)}
              icon={<Users className="h-4 w-4" />}
              tone="sky"
              hint={`${formatNumber(business.productCount)} products`}
            />
            <StatCard
              label="Team members"
              value={formatNumber(business.memberCount)}
              icon={<Wallet className="h-4 w-4" />}
              tone="violet"
              hint={`${business.plan} plan`}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <div>
                  <CardTitle>Business profile</CardTitle>
                  <CardDescription>Owner and contact details on record</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <dl className="grid gap-4 sm:grid-cols-2">
                  {profileRows.map((row) => (
                    <div key={row.label}>
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">
                        {row.label}
                      </dt>
                      <dd className="mt-1 truncate text-[13px] font-medium text-ink-800">{row.value}</dd>
                    </div>
                  ))}
                </dl>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Plan &amp; access</CardTitle>
                  <CardDescription>What this business is on</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between text-[13px]">
                  <span className="text-ink-500">Plan</span>
                  <PlanBadge plan={business.plan} />
                </div>
                <div className="flex items-center justify-between text-[13px]">
                  <span className="text-ink-500">Status</span>
                  <BusinessStatusBadge status={business.status} />
                </div>
                <div className="flex items-center justify-between text-[13px]">
                  <span className="text-ink-500">Products</span>
                  <span className="font-semibold text-ink-900">{formatNumber(business.productCount)}</span>
                </div>
                <div className="flex items-center justify-between text-[13px]">
                  <span className="text-ink-500">Expenses · 30d</span>
                  <span className="font-semibold text-ink-900">{formatCurrency(business.expenses)}</span>
                </div>

                <div className="rounded-xl bg-ink-50 px-3 py-2.5">
                  <p className="text-[11px] leading-relaxed text-ink-500">
                    {business.status === "SUSPENDED"
                      ? "This business cannot sign in. Restoring access lets the owner and team back in."
                      : "Suspending blocks the owner and team from signing in. Their data is kept."}
                  </p>
                </div>

                <Button
                  fullWidth
                  variant={business.status === "SUSPENDED" ? "success" : "danger"}
                  loading={busy}
                  leftIcon={
                    business.status === "SUSPENDED" ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      <Ban className="h-4 w-4" />
                    )
                  }
                  onClick={toggleAccess}
                >
                  {business.status === "SUSPENDED" ? "Restore access" : "Suspend access"}
                </Button>
              </CardContent>
            </Card>
          </div>

          {recentSales.length ? (
            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Recent sales</CardTitle>
                  <CardDescription>The latest records from this business workspace</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="px-0 pb-0 pt-2">
                <DataTable
                  columns={SALES_COLUMNS}
                  rows={recentSales}
                  keyFor={(row) => row.id}
                  emptyTitle="No sales yet"
                />
              </CardContent>
            </Card>
          ) : null}
        </>
      )}
    </div>
  );
}
