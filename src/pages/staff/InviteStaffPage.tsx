import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, MailPlus, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select } from "@/components/ui/Input";
import { useBusiness } from "@/contexts/BusinessContext";
import { useToast } from "@/contexts/ToastContext";
import { staffService } from "@/services/staffService";
import { ROLE_LABELS } from "@/types";
import type { Role } from "@/types";

type InviteRole = Exclude<Role, "OWNER">;

interface InviteForm {
  name: string;
  email: string;
  phone: string;
  role: InviteRole;
}

const ROLE_DESCRIPTIONS: Record<Role, string> = {
  OWNER: "Full control of the business, including billing, plan changes and deleting the business.",
  ADMIN: "Manages the team, products, sales and settings — everything except transferring or deleting the business.",
  ACCOUNTANT: "Records expenses, views reports and financials, but cannot manage products or staff.",
  STAFF: "Records day-to-day sales and views products, with no access to reports, expenses or team settings.",
};

const ROLE_HINTS: Record<InviteRole, string> = {
  ADMIN: ROLE_DESCRIPTIONS.ADMIN,
  ACCOUNTANT: ROLE_DESCRIPTIONS.ACCOUNTANT,
  STAFF: ROLE_DESCRIPTIONS.STAFF,
};

const EMPTY_FORM: InviteForm = { name: "", email: "", phone: "", role: "STAFF" };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function InviteStaffPage() {
  const navigate = useNavigate();
  const { currentBusiness } = useBusiness();
  const { push } = useToast();

  const [form, setForm] = useState<InviteForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [submitting, setSubmitting] = useState(false);

  const update = <K extends keyof InviteForm>(key: K, value: InviteForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    if (key === "name" || key === "email") setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const validate = () => {
    const next: { name?: string; email?: string } = {};
    if (!form.name.trim()) next.name = "Enter the team member's full name.";
    if (!form.email.trim()) next.email = "Enter an email address for the invitation.";
    else if (!EMAIL_PATTERN.test(form.email.trim())) next.email = "Enter a valid email address.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await staffService.invite({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        role: form.role,
      });
      push({
        title: "Invitation sent",
        description: `${form.name.trim()} was invited as ${ROLE_LABELS[form.role]}.`,
        variant: "success",
      });
      navigate("/staff");
    } catch {
      push({ title: "Could not send invitation", description: "Please try again.", variant: "error" });
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Team"
        title="Invite staff"
        description={`Add a teammate to ${currentBusiness?.name ?? "your business"} and choose what they can do.`}
        actions={
          <Link to="/staff">
            <Button variant="secondary" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Back to staff
            </Button>
          </Link>
        }
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>Invitation details</CardTitle>
              <CardDescription>We&apos;ll email an invite so they can join this business.</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <form id="invite-staff-form" onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Full name" htmlFor="invite-name" error={errors.name} required>
                  <Input
                    id="invite-name"
                    value={form.name}
                    onChange={(event) => update("name", event.target.value)}
                    placeholder="e.g. Amara Okafor"
                    error={Boolean(errors.name)}
                    autoComplete="name"
                  />
                </Field>
                <Field label="Email" htmlFor="invite-email" error={errors.email} required>
                  <Input
                    id="invite-email"
                    type="email"
                    value={form.email}
                    onChange={(event) => update("email", event.target.value)}
                    placeholder="name@company.com"
                    error={Boolean(errors.email)}
                    autoComplete="email"
                  />
                </Field>
                <Field label="Phone" htmlFor="invite-phone" hint="Optional — used for order updates.">
                  <Input
                    id="invite-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(event) => update("phone", event.target.value)}
                    placeholder="+234 800 000 0000"
                    autoComplete="tel"
                  />
                </Field>
                <Field label="Role" htmlFor="invite-role" hint={ROLE_HINTS[form.role]}>
                  <Select
                    id="invite-role"
                    value={form.role}
                    onChange={(event) => update("role", event.target.value as InviteRole)}
                  >
                    <option value="ADMIN">Admin — manages team, products and sales</option>
                    <option value="ACCOUNTANT">Accountant — records expenses and views reports</option>
                    <option value="STAFF">Staff — records sales and views products</option>
                  </Select>
                </Field>
              </div>
            </form>
          </CardContent>
          <CardFooter className="justify-end">
            <Link to="/staff">
              <Button variant="secondary" disabled={submitting}>
                Cancel
              </Button>
            </Link>
            <Button
              type="submit"
              form="invite-staff-form"
              loading={submitting}
              leftIcon={<MailPlus className="h-4 w-4" />}
            >
              Send invitation
            </Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-brand-600" />
                Roles &amp; permissions
              </CardTitle>
              <CardDescription>What each role can do in this business.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-[13px] font-semibold text-ink-800">Owner</p>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-500">{ROLE_DESCRIPTIONS.OWNER}</p>
            </div>
            <div className="h-px bg-ink-100" />
            <div>
              <p className="text-[13px] font-semibold text-ink-800">Admin</p>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-500">{ROLE_DESCRIPTIONS.ADMIN}</p>
            </div>
            <div className="h-px bg-ink-100" />
            <div>
              <p className="text-[13px] font-semibold text-ink-800">Accountant</p>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-500">{ROLE_DESCRIPTIONS.ACCOUNTANT}</p>
            </div>
            <div className="h-px bg-ink-100" />
            <div>
              <p className="text-[13px] font-semibold text-ink-800">Staff</p>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-500">{ROLE_DESCRIPTIONS.STAFF}</p>
            </div>
            <p className="pt-1 text-[11px] leading-relaxed text-ink-400">
              Permissions are enforced by the Express API on every request — the UI only reflects them.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
