import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Ban, Building2, CheckCircle2, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { EmptyState, ErrorState } from "@/components/ui/EmptyState";
import { Avatar } from "@/components/ui/Avatar";
import { AccountStatusBadge } from "@/components/admin/PlatformBadges";
import { useFetch } from "@/hooks/useFetch";
import { useToast } from "@/contexts/ToastContext";
import { platformService } from "@/services/platformService";
import type { AccountStatus } from "@/types";
import { ROLE_LABELS } from "@/types";
import { formatDate, formatDateTime } from "@/utils/format";

function DetailSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-16 animate-pulse rounded-lg border border-line bg-white" />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="h-64 animate-pulse rounded-lg border border-line bg-white lg:col-span-2" />
        <div className="h-64 animate-pulse rounded-lg border border-line bg-white" />
      </div>
    </div>
  );
}

export default function AdminUserDetailPage() {
  const { id = "" } = useParams();
  const { data, loading, error, reload } = useFetch(() => platformService.user(id), [id]);
  const { push } = useToast();
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const account = data;
  const nextStatus: AccountStatus = account?.status === "SUSPENDED" ? "ACTIVE" : "SUSPENDED";
  const suspending = nextStatus === "SUSPENDED";

  const applyStatus = async () => {
    if (!account) return;
    setBusy(true);
    try {
      await platformService.setUserStatus(account.id, nextStatus);
      push({
        title: suspending ? "Account suspended" : "Account restored",
        description: suspending
          ? `${account.name} can no longer sign in to BizFlow. Their data is kept.`
          : `${account.name} can sign in to BizFlow again.`,
        variant: suspending ? "info" : "success",
      });
      setConfirming(false);
      reload();
    } catch (cause) {
      push({
        title: "Could not update the account",
        description: cause instanceof Error ? cause.message : "Please try again.",
        variant: "error",
      });
    } finally {
      setBusy(false);
    }
  };

  const summaryRows = account
    ? [
        { label: "Full name", value: account.name },
        { label: "Email", value: account.email },
        { label: "Phone", value: account.phone || "—" },
        { label: "Status", value: account.status === "SUSPENDED" ? "Suspended" : "Active" },
        { label: "Joined", value: formatDate(account.createdAt) },
        { label: "Last active", value: formatDateTime(account.lastActiveAt) },
        {
          label: "Businesses",
          value: account.businesses.length ? String(account.businesses.length) : "None yet",
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <Link
        to="/admin/users"
        className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-ink-500 transition hover:text-ink-800"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        All users
      </Link>

      {loading ? (
        <DetailSkeleton />
      ) : error || !account ? (
        <Card>
          <ErrorState message={error ?? "This account could not be found on the platform."} onRetry={reload} />
        </Card>
      ) : (
        <>
          <div className="flex flex-wrap items-start gap-3">
            <Avatar name={account.name} size="lg" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-ink-900 sm:text-2xl">
                  {account.name}
                </h1>
                <AccountStatusBadge status={account.status} />
                {account.isSuperAdmin ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-ink-100 px-2.5 py-1 text-[11px] font-semibold text-ink-600">
                    <ShieldCheck className="h-3 w-3" />
                    Platform administrator
                  </span>
                ) : null}
              </div>
              <p className="mt-1 text-sm text-ink-500">
                {account.email} · joined {formatDate(account.createdAt)}
              </p>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <div>
                  <CardTitle>Account summary</CardTitle>
                  <CardDescription>Who this person is and when they last signed in</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <dl className="grid gap-4 sm:grid-cols-2">
                  {summaryRows.map((row) => (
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
                  <CardTitle>Account access</CardTitle>
                  <CardDescription>Sign-in state for this login</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between text-[13px]">
                  <span className="text-ink-500">Status</span>
                  <AccountStatusBadge status={account.status} />
                </div>
                <div className="flex items-center justify-between text-[13px]">
                  <span className="text-ink-500">Role</span>
                  <span className="font-semibold text-ink-900">
                    {account.isSuperAdmin ? "Platform administrator" : "Business user"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[13px]">
                  <span className="text-ink-500">Last active</span>
                  <span className="font-semibold text-ink-900">{formatDateTime(account.lastActiveAt)}</span>
                </div>

                {account.isSuperAdmin ? (
                  <div className="rounded-xl bg-ink-50 px-3 py-2.5">
                    <p className="text-[11px] leading-relaxed text-ink-500">
                      Platform administrators cannot be suspended. This account runs the console and
                      always keeps access to every business.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="rounded-xl bg-ink-50 px-3 py-2.5">
                      <p className="text-[11px] leading-relaxed text-ink-500">
                        {suspending
                          ? "Suspending blocks this person from signing in. Their businesses and records are kept."
                          : "Restoring lets this person sign in again and use the businesses they belong to."}
                      </p>
                    </div>
                    <Button
                      fullWidth
                      variant={suspending ? "danger" : "success"}
                      disabled={busy}
                      leftIcon={
                        suspending ? <Ban className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />
                      }
                      onClick={() => setConfirming(true)}
                    >
                      {suspending ? "Suspend account" : "Restore account"}
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Businesses</CardTitle>
                <CardDescription>The workspaces this account belongs to</CardDescription>
              </div>
              {account.businesses.length ? (
                <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700">
                  {account.businesses.length} business{account.businesses.length === 1 ? "" : "es"}
                </span>
              ) : null}
            </CardHeader>
            <CardContent className="pt-2">
              {account.businesses.length ? (
                <ul className="divide-y divide-ink-100">
                  {account.businesses.map((business) => (
                    <li key={business.id}>
                      <Link
                        to={`/admin/businesses/${business.id}`}
                        className="-mx-1 flex items-center gap-3 rounded-xl px-1 py-3 transition hover:bg-ink-50"
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                          <Building2 className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13px] font-semibold text-ink-900">{business.name}</p>
                          <p className="truncate text-[11px] text-ink-500">
                            Role in this business: {ROLE_LABELS[business.role]}
                          </p>
                        </div>
                        <span className="text-[11px] font-semibold text-brand-700">View business</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState
                  className="py-10"
                  icon={<Building2 className="h-6 w-6" />}
                  title="No businesses yet"
                  description="This account does not belong to a business workspace yet."
                />
              )}
            </CardContent>
          </Card>

          <Modal
            open={confirming}
            onClose={() => (busy ? undefined : setConfirming(false))}
            size="sm"
            title={suspending ? `Suspend ${account.name}?` : `Restore ${account.name}?`}
            description={
              suspending
                ? "The person keeps their data, but cannot sign in."
                : "The person can sign in and use their businesses again."
            }
            footer={
              <div className="flex justify-end gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={busy}
                  onClick={() => setConfirming(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant={suspending ? "danger" : "success"}
                  size="sm"
                  loading={busy}
                  onClick={applyStatus}
                >
                  {suspending ? "Suspend account" : "Restore account"}
                </Button>
              </div>
            }
          >
            <div className="space-y-3 text-sm leading-relaxed text-ink-600">
              {suspending ? (
                <>
                  <p>
                    <span className="font-semibold text-ink-900">{account.name}</span> will be signed
                    out and blocked from signing in with {account.email}.
                  </p>
                  <p>
                    Their businesses, sales, invoices and other records are kept untouched. You can
                    restore the account at any time from this page.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    <span className="font-semibold text-ink-900">{account.name}</span> will be able to
                    sign in with {account.email} again.
                  </p>
                  <p>Any business they belong to becomes reachable with the role they already hold.</p>
                </>
              )}
            </div>
          </Modal>
        </>
      )}
    </div>
  );
}
