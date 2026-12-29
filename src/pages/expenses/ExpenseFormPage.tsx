import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Input";
import { ErrorState } from "@/components/ui/EmptyState";
import { useFetch } from "@/hooks/useFetch";
import { useToast } from "@/contexts/ToastContext";
import { useBusiness } from "@/contexts/BusinessContext";
import { EXPENSE_CATEGORIES, expenseService } from "@/services/expenseService";
import type { PaymentMethod } from "@/types";

const PAYMENT_METHODS: PaymentMethod[] = ["Cash", "Transfer", "Card", "POS"];

interface ExpenseFormState {
  title: string;
  category: string;
  amount: string;
  date: string;
  paymentMethod: PaymentMethod;
  vendor: string;
  description: string;
}

type FormErrors = Partial<Record<keyof ExpenseFormState, string>>;

function todayInput(): string {
  const now = new Date();
  const month = `${now.getMonth() + 1}`.padStart(2, "0");
  const day = `${now.getDate()}`.padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function initialState(): ExpenseFormState {
  return {
    title: "",
    category: EXPENSE_CATEGORIES[0],
    amount: "",
    date: todayInput(),
    paymentMethod: "Cash",
    vendor: "",
    description: "",
  };
}

export default function ExpenseFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { currentBusiness } = useBusiness();
  const { push } = useToast();

  const [form, setForm] = useState<ExpenseFormState>(initialState);
  const [errors, setErrors] = useState<FormErrors>({});
  const [hydrated, setHydrated] = useState(false);
  const [saving, setSaving] = useState(false);

  const { data: expense, loading, error, reload } = useFetch(
    () => (id ? expenseService.get(id) : Promise.resolve(null)),
    [id, currentBusiness?.id],
  );

  const { data: existingCategories } = useFetch(() => expenseService.categories(), [
    currentBusiness?.id,
  ]);

  const categoryOptions = useMemo(() => {
    const merged = new Set<string>([...EXPENSE_CATEGORIES, ...(existingCategories ?? [])]);
    return Array.from(merged).sort();
  }, [existingCategories]);

  useEffect(() => {
    if (!expense || hydrated) return;
    setForm({
      title: expense.title,
      category: expense.category,
      amount: String(expense.amount),
      date: expense.date.slice(0, 10),
      paymentMethod: expense.paymentMethod,
      vendor: expense.vendor,
      description: expense.description ?? "",
    });
    setHydrated(true);
  }, [expense, hydrated]);

  const setField = <K extends keyof ExpenseFormState>(key: K, value: ExpenseFormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (!form.title.trim()) next.title = "Title is required.";
    if (!form.category) next.category = "Select a category.";
    const amount = Number(form.amount);
    if (!form.amount.trim() || Number.isNaN(amount)) next.amount = "Enter a valid amount.";
    else if (amount <= 0) next.amount = "Amount must be greater than zero.";
    if (!form.date) next.date = "Date is required.";
    if (!form.vendor.trim()) next.vendor = "Vendor is required.";
    return next;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;

    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        category: form.category,
        amount: Number(form.amount),
        date: form.date,
        paymentMethod: form.paymentMethod,
        vendor: form.vendor.trim(),
        description: form.description.trim() || undefined,
      };
      if (id) {
        await expenseService.update(id, payload);
        push({
          title: "Expense updated",
          description: `${payload.title} was saved.`,
          variant: "success",
        });
        navigate(`/expenses/${id}`);
      } else {
        const created = await expenseService.create(payload);
        push({
          title: "Expense recorded",
          description: `${created.title} was added.`,
          variant: "success",
        });
        navigate(`/expenses/${created.id}`);
      }
    } catch {
      push({
        title: "Could not save expense",
        description: "Please try again.",
        variant: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  if (isEdit && loading && !hydrated) {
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
            <div className="h-4 w-1/3 animate-pulse rounded bg-ink-100" />
            <div className="h-10 animate-pulse rounded-xl bg-ink-100" />
            <div className="h-10 animate-pulse rounded-xl bg-ink-100" />
            <div className="h-10 animate-pulse rounded-xl bg-ink-100" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isEdit && error) {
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
            <ErrorState message={error} onRetry={reload} />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link
        to="/expenses"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-500 transition hover:text-brand-600"
      >
        <ArrowLeft className="h-4 w-4" /> Back to expenses
      </Link>

      <PageHeader
        eyebrow={isEdit ? "Edit expense" : "New expense"}
        title={isEdit ? "Edit expense" : "Record an expense"}
        description={
          isEdit
            ? "Update the details of this recorded expense."
            : "Log what your business spent, with the vendor and payment method."
        }
      />

      <form onSubmit={handleSubmit} noValidate>
        <Card>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Field label="Title" htmlFor="expense-title" required error={errors.title}>
              <Input
                id="expense-title"
                value={form.title}
                onChange={(event) => setField("title", event.target.value)}
                placeholder="e.g. Warehouse rent"
                error={Boolean(errors.title)}
              />
            </Field>

            <Field label="Category" htmlFor="expense-category" error={errors.category}>
              <Select
                id="expense-category"
                value={form.category}
                onChange={(event) => setField("category", event.target.value)}
                error={Boolean(errors.category)}
              >
                {categoryOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </Select>
            </Field>

            <Field label="Amount" htmlFor="expense-amount" required error={errors.amount}>
              <Input
                id="expense-amount"
                type="number"
                min="0"
                step="0.01"
                value={form.amount}
                onChange={(event) => setField("amount", event.target.value)}
                placeholder="0.00"
                error={Boolean(errors.amount)}
              />
            </Field>

            <Field label="Date" htmlFor="expense-date" required error={errors.date}>
              <Input
                id="expense-date"
                type="date"
                value={form.date}
                onChange={(event) => setField("date", event.target.value)}
                error={Boolean(errors.date)}
              />
            </Field>

            <Field label="Payment method" htmlFor="expense-payment-method">
              <Select
                id="expense-payment-method"
                value={form.paymentMethod}
                onChange={(event) =>
                  setField("paymentMethod", event.target.value as PaymentMethod)
                }
              >
                {PAYMENT_METHODS.map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </Select>
            </Field>

            <Field label="Vendor" htmlFor="expense-vendor" required error={errors.vendor}>
              <Input
                id="expense-vendor"
                value={form.vendor}
                onChange={(event) => setField("vendor", event.target.value)}
                placeholder="e.g. Supplier or vendor name"
                error={Boolean(errors.vendor)}
              />
            </Field>

            <Field
              label="Description"
              htmlFor="expense-description"
              hint="Optional details about this expense."
              className="sm:col-span-2"
            >
              <Textarea
                id="expense-description"
                value={form.description}
                onChange={(event) => setField("description", event.target.value)}
                placeholder="Add any useful context…"
                rows={4}
              />
            </Field>
          </CardContent>

          <div className="flex items-center justify-end gap-2 border-t border-ink-100 px-5 py-3">
            <Link to="/expenses">
              <Button variant="secondary" size="sm">
                Cancel
              </Button>
            </Link>
            <Button
              type="submit"
              size="sm"
              loading={saving}
              leftIcon={<Save className="h-4 w-4" />}
            >
              {isEdit ? "Save changes" : "Record expense"}
            </Button>
          </div>
        </Card>
      </form>
    </div>
  );
}
