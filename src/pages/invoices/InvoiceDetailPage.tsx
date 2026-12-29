import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Ban,
  CheckCircle2,
  CreditCard,
  MoreHorizontal,
  Printer,
  Send,
  Trash2,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Dropdown, DropdownItem } from "@/components/ui/Dropdown";
import { DataTable, type Column } from "@/components/ui/Table";
import { ErrorState } from "@/components/ui/EmptyState";
import { useFetch } from "@/hooks/useFetch";
import { useAuth } from "@/contexts/AuthContext";
import { useBusiness } from "@/contexts/BusinessContext";
import { useToast } from "@/contexts/ToastContext";
import { invoiceService, invoiceStatus } from "@/services/invoiceService";
import { INVOICE_STATUS_LABELS } from "@/types";
import type { Invoice, InvoiceItem, InvoiceStatus } from "@/types";
import { can } from "@/utils/permissions";
import { cn, formatCurrency, formatDate, formatDateTime, formatNumber } from "@/utils/format";

type BadgeTone = "neutral" | "info" | "warning" | "success" | "danger";

const STATUS_TONES: Record<InvoiceStatus, BadgeTone> = {
  DRAFT: "neutral",
  SENT: "info",
  PARTIAL: "warning",
  PAID: "success",
  OVERDUE: "danger",
  CANCELLED: "neutral",
};

function InvoiceStatusBadge({ invoice }: { invoice: Invoice }) {
  const status = invoiceStatus(invoice);
  return <Badge tone={STATUS_TONES[status]}>{INVOICE_STATUS_LABELS[status]}</Badge>;
}

type PendingAction = "SENT" | "PAID" | "CANCELLED" | "DELETE";

interface ConfirmationCopy {
  title: string;
  description: string;
  body: string;
  confirmLabel: string;
}

const CONFIRM_COPY: Record<PendingAction, (invoice: Invoice) => ConfirmationCopy> = {
  SENT: (invoice) => ({
    title: "Mark as sent",
    description: `${invoice.number} for ${invoice.customerName}`,
    body: "The invoice will be marked as sent and start counting toward what this customer owes. You can change the status again later.",
    confirmLabel: "Mark as sent",
  }),
  PAID: (invoice) => ({
    title: "Mark as paid",
    description: `${invoice.number} for ${invoice.customerName}`,
    body: `The full ${formatCurrency(invoice.total)} will be recorded as received and the balance will clear.`,
    confirmLabel: "Mark as paid",
  }),
  CANCELLED: (invoice) => ({
    title: "Cancel invoice",
    description: `${invoice.number} for ${invoice.customerName}`,
    body: "The invoice stays on record but no longer counts as money owed by this customer.",
    confirmLabel: "Cancel invoice",
  }),
  DELETE: (invoice) => ({
    title: "Delete invoice",
    description: `${invoice.number} for ${invoice.customerName}`,
    body: "The invoice and its line items are removed permanently. This cannot be undone.",
    confirmLabel: "Delete invoice",
  }),
};

