import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent, CardFooter } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Input";
import { ErrorState } from "@/components/ui/EmptyState";
import { useFetch } from "@/hooks/useFetch";
import { useBusiness } from "@/contexts/BusinessContext";
import { useToast } from "@/contexts/ToastContext";
import { customerService, type NewCustomer } from "@/services/customerService";
import { cn } from "@/utils/format";

interface FormState {
  name: string;
  email: string;
  phone: string;
  address: string;
  notes: string;
}

type FormErrors = Partial<Record<keyof FormState, string>>;

const EMPTY_FORM: FormState = { name: "", email: "", phone: "", address: "", notes: "" };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(form: FormState): FormErrors {
  const errors: FormErrors = {};
  if (form.name.trim().length < 2) {
    errors.name = "Name must be at least 2 characters.";
  }
  if (!EMAIL_PATTERN.test(form.email.trim())) {
    errors.email = "Enter a valid email address.";
  }
  if (!form.phone.trim()) {
    errors.phone = "Phone is required.";
  }
  return errors;
}

export default function CustomerFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { currentBusiness } = useBusiness();
  const { push } = useToast();

  const { data, loading, error, reload } = useFetch(
    () => (id ? customerService.get(id) : Promise.resolve(null)),
    [currentBusiness?.id, id],
  );

  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (isEdit && data?.customer && !hydrated) {
      const { name, email, phone, address, notes } = data.customer;
      setForm({ name, email, phone, address: address ?? "", notes: notes ?? "" });
      setHydrated(true);
    }
  }, [isEdit, data, hydrated]);

  const pageTitle = useMemo(() => (isEdit ? "Edit customer" : "Add customer"), [isEdit]);

  const setField = (field: keyof FormState) => (value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    setSubmitting(true);
    try {
      const payload: NewCustomer = {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        notes: form.notes.trim() || undefined,
      };

      if (isEdit && id) {
        await customerService.update(id, payload);
        push({ title: "Customer updated", description: `${payload.name} was saved.`, variant: "success" });
        navigate(`/customers/${id}`);
      } else {
        const created = await customerService.create(payload);
        push({ title: "Customer added", description: `${payload.name} is ready to buy.`, variant: "success" });
        navigate(`/customers/${created.id}`);
      }
    } catch {
      push({ title: "Could not save customer", description: "Please try again.", variant: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  if (isEdit && loading) {
    return (
      <div className="space-y-5">
        <PageHeader eyebrow="Customers" title={pageTitle} />
        <Card>
          <CardContent className="space-y-5">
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
      <div className="space-y-5">
        <PageHeader eyebrow="Customers" title={pageTitle} />
        <Card>
          <CardContent>
            <ErrorState
              message="We could not load this customer. They may have been deleted."
              onRetry={reload}
            />
          </CardContent>
          <CardFooter>
            <Link to="/customers" className="text-xs font-semibold text-brand-700 hover:underline">
              Back to customers
            </Link>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link
        to={isEdit && id ? `/customers/${id}` : "/customers"}
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-500 transition hover:text-brand-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </Link>

      <PageHeader
        eyebrow="Customers"
        title={pageTitle}
        description={
          isEdit
            ? "Update this customer's contact details and notes."
            : "Capture contact details so you can track their purchases and balance."
        }
      />

      <Card>
        <form onSubmit={handleSubmit} noValidate>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Field label="Full name" htmlFor="name" error={errors.name} required>
                <Input
                  id="name"
                  value={form.name}
                  onChange={(event) => setField("name")(event.target.value)}
                  placeholder="Customer's full name"
                  error={Boolean(errors.name)}
                />
              </Field>
              <Field label="Email" htmlFor="email" error={errors.email} required>
                <Input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={(event) => setField("email")(event.target.value)}
                  placeholder="name@example.com"
                  error={Boolean(errors.email)}
                />
              </Field>
              <Field label="Phone" htmlFor="phone" error={errors.phone} required>
                <Input
                  id="phone"
                  value={form.phone}
                  onChange={(event) => setField("phone")(event.target.value)}
                  placeholder="Phone number"
                  error={Boolean(errors.phone)}
                />
              </Field>
              <Field label="Address" htmlFor="address" hint="Optional">
                <Input
                  id="address"
                  value={form.address}
                  onChange={(event) => setField("address")(event.target.value)}
                  placeholder="Street address"
                />
              </Field>
            </div>
            <Field label="Notes" htmlFor="notes" hint="Anything worth remembering about this customer">
              <Textarea
                id="notes"
                value={form.notes}
                onChange={(event) => setField("notes")(event.target.value)}
                placeholder="Prefers morning deliveries…"
                className={cn("min-h-24")}
              />
            </Field>
          </CardContent>
          <CardFooter className="justify-end">
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate(-1)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" loading={submitting} leftIcon={<Save className="h-4 w-4" />}>
              {isEdit ? "Save changes" : "Add customer"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
