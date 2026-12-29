import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CreditCard } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { PaymentBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { DataTable, type Column } from "@/components/ui/Table";
import { EmptyState } from "@/components/ui/EmptyState";
import { Avatar } from "@/components/ui/Avatar";
import { useFetch } from "@/hooks/useFetch";
import { useBusiness } from "@/contexts/BusinessContext";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import { saleService } from "@/services/saleService";
import type { SaleItem } from "@/types";
import { formatCurrency, formatDate, formatDateTime } from "@/utils/format";
import { can } from "@/utils/permissions";

export default function SaleDetailPage() {
  const { id = "" } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { push } = useToast();
  const { currentBusiness } = useBusiness();
  const { user } = useAuth();
  const role = currentBusiness?.role ?? user?.role;
  const canWrite = can(role, "sales:write");

  const { data: sale, loading, error, reload } = useFetch(() => saleService.get(id), [id, currentBusiness?.id]);

  const [paymentOpen, setPaymentOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (sale && paymentOpen) {
      setAmount(String(sale.amountPaid));
      setPaymentError(null);
    }
  }, [sale, paymentOpen]);

  const handleUpdatePayment = async () => {
    if (!sale) return;
    const parsed = Number(amount);
    if (!Number.isFinite(parsed) || parsed < 0) {
      setPaymentError("Enter a valid amount");
      return;
    }
    if (parsed > sale.total) {
      setPaymentError(`Amount cannot exceed the sale total (${formatCurrency(sale.total)})`);
      return;
    }
    setSaving(true);
    setPaymentError(null);
    try {
      const updated = await saleService.updatePayment(sale.id, parsed);
      push({
        title: "Payment updated",
        description: `${updated.reference} now has ${formatCurrency(updated.amountPaid)} paid.`,
      });
      setPaymentOpen(false);
      reload();
    } catch (err) {
      setPaymentError(err instanceof Error ? err.message : "Could not update the payment");
    } finally {
      setSaving(false);
    }
  };

  if (!loading && (error || !sale)) {
    return (
      <div className="space-y-5">
        <PageHeader eyebrow="Sales" title="Sale" description="The sale you are looking for could not be found." />
        <Card>
          <EmptyState
            title="Sale not found"
            description={error ?? "This sale may have been removed or does not exist."}
            action={
              <Button variant="secondary" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />} onClick={() => navigate("/sales")}>
                Back to sales
              </Button>
            }
          />
        </Card>
      </div>
    );
  }

  const columns: Column<SaleItem>[] = [
    {
      key: "product",
      header: "Product",
      render: (item) => <span className="font-medium text-ink-900">{item.productName}</span>,
    },
    {
      key: "quantity",
      header: "Quantity",
      align: "center",
      render: (item) => <span className="text-ink-700">{item.quantity}</span>,
    },
    {
      key: "unitPrice",
      header: "Unit price",
      align: "right",
      render: (item) => <span className="text-ink-700">{formatCurrency(item.unitPrice)}</span>,
    },
    {
      key: "lineTotal",
      header: "Line total",
      align: "right",
      render: (item) => (
        <span className="font-semibold text-ink-900">{formatCurrency(item.unitPrice * item.quantity)}</span>
      ),
    },
  ];

  const detailRows = loading || !sale ? [] : sale.items;
  const balance = sale ? Math.max(sale.total - sale.amountPaid, 0) : 0;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Sale details"
        title={loading ? "Loading sale…" : (sale?.reference ?? "Sale")}
        description={sale ? `Recorded on ${formatDateTime(sale.createdAt)} by ${sale.createdBy}` : undefined}
        actions={
          <>
            <Button variant="secondary" leftIcon={<ArrowLeft className="h-4 w-4" />} onClick={() => navigate("/sales")}>
              Back to sales
            </Button>
            {sale && canWrite ? (
              <Button
                leftIcon={<CreditCard className="h-4 w-4" />}
                onClick={() => setPaymentOpen(true)}
                disabled={loading}
              >
                Update payment
              </Button>
            ) : null}
          </>
        }
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>Items</CardTitle>
              <CardDescription>
                {sale ? `${sale.items.length} product${sale.items.length === 1 ? "" : "s"} in this sale` : undefined}
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <DataTable
              columns={columns}
              rows={detailRows}
              keyFor={(item) => `${item.productId}-${item.quantity}`}
              loading={loading}
              emptyTitle="No items"
              emptyDescription="This sale has no products attached."
            />
            {sale ? (
              <div className="space-y-2 border-t border-ink-100 px-5 py-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-ink-500">Subtotal</span>
                  <span className="font-medium text-ink-800">{formatCurrency(sale.subtotal)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-ink-500">Discount</span>
                  <span className="font-medium text-ink-800">−{formatCurrency(sale.discount)}</span>
                </div>
                <div className="flex items-center justify-between border-t border-ink-100 pt-2">
                  <span className="font-semibold text-ink-900">Total</span>
                  <span className="text-base font-bold text-brand-600">{formatCurrency(sale.total)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-ink-500">Amount paid</span>
                  <span className="font-medium text-emerald-600">{formatCurrency(sale.amountPaid)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-ink-500">Balance</span>
                  <span className={balance > 0 ? "font-semibold text-amber-600" : "font-semibold text-emerald-600"}>
                    {formatCurrency(balance)}
                  </span>
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>

        <div className="space-y-5">
          {sale ? (
            <>
              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>Customer</CardTitle>
                    <CardDescription>Who this sale belongs to.</CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <Link
                    to={`/customers/${sale.customerId}`}
                    className="flex items-center gap-3 rounded-xl border border-ink-200/70 p-3 transition hover:bg-ink-50"
                  >
                    <Avatar name={sale.customerName} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink-900">{sale.customerName}</p>
                      <p className="text-xs text-ink-500">View customer profile</p>
                    </div>
                  </Link>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>Details</CardTitle>
                    <CardDescription>Payment information for this sale.</CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-ink-500">Status</span>
                    <PaymentBadge status={sale.status} />
                  </div>
                  {([
                    ["Payment method", sale.paymentMethod],
                    ["Date", formatDate(sale.createdAt)],
                    ["Recorded by", sale.createdBy],
                  ] as const).map(([label, value]) => (
                    <div key={label} className="flex items-center justify-between">
                      <span className="text-ink-500">{label}</span>
                      <span className="font-medium text-ink-800">{value}</span>
                    </div>
                  ))}
                  {sale.note ? (
                    <div className="rounded-xl bg-ink-50 p-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-400">Note</p>
                      <p className="mt-1 text-xs leading-relaxed text-ink-600">{sale.note}</p>
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            </>
          ) : (
            <Card>
              <CardContent className="py-6 text-sm text-ink-500">Loading sale details…</CardContent>
            </Card>
          )}
        </div>
      </div>

      <Modal
        open={paymentOpen}
        onClose={() => setPaymentOpen(false)}
        title="Update payment"
        description={sale ? `Amount received so far: ${formatCurrency(sale.amountPaid)} of ${formatCurrency(sale.total)}` : undefined}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setPaymentOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button size="sm" loading={saving} onClick={handleUpdatePayment}>
              Save payment
            </Button>
          </div>
        }
      >
        <Field
          label="Amount paid"
          htmlFor="sale-payment-amount"
          hint={sale ? `Maximum is the sale total (${formatCurrency(sale.total)})` : undefined}
          error={paymentError ?? undefined}
        >
          <Input
            id="sale-payment-amount"
            type="number"
            min={0}
            max={sale?.total ?? 0}
            value={amount}
            error={Boolean(paymentError)}
            onChange={(event) => setAmount(event.target.value)}
          />
        </Field>
      </Modal>
    </div>
  );
}
