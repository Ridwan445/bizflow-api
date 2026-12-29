import { useState } from "react";
import type { ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/Modal";
import { EmptyState, ErrorState } from "@/components/ui/EmptyState";
import { useFetch } from "@/hooks/useFetch";
import { useToast } from "@/contexts/ToastContext";
import { useBusiness } from "@/contexts/BusinessContext";
import { useAuth } from "@/contexts/AuthContext";
import { expenseService } from "@/services/expenseService";
import { formatCurrency, formatDate } from "@/utils/format";
import { can } from "@/utils/permissions";

function DetailRow({
  label,
  value,
  className,
}: {
  label: string;
  value: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">{label}</p>
      <div className="mt-1 text-sm font-medium text-ink-900">{value}</div>
    </div>
  );
}

export default function ExpenseDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { push } = useToast();
  const { currentBusiness } = useBusiness();
  const { user } = useAuth();
  const role = currentBusiness?.role ?? user?.role;
  const canWrite = can(role, "expenses:write");

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const { data: expense, loading, error, reload } = useFetch(
    () => expenseService.get(id ?? ""),
    [id, currentBusiness?.id],
  );

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <Link
          to="/expenses"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-500 transition hover:text-brand-600"
        >
          <ArrowLeft className="h-4 w-4" /> Back to expenses
        </Link>
        <Card>
          <CardContent className="space-y-3">
            <div className="h-4 w-1/2 animate-pulse rounded bg-ink-100" />
            <div className="h-24 animate-pulse rounded-xl bg-ink-100" />
            <div className="h-24 animate-pulse rounded-xl bg-ink-100" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !expense) {
    const notFound = error ? /not found/i.test(error) : false;
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <Link
          to="/expenses"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-500 transition hover:text-brand-600"
        >
          <ArrowLeft className="h-4 w-4" /> Back to expenses
        </Link>
        <Card>
          <CardContent>
            {notFound ? (
              <EmptyState
                title="Expense not found"
                description="This expense may have been deleted or belongs to another business."
                action={
                  <Link to="/expenses">
                    <Button variant="secondary" size="sm">
                      Back to expenses
                    </Button>
                  </Link>
                }
              />
            ) : (
              <ErrorState message={error ?? "Expense not found."} onRetry={reload} />
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await expenseService.remove(expense.id);
      push({
        title: "Expense deleted",
        description: `${expense.title} was removed.`,
        variant: "success",
      });
      navigate("/expenses");
    } catch {
      push({ title: "Could not delete expense", variant: "error" });
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link
        to="/expenses"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-500 transition hover:text-brand-600"
      >
        <ArrowLeft className="h-4 w-4" /> Back to expenses
      </Link>

      <PageHeader
        eyebrow={expense.reference}
        title={expense.title}
        description={`${expense.vendor} · ${formatDate(expense.date)}`}
        actions={
          canWrite ? (
            <>
              <Link to={`/expenses/${expense.id}/edit`}>
                <Button variant="secondary" size="sm" leftIcon={<Pencil className="h-4 w-4" />}>
                  Edit
                </Button>
              </Link>
              <Button
                variant="danger"
                size="sm"
                leftIcon={<Trash2 className="h-4 w-4" />}
                onClick={() => setConfirmOpen(true)}
              >
                Delete
              </Button>
            </>
          ) : undefined
        }
      />

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Expense details</CardTitle>
            <CardDescription>{expense.reference}</CardDescription>
          </div>
          <Badge tone="brand">{formatCurrency(expense.amount)}</Badge>
        </CardHeader>
        <CardContent className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
          <DetailRow label="Category" value={<Badge tone="info">{expense.category}</Badge>} />
          <DetailRow label="Vendor" value={expense.vendor} />
          <DetailRow label="Amount" value={formatCurrency(expense.amount)} />
          <DetailRow label="Date" value={formatDate(expense.date)} />
          <DetailRow label="Payment method" value={expense.paymentMethod} />
          <DetailRow label="Recorded by" value={expense.recordedBy} />
          <DetailRow
            label="Description"
            value={expense.description ? expense.description : "—"}
            className="sm:col-span-2"
          />
        </CardContent>
      </Card>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete expense"
        description={`“${expense.title}” (${expense.reference}) will be removed permanently.`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => {
          if (!deleting) setConfirmOpen(false);
        }}
      />
    </div>
  );
}
