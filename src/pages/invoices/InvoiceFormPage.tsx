import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, ArrowLeft, Plus, Save, Send, Trash2, UserPlus } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Input";
import { EmptyState, ErrorState } from "@/components/ui/EmptyState";
import { useFetch } from "@/hooks/useFetch";
import { useBusiness } from "@/contexts/BusinessContext";
import { useToast } from "@/contexts/ToastContext";
import { customerService } from "@/services/customerService";
import { invoiceService } from "@/services/invoiceService";
import { formatCurrency } from "@/utils/format";

interface LineItemDraft {
  key: string;
  description: string;
  quantity: string;
  unitPrice: string;
}

interface LineErrors {
  description?: string;
  quantity?: string;
  unitPrice?: string;
}

interface FormErrors {
  customer?: string;
  issueDate?: string;
  dueDate?: string;
  lines?: string;
}

let lineSequence = 0;

function emptyLine(): LineItemDraft {
  lineSequence += 1;
  return { key: `line-${lineSequence}`, description: "", quantity: "1", unitPrice: "" };
}

function dateInput(date: Date): string {
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function todayInput(): string {
  return dateInput(new Date());
}

function dueDateInput(daysAhead: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  return dateInput(date);
}

function lineAmount(line: LineItemDraft): number {
  const quantity = Number(line.quantity);
  const unitPrice = Number(line.unitPrice);
  if (!Number.isFinite(quantity) || !Number.isFinite(unitPrice)) return 0;
  if (quantity <= 0 || unitPrice < 0) return 0;
  return quantity * unitPrice;
}

export default function InvoiceFormPage() {
  const navigate = useNavigate();
  const { push } = useToast();
  const { currentBusiness } = useBusiness();

  const {
    data: customers,
    loading: customersLoading,
    error: customersError,
    reload: reloadCustomers,
  } = useFetch(() => customerService.options(), [currentBusiness?.id]);

  const [customerId, setCustomerId] = useState("");
  const [issueDate, setIssueDate] = useState(todayInput);
  const [dueDate, setDueDate] = useState(() => dueDateInput(14));
  const [lines, setLines] = useState<LineItemDraft[]>(() => [emptyLine()]);
  const [discount, setDiscount] = useState("0");
  const [taxRate, setTaxRate] = useState("0");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [lineErrors, setLineErrors] = useState<Record<string, LineErrors>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState<"DRAFT" | "SENT" | null>(null);

  const totals = useMemo(() => {
    const subtotal = lines.reduce((sum, line) => sum + lineAmount(line), 0);
    const discountValue = Math.min(Math.max(Number(discount) || 0, 0), subtotal);
    const taxRateValue = Math.min(Math.max(Number(taxRate) || 0, 0), 100);
    const tax = Math.round(((subtotal - discountValue) * taxRateValue) / 100);
    return { subtotal, discount: discountValue, tax, taxRate: taxRateValue, total: subtotal - discountValue + tax };
  }, [lines, discount, taxRate]);

  const updateLine = (key: string, patch: Partial<LineItemDraft>) => {
    setLines((current) => current.map((line) => (line.key === key ? { ...line, ...patch } : line)));
    setLineErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
    setErrors((current) => ({ ...current, lines: undefined }));
  };

  const addLine = () => {
    setLines((current) => [...current, emptyLine()]);
    setErrors((current) => ({ ...current, lines: undefined }));
  };

  const removeLine = (key: string) => {
    setLines((current) => current.filter((line) => line.key !== key));
    setLineErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  };

  const validate = () => {
    const next: FormErrors = {};
    const nextLineErrors: Record<string, LineErrors> = {};

    if (!customerId) next.customer = "Choose a customer for this invoice.";
    if (!issueDate) next.issueDate = "Choose the date this invoice is issued.";
    if (!dueDate) next.dueDate = "Choose a due date.";
    else if (issueDate && dueDate < issueDate) {
      next.dueDate = "The due date cannot be before the issue date.";
    }

    let completeLines = 0;
    lines.forEach((line) => {
      const quantity = Number(line.quantity);
      const unitPrice = Number(line.unitPrice);
      const started = Boolean(line.description.trim() || line.unitPrice.trim());
      const errorsForLine: LineErrors = {};

      if (!line.description.trim()) errorsForLine.description = "Enter a description.";
      if (!line.quantity.trim() || !Number.isFinite(quantity) || quantity <= 0) {
        errorsForLine.quantity = "Quantity must be more than 0.";
      }
      if (!line.unitPrice.trim() || !Number.isFinite(unitPrice)) {
        errorsForLine.unitPrice = "Enter a unit price.";
      } else if (unitPrice < 0) {
        errorsForLine.unitPrice = "Unit price cannot be negative.";
      }

      if (Object.keys(errorsForLine).length === 0) {
        completeLines += 1;
      } else if (started) {
        nextLineErrors[line.key] = errorsForLine;
      }
    });

    if (completeLines === 0) {
      next.lines = "Add at least one complete line — a description, a quantity above zero and a unit price.";
      const firstLine = lines[0];
      if (firstLine && !nextLineErrors[firstLine.key]) {
        nextLineErrors[firstLine.key] = {
          description: "Enter a description.",
          quantity: "Quantity must be more than 0.",
          unitPrice: "Enter a unit price.",
        };
      }
    }

    return { next, nextLineErrors };
  };

  const handleSubmit = async (status: "DRAFT" | "SENT") => {
    setFormError(null);
    const { next, nextLineErrors } = validate();
    setErrors(next);
    setLineErrors(nextLineErrors);
    if (Object.values(next).some(Boolean) || Object.keys(nextLineErrors).length > 0) {
      setFormError("Please fix the highlighted fields before saving.");
      return;
    }

    setSaving(status);
    try {
      const created = await invoiceService.create({
        customerId,
        issueDate,
        dueDate,
        items: lines.map((line) => ({
          description: line.description.trim(),
          quantity: Number(line.quantity),
          unitPrice: Number(line.unitPrice),
        })),
        discount: totals.discount,
        taxRate: totals.taxRate,
        notes: notes.trim() || undefined,
        status,
      });
      push({
        title: status === "SENT" ? "Invoice sent" : "Draft saved",
        description: `${created.number} for ${created.customerName} was created.`,
        variant: "success",
      });
      navigate(`/invoices/${created.id}`);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not save this invoice.");
    } finally {
      setSaving(null);
    }
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    void handleSubmit("DRAFT");
  };

  const backLink = (
    <Link
      to="/invoices"
      className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-500 transition hover:text-brand-600"
    >
      <ArrowLeft className="h-4 w-4" /> Back to invoices
    </Link>
  );

  const header = (
    <PageHeader
      eyebrow="Money"
      title="New invoice"
      description="Bill a customer for what you delivered and keep track of the payment."
    />
  );

  if (customersLoading) {
    return (
      <div className="mx-auto max-w-4xl space-y-5">
        {backLink}
        {header}
        <Card>
          <CardContent className="space-y-3">
            <div className="h-4 w-1/3 animate-pulse rounded bg-ink-100" />
            <div className="h-10 animate-pulse rounded-xl bg-ink-100" />
            <div className="h-10 animate-pulse rounded-xl bg-ink-100" />
            <div className="h-10 animate-pulse rounded-xl bg-ink-100" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (customersError) {
    return (
      <div className="mx-auto max-w-4xl space-y-5">
        {backLink}
        {header}
        <Card>
          <CardContent>
            <ErrorState message={customersError} onRetry={reloadCustomers} />
          </CardContent>
        </Card>
      </div>
    );
  }

  if ((customers ?? []).length === 0) {
    return (
      <div className="mx-auto max-w-4xl space-y-5">
        {backLink}
        {header}
        <Card>
          <EmptyState
            icon={<UserPlus className="h-6 w-6" />}
            title="Add a customer first"
            description="An invoice has to be billed to someone. Add your first customer, then come back to create the invoice."
            action={
              <Link to="/customers/new">
                <Button size="sm" leftIcon={<UserPlus className="h-4 w-4" />}>
                  Add a customer
                </Button>
              </Link>
            }
          />
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      {backLink}
      {header}

      <form onSubmit={onSubmit} noValidate>
        <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
          <div className="space-y-5">
            <Card>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Customer"
                  htmlFor="invoice-customer"
                  required
                  error={errors.customer}
                  className="sm:col-span-2"
                >
                  <Select
                    id="invoice-customer"
                    value={customerId}
                    error={Boolean(errors.customer)}
                    onChange={(event) => {
                      setCustomerId(event.target.value);
                      setErrors((current) => ({ ...current, customer: undefined }));
                    }}
                  >
                    <option value="">Select a customer…</option>
                    {(customers ?? []).map((customer) => (
                      <option key={customer.id} value={customer.id}>
                        {customer.name} —{" "}
                        {customer.outstanding > 0
                          ? `owes ${formatCurrency(customer.outstanding)}`
                          : "no outstanding balance"}
                      </option>
                    ))}
                  </Select>
                </Field>

                <Field label="Issue date" htmlFor="invoice-issue-date" required error={errors.issueDate}>
                  <Input
                    id="invoice-issue-date"
                    type="date"
                    value={issueDate}
                    error={Boolean(errors.issueDate)}
                    onChange={(event) => {
                      setIssueDate(event.target.value);
                      setErrors((current) => ({ ...current, issueDate: undefined }));
                    }}
                  />
                </Field>

                <Field
                  label="Due date"
                  htmlFor="invoice-due-date"
                  required
                  hint="Defaults to two weeks from today."
                  error={errors.dueDate}
                >
                  <Input
                    id="invoice-due-date"
                    type="date"
                    value={dueDate}
                    min={issueDate || undefined}
                    error={Boolean(errors.dueDate)}
                    onChange={(event) => {
                      setDueDate(event.target.value);
                      setErrors((current) => ({ ...current, dueDate: undefined }));
                    }}
                  />
                </Field>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-ink-900">Line items</h3>
                    <p className="text-xs text-ink-500">Describe what you are billing this customer for.</p>
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    leftIcon={<Plus className="h-3.5 w-3.5" />}
                    onClick={addLine}
                  >
                    Add line
                  </Button>
                </div>

                {lines.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-ink-200 px-4 py-8 text-center text-xs text-ink-500">
                    No line items yet. Use “Add line” to start the invoice.
                  </p>
                ) : (
                  <ul className="space-y-3">
                    {lines.map((line, index) => {
                      const lineError = lineErrors[line.key];
                      return (
                        <li key={line.key} className="rounded-xl border border-ink-200/70 p-3">
                          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_88px_128px_auto]">
                            <Field
                              label="Description"
                              htmlFor={`invoice-line-description-${line.key}`}
                              error={lineError?.description}
                            >
                              <Input
                                id={`invoice-line-description-${line.key}`}
                                value={line.description}
                                placeholder="e.g. Website redesign — deposit"
                                error={Boolean(lineError?.description)}
                                onChange={(event) => updateLine(line.key, { description: event.target.value })}
                              />
                            </Field>

                            <Field label="Qty" htmlFor={`invoice-line-quantity-${line.key}`} error={lineError?.quantity}>
                              <Input
                                id={`invoice-line-quantity-${line.key}`}
                                type="number"
                                min={1}
                                step="1"
                                value={line.quantity}
                                error={Boolean(lineError?.quantity)}
                                onChange={(event) => updateLine(line.key, { quantity: event.target.value })}
                              />
                            </Field>

                            <Field label="Unit price" htmlFor={`invoice-line-price-${line.key}`} error={lineError?.unitPrice}>
                              <Input
                                id={`invoice-line-price-${line.key}`}
                                type="number"
                                min={0}
                                step="0.01"
                                value={line.unitPrice}
                                placeholder="0.00"
                                error={Boolean(lineError?.unitPrice)}
                                onChange={(event) => updateLine(line.key, { unitPrice: event.target.value })}
                              />
                            </Field>

                            <div className="flex items-center justify-between gap-2 sm:justify-end sm:pt-6">
                              <span className="text-sm font-semibold text-ink-900 sm:min-w-24 sm:text-right">
                                {formatCurrency(lineAmount(line))}
                              </span>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label={`Remove line ${index + 1}`}
                                className="text-ink-400 hover:bg-rose-50 hover:text-rose-600"
                                onClick={() => removeLine(line.key)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}

                {errors.lines ? (
                  <p className="flex items-center gap-1.5 text-xs font-medium text-rose-600">
                    <AlertCircle className="h-3.5 w-3.5" />
                    {errors.lines}
                  </p>
                ) : null}
              </CardContent>
            </Card>
          </div>

          <Card className="h-fit lg:sticky lg:top-6">
            <CardContent className="space-y-4">
              <div>
                <h3 className="text-base font-semibold text-ink-900">Totals</h3>
                <p className="text-xs text-ink-500">Discount and tax update as you type.</p>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-ink-500">Subtotal</span>
                <span className="font-semibold text-ink-900">{formatCurrency(totals.subtotal)}</span>
              </div>

              <Field
                label="Discount"
                htmlFor="invoice-discount"
                hint={`Cannot exceed the subtotal (${formatCurrency(totals.subtotal)})`}
              >
                <Input
                  id="invoice-discount"
                  type="number"
                  min={0}
                  max={totals.subtotal}
                  step="0.01"
                  value={discount}
                  onChange={(event) => setDiscount(event.target.value)}
                />
              </Field>

              <Field label="Tax rate (%)" htmlFor="invoice-tax-rate" hint="Applied to the subtotal after the discount.">
                <Input
                  id="invoice-tax-rate"
                  type="number"
                  min={0}
                  max={100}
                  step="0.01"
                  value={taxRate}
                  onChange={(event) => setTaxRate(event.target.value)}
                />
              </Field>

              <div className="flex items-center justify-between text-sm">
                <span className="text-ink-500">Discount</span>
                <span className="font-medium text-ink-800">−{formatCurrency(totals.discount)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-ink-500">Tax</span>
                <span className="font-medium text-ink-800">{formatCurrency(totals.tax)}</span>
              </div>
              <div className="flex items-center justify-between border-t border-ink-100 pt-3 text-sm">
                <span className="font-semibold text-ink-900">Total</span>
                <span className="text-base font-bold text-brand-600">{formatCurrency(totals.total)}</span>
              </div>

              <Field label="Notes" htmlFor="invoice-notes" hint="Optional. Printed on the invoice.">
                <Textarea
                  id="invoice-notes"
                  value={notes}
                  rows={3}
                  placeholder="Payment details, thanks or anything the customer should know…"
                  onChange={(event) => setNotes(event.target.value)}
                />
              </Field>

              {formError ? (
                <p className="flex items-start gap-1.5 rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  {formError}
                </p>
              ) : null}

              <div className="space-y-2">
                <Button
                  type="submit"
                  fullWidth
                  loading={saving === "DRAFT"}
                  disabled={saving !== null}
                  leftIcon={<Save className="h-4 w-4" />}
                >
                  Save draft
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  fullWidth
                  loading={saving === "SENT"}
                  disabled={saving !== null}
                  leftIcon={<Send className="h-4 w-4" />}
                  onClick={() => void handleSubmit("SENT")}
                >
                  Save and mark as sent
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  );
}