export default function InvoiceDetailPage() {
  const { id = "" } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { push } = useToast();
  const { user } = useAuth();
  const { currentBusiness } = useBusiness();
  const role = currentBusiness?.role ?? user?.role;
  const canWrite = can(role, "invoices:write");

  const { data: invoice, loading, error, reload } = useFetch(() => invoiceService.get(id), [
    id,
    currentBusiness?.id,
  ]);

  const [paymentOpen, setPaymentOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [paymentSaving, setPaymentSaving] = useState(false);
  const [pending, setPending] = useState<PendingAction | null>(null);
  const [acting, setActing] = useState(false);

  const balance = invoice ? Math.max(invoice.total - invoice.amountPaid, 0) : 0;
  const derivedStatus = invoice ? invoiceStatus(invoice) : null;
  const canCollectPayment =
    Boolean(invoice) && derivedStatus !== "DRAFT" && derivedStatus !== "CANCELLED" && balance > 0;
  const confirmation = pending && invoice ? CONFIRM_COPY[pending](invoice) : null;

  const openPayment = () => {
    setAmount(balance > 0 ? String(balance) : "");
    setPaymentError(null);
    setPaymentOpen(true);
  };

  const handleRecordPayment = async () => {
    if (!invoice) return;
    const parsed = Number(amount);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setPaymentError("Enter an amount greater than zero.");
      return;
    }
    if (parsed > balance) {
      setPaymentError(`Amount cannot be more than the outstanding balance (${formatCurrency(balance)}).`);
      return;
    }
    setPaymentSaving(true);
    setPaymentError(null);
    try {
      const updated = await invoiceService.recordPayment(invoice.id, parsed);
      push({
        title: "Payment recorded",
        description: `${formatCurrency(parsed)} was applied to ${updated.number}.`,
        variant: "success",
      });
      setPaymentOpen(false);
      reload();
    } catch (err) {
      setPaymentError(err instanceof Error ? err.message : "Could not record this payment.");
    } finally {
      setPaymentSaving(false);
    }
  };

  const handleConfirm = async () => {
    if (!invoice || !pending) return;
    setActing(true);
    try {
      if (pending === "DELETE") {
        await invoiceService.remove(invoice.id);
        push({
          title: "Invoice deleted",
          description: `${invoice.number} was removed.`,
          variant: "success",
        });
        navigate("/invoices");
        return;
      }
      const updated = await invoiceService.setStatus(invoice.id, pending);
      push({
        title:
          pending === "SENT"
            ? "Invoice marked as sent"
            : pending === "PAID"
              ? "Invoice marked as paid"
              : "Invoice cancelled",
        description: `${updated.number} is now ${INVOICE_STATUS_LABELS[invoiceStatus(updated)].toLowerCase()}.`,
        variant: "success",
      });
      setPending(null);
      reload();
    } catch (err) {
      push({
        title: "Could not update invoice",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "error",
      });
    } finally {
      setActing(false);
    }
  };

  const itemColumns: Column<InvoiceItem>[] = [
    {
      key: "description",
      header: "Description",
      render: (item) => <span className="font-medium text-ink-900">{item.description}</span>,
    },
    {
      key: "quantity",
      header: "Qty",
      align: "center",
      render: (item) => <span className="text-ink-700">{formatNumber(item.quantity)}</span>,
    },
    {
      key: "unitPrice",
      header: "Unit price",
      align: "right",
      render: (item) => <span className="text-ink-700">{formatCurrency(item.unitPrice)}</span>,
    },
    {
      key: "amount",
      header: "Amount",
      align: "right",
      render: (item) => (
        <span className="font-semibold text-ink-900">{formatCurrency(item.quantity * item.unitPrice)}</span>
      ),
    },
  ];

  const backLink = (
    <Link
      to="/invoices"
      className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-500 transition hover:text-brand-600 print:hidden"
    >
      <ArrowLeft className="h-4 w-4" /> Back to invoices
    </Link>
  );

  if (!loading && (error || !invoice)) {
    return (
      <div className="space-y-5">
        {backLink}
        <PageHeader
          eyebrow="Money"
          title="Invoice"
          description="The invoice you are looking for could not be found."
        />
        <Card>
          <ErrorState
            message={error ?? "This invoice may have been deleted or does not exist."}
            onRetry={reload}
          />
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {backLink}

      <PageHeader
        eyebrow="Invoice"
        title={loading ? "Loading invoice…" : (invoice?.number ?? "Invoice")}
        description={
          invoice
            ? `Issued ${formatDate(invoice.issueDate)} · Due ${formatDate(invoice.dueDate)}`
            : undefined
        }
        actions={
          <div className="flex flex-wrap items-center gap-2 print:hidden">
            <Button
              variant="secondary"
              leftIcon={<Printer className="h-4 w-4" />}
              onClick={() => window.print()}
            >
              Print
            </Button>
            {canWrite && invoice ? (
              <>
                {derivedStatus === "DRAFT" ? (
                  <Button leftIcon={<Send className="h-4 w-4" />} onClick={() => setPending("SENT")}>
                    Mark as sent
                  </Button>
                ) : null}
                {canCollectPayment ? (
                  <Button leftIcon={<CreditCard className="h-4 w-4" />} onClick={openPayment}>
                    Record payment
                  </Button>
                ) : null}
                <Dropdown
                  trigger={
                    <Button variant="secondary" leftIcon={<MoreHorizontal className="h-4 w-4" />}>
                      More
                    </Button>
                  }
                >
                  {canCollectPayment ? (
                    <DropdownItem
                      icon={<CheckCircle2 className="h-4 w-4" />}
                      onClick={() => setPending("PAID")}
                    >
                      Mark as paid
                    </DropdownItem>
                  ) : null}
                  {derivedStatus !== "CANCELLED" && derivedStatus !== "PAID" ? (
                    <DropdownItem danger icon={<Ban className="h-4 w-4" />} onClick={() => setPending("CANCELLED")}>
                      Cancel invoice
                    </DropdownItem>
                  ) : null}
                  <DropdownItem danger icon={<Trash2 className="h-4 w-4" />} onClick={() => setPending("DELETE")}>
                    Delete
                  </DropdownItem>
                </Dropdown>
              </>
            ) : null}
          </div>
        }
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="overflow-hidden lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-ink-100 px-5 py-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">From</p>
              <p className="mt-1 text-base font-semibold text-ink-900">
                {currentBusiness?.name ?? "Your business"}
              </p>
              {currentBusiness ? (
                <div className="mt-1 space-y-0.5 text-xs leading-relaxed text-ink-500">
                  {currentBusiness.address ? <p>{currentBusiness.address}</p> : null}
                  <p>
                    {[currentBusiness.city, currentBusiness.state, currentBusiness.country]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                  <p>
                    {currentBusiness.email}
                    {currentBusiness.phone ? ` · ${currentBusiness.phone}` : ""}
                  </p>
                  {currentBusiness.taxId ? <p>Tax ID: {currentBusiness.taxId}</p> : null}
                </div>
              ) : null}
            </div>
            <div className="sm:text-right">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">Invoice</p>
              <p className="mt-1 text-lg font-bold text-ink-900">{invoice?.number ?? "—"}</p>
              {invoice ? (
                <div className="mt-2 flex sm:justify-end">
                  <InvoiceStatusBadge invoice={invoice} />
                </div>
              ) : null}
            </div>
          </div>

          <div className="grid gap-4 border-b border-ink-100 px-5 py-4 sm:grid-cols-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">Bill to</p>
              <p className="mt-1 text-sm font-semibold text-ink-900">{invoice?.customerName ?? "—"}</p>
              {invoice?.customerEmail ? (
                <p className="text-xs text-ink-500">{invoice.customerEmail}</p>
              ) : null}
              {invoice?.customerAddress ? (
                <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-ink-500">
                  {invoice.customerAddress}
                </p>
              ) : null}
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">Issue date</p>
              <p className="mt-1 text-sm font-medium text-ink-800">{formatDate(invoice?.issueDate)}</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">Due date</p>
              <p
                className={cn(
                  "mt-1 text-sm font-medium",
                  derivedStatus === "OVERDUE" ? "font-semibold text-rose-600" : "text-ink-800",
                )}
              >
                {formatDate(invoice?.dueDate)}
              </p>
              {derivedStatus === "OVERDUE" ? (
                <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wide text-rose-600">Past due</p>
              ) : null}
            </div>
          </div>

          <DataTable
            columns={itemColumns}
            rows={invoice?.items ?? []}
            keyFor={(item) => item.id}
            loading={loading}
            emptyTitle="No line items"
            emptyDescription="This invoice has no line items on it."
          />

          {invoice ? (
            <div className="space-y-2 border-t border-ink-100 px-5 py-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-ink-500">Subtotal</span>
                <span className="font-medium text-ink-800">{formatCurrency(invoice.subtotal)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-500">Discount</span>
                <span className="font-medium text-ink-800">−{formatCurrency(invoice.discount)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-500">Tax ({invoice.taxRate}%)</span>
                <span className="font-medium text-ink-800">{formatCurrency(invoice.tax)}</span>
              </div>
              <div className="flex items-center justify-between border-t border-ink-100 pt-2">
                <span className="font-semibold text-ink-900">Total</span>
                <span className="text-base font-bold text-brand-600">{formatCurrency(invoice.total)}</span>
              </div>
            </div>
          ) : null}

          {invoice?.notes ? (
            <div className="border-t border-ink-100 px-5 py-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">Notes</p>
              <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-ink-600">{invoice.notes}</p>
            </div>
          ) : null}
        </Card>

        <div className="space-y-5 print:hidden">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Payment</CardTitle>
                <CardDescription>What has been received so far.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-ink-500">Status</span>
                {invoice ? <InvoiceStatusBadge invoice={invoice} /> : <span className="text-ink-400">—</span>}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-500">Invoice total</span>
                <span className="font-semibold text-ink-900">{formatCurrency(invoice?.total ?? 0)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-500">Amount paid</span>
                <span className="font-medium text-emerald-600">{formatCurrency(invoice?.amountPaid ?? 0)}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-ink-50 px-3.5 py-2.5">
                <span className="text-ink-500">Balance</span>
                <span
                  className={cn(
                    "font-semibold",
                    balance > 0 ? "text-amber-600" : "text-emerald-600",
                  )}
                >
                  {formatCurrency(balance)}
                </span>
              </div>
              {canWrite && invoice && canCollectPayment ? (
                <Button
                  fullWidth
                  size="sm"
                  leftIcon={<CreditCard className="h-4 w-4" />}
                  onClick={openPayment}
                >
                  Record payment
                </Button>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Details</CardTitle>
                <CardDescription>How this invoice came to be.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="text-ink-500">Created</span>
                <span className="text-right font-medium text-ink-800">
                  {invoice ? formatDateTime(invoice.createdAt) : "—"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-ink-500">Created by</span>
                <span className="text-right font-medium text-ink-800">{invoice?.createdBy ?? "—"}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-ink-500">Line items</span>
                <span className="font-medium text-ink-800">
                  {invoice ? formatNumber(invoice.items.length) : "—"}
                </span>
              </div>
              {invoice ? (
                <Link
                  to={`/customers/${invoice.customerId}`}
                  className="flex items-center justify-between rounded-xl border border-ink-200/70 px-3.5 py-2.5 text-xs font-semibold text-brand-700 transition hover:bg-brand-50"
                >
                  View customer profile
                  <ArrowLeft className="h-3.5 w-3.5 rotate-180" />
                </Link>
              ) : null}
            </CardContent>
          </Card>
        </div>
      </div>

      <Modal
        open={paymentOpen}
        onClose={() => {
          if (!paymentSaving) setPaymentOpen(false);
        }}
        title="Record a payment"
        description={
          invoice
            ? `${invoice.number} · ${formatCurrency(invoice.amountPaid)} paid of ${formatCurrency(invoice.total)}`
            : undefined
        }
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setPaymentOpen(false)} disabled={paymentSaving}>
              Cancel
            </Button>
            <Button size="sm" loading={paymentSaving} onClick={() => void handleRecordPayment()}>
              Record payment
            </Button>
          </div>
        }
      >
        <Field
          label="Amount"
          htmlFor="invoice-payment-amount"
          hint={`Outstanding balance: ${formatCurrency(balance)}`}
          error={paymentError ?? undefined}
        >
          <Input
            id="invoice-payment-amount"
            type="number"
            min={0}
            max={balance}
            step="0.01"
            value={amount}
            error={Boolean(paymentError)}
            onChange={(event) => {
              setAmount(event.target.value);
              setPaymentError(null);
            }}
          />
        </Field>
      </Modal>

      <Modal
        open={Boolean(pending && invoice)}
        onClose={() => {
          if (!acting) setPending(null);
        }}
        title={confirmation?.title ?? "Confirm"}
        description={confirmation?.description}
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setPending(null)} disabled={acting}>
              Cancel
            </Button>
            <Button
              variant={pending === "DELETE" || pending === "CANCELLED" ? "danger" : "primary"}
              size="sm"
              loading={acting}
              onClick={() => void handleConfirm()}
            >
              {confirmation?.confirmLabel ?? "Confirm"}
            </Button>
          </div>
        }
      >
        <p className="text-sm leading-relaxed text-ink-600">{confirmation?.body}</p>
      </Modal>
    </div>
  );
}
