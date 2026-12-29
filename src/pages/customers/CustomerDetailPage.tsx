import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft, Clock, CreditCard, Mail, Pencil, Phone, Receipt, Trash2, TrendingUp, Wallet,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Avatar } from "@/components/ui/Avatar";
import { Badge, PaymentBadge } from "@/components/ui/Badge";
import { StatCard } from "@/components/ui/StatCard";
import { DataTable } from "@/components/ui/Table";
import type { Column } from "@/components/ui/Table";
import { Modal, ConfirmDialog } from "@/components/ui/Modal";
import { ErrorState } from "@/components/ui/EmptyState";
import { useFetch } from "@/hooks/useFetch";
import { useBusiness } from "@/contexts/BusinessContext";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import { customerService } from "@/services/customerService";
import type { Sale } from "@/types";
import { formatCurrency, formatDate, formatDateTime } from "@/utils/format";
import { can } from "@/utils/permissions";

const BackLink = () => (
  <Link to="/customers" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-500 transition hover:text-brand-700">
    <ArrowLeft className="h-4 w-4" />
    Back to customers
  </Link>
);

export default function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentBusiness } = useBusiness();
  const { user } = useAuth();
  const { push } = useToast();
  const role = currentBusiness?.role ?? user?.role;
  const canWrite = can(role, "customers:write");

  const { data, loading, error, reload } = useFetch(
    () => customerService.get(id ?? ""),
    [currentBusiness?.id, id],
  );

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [amountError, setAmountError] = useState<string | undefined>();
  const [paying, setPaying] = useState(false);

  const customer = data?.customer;
  const sales = data?.sales ?? [];
  const outstanding = customer?.outstanding ?? 0;

  useEffect(() => {
    if (paymentOpen && customer) {
      setAmount(String(customer.outstanding));
      setAmountError(undefined);
    }
  }, [paymentOpen, customer]);

  const handleDelete = async () => {
    if (!customer) return;
    setDeleting(true);
    try {
      await customerService.remove(customer.id);
      push({ title: "Customer deleted", description: `${customer.name} was removed.`, variant: "success" });
      navigate("/customers");
    } catch {
      push({ title: "Could not delete customer", variant: "error" });
    } finally {
      setDeleting(false);
    }
  };

  const handlePayment = async () => {
    if (!customer) return;
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) {
      setAmountError("Enter an amount greater than zero.");
      return;
    }
    if (value > customer.outstanding) {
      setAmountError("Amount cannot exceed the outstanding balance.");
      return;
    }
    setPaying(true);
    try {
      const result = await customerService.recordPayment(customer.id, value);
      push({ title: "Payment recorded", description: `${formatCurrency(result.applied)} applied to ${customer.name}.`, variant: "success" });
      setPaymentOpen(false);
      reload();
    } catch {
      push({ title: "Could not record payment", variant: "error" });
    } finally {
      setPaying(false);
    }
  };

  const columns: Column<Sale>[] = [
    { key: "reference", header: "Reference", render: (row) => <span className="font-medium text-ink-900">{row.reference}</span> },
    { key: "items", header: "Items", align: "right", render: (row) => <span className="text-ink-600">{row.items.length}</span> },
    { key: "total", header: "Total", align: "right", render: (row) => <span className="font-semibold text-ink-900">{formatCurrency(row.total)}</span> },
    { key: "status", header: "Payment", render: (row) => <PaymentBadge status={row.status} /> },
    { key: "date", header: "Date", align: "right", render: (row) => <span className="text-ink-500">{formatDateTime(row.createdAt)}</span> },
  ];

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-ink-100" />
        <div className="h-28 animate-pulse rounded-2xl bg-white shadow-card" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-28 animate-pulse rounded-2xl bg-white shadow-card" />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-2xl bg-white shadow-card" />
      </div>
    );
  }

  if (error || !customer) {
    return (
      <div className="space-y-5">
        <BackLink />
        <Card>
          <CardContent>
            <ErrorState message="We could not find this customer. They may have been deleted." onRetry={reload} />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <BackLink />

      <Card>
        <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar name={customer.name} size="lg" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-ink-900">{customer.name}</h1>
                {customer.outstanding > 0 ? (
                  <Badge tone="danger">{formatCurrency(customer.outstanding)} due</Badge>
                ) : (
                  <Badge tone="success">Cleared</Badge>
                )}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-500">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-ink-400" />
                  {customer.email}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-ink-400" />
                  {customer.phone}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-ink-400" />
                  Customer since {formatDate(customer.createdAt)}
                </span>
              </div>
            </div>
          </div>
          {canWrite ? (
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="secondary" onClick={() => setDeleteOpen(true)} leftIcon={<Trash2 className="h-4 w-4" />} className="text-rose-600 hover:bg-rose-50">
                Delete
              </Button>
              <Link to={`/customers/${customer.id}/edit`}>
                <Button variant="secondary" leftIcon={<Pencil className="h-4 w-4" />}>Edit</Button>
              </Link>
              <Button onClick={() => setPaymentOpen(true)} disabled={customer.outstanding <= 0} leftIcon={<Wallet className="h-4 w-4" />}>
                Record payment
              </Button>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total spent" value={formatCurrency(customer.totalSpent)} icon={<TrendingUp className="h-4 w-4" />} tone="brand" />
        <StatCard label="Orders" value={String(customer.orders)} icon={<Receipt className="h-4 w-4" />} tone="accent" />
        <StatCard label="Outstanding" value={formatCurrency(customer.outstanding)} icon={<CreditCard className="h-4 w-4" />} tone="rose" />
        <StatCard label="Last purchase" value={formatDate(customer.lastPurchaseAt)} icon={<Clock className="h-4 w-4" />} tone="sky" />
      </div>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Purchase history</CardTitle>
            <CardDescription>Sales recorded for this customer</CardDescription>
          </div>
          {can(role, "sales:write") ? (
            <Link to="/sales/new" className="text-xs font-semibold text-brand-700 hover:underline">
              Record a sale
            </Link>
          ) : null}
        </CardHeader>
        <CardContent className="px-0 pb-0 pt-4">
          <DataTable
            columns={columns}
            rows={sales}
            keyFor={(row) => row.id}
            onRowClick={(row) => navigate(`/sales/${row.id}`)}
            emptyTitle="No purchases yet"
            emptyDescription="When this customer buys something, it will show up here."
          />
        </CardContent>
      </Card>

      {customer.notes ? (
        <Card>
          <CardHeader>
            <CardTitle>Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed text-ink-600">{customer.notes}</p>
          </CardContent>
        </Card>
      ) : null}

      <Modal
        open={paymentOpen}
        onClose={() => setPaymentOpen(false)}
        title="Record payment"
        description={`Amount cannot exceed the outstanding ${formatCurrency(outstanding)}.`}
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setPaymentOpen(false)} disabled={paying}>
              Cancel
            </Button>
            <Button size="sm" loading={paying} onClick={handlePayment}>
              Record payment
            </Button>
          </div>
        }
      >
        <label htmlFor="payment-amount" className="block text-[13px] font-medium text-ink-700">
          Amount
        </label>
        <Input
          id="payment-amount"
          type="number"
          min={0}
          max={outstanding}
          step="0.01"
          value={amount}
          onChange={(event) => {
            setAmount(event.target.value);
            setAmountError(undefined);
          }}
          error={Boolean(amountError)}
          className="mt-1.5"
        />
        {amountError ? <p className="mt-1.5 text-xs font-medium text-rose-600">{amountError}</p> : null}
      </Modal>

      <ConfirmDialog
        open={deleteOpen}
        title="Delete customer"
        description={`${customer.name} will be removed along with their references.`}
        confirmLabel="Delete customer"
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteOpen(false)}
      />
    </div>
  );
}
