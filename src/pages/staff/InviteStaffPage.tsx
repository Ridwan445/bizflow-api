import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Copy, MailPlus, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select } from "@/components/ui/Input";
import { StaffStatusBadge } from "@/components/ui/Badge";
import { PermissionEditor } from "@/components/staff/PermissionEditor";
import { useBusiness } from "@/contexts/BusinessContext";
import { useToast } from "@/contexts/ToastContext";
import { useFetch } from "@/hooks/useFetch";
import { staffService } from "@/services/staffService";
import { ROLE_LABELS } from "@/types";
import type { Permission, Role } from "@/types";
import { permissionsForRole } from "@/utils/permissions";

type InviteRole = Exclude<Role, "OWNER">;

interface InviteForm {
  name: string;
  email: string;
  phone: string;
  role: InviteRole;
}

interface SentInvitation {
  name: string;
  role: Role;
  link: string;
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

function inviteLink(token: string) {
  return `${window.location.origin}/join/${token}`;
}

export default function InviteStaffPage() {
  const { currentBusiness } = useBusiness();
  const { push } = useToast();

  const [form, setForm] = useState<InviteForm>(EMPTY_FORM);
  const [permissions, setPermissions] = useState<Permission[]>(permissionsForRole("STAFF"));
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState<SentInvitation | null>(null);

  const { data: pending, reload } = useFetch(
    () => staffService.list({ status: "INVITED", pageSize: 50 }),
    [currentBusiness?.id],
  );
  const pendingInvites = pending?.items ?? [];

  const update = <K extends keyof InviteForm>(key: K, value: InviteForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    if (key === "name" || key === "email") setErrors((current) => ({ ...current, [key]: undefined }));
  };

  /* A new role starts from its own defaults; the owner can then adjust. */
  const changeRole = (role: InviteRole) => {
    setForm((current) => ({ ...current, role }));
    setPermissions(permissionsForRole(role));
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
      const defaults = permissionsForRole(form.role);
      const customised =
        defaults.length !== permissions.length ||
        defaults.some((permission) => !permissions.includes(permission));
      const member = await staffService.invite({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        role: form.role,
        permissions: customised ? permissions : undefined,
      });
      push({
        title: "Invitation created",
        description: `${member.name} was invited as ${ROLE_LABELS[member.role]}.`,
        variant: "success",
      });
      setSent({
        name: member.name,
        role: member.role,
        link: member.inviteToken ? inviteLink(member.inviteToken) : "",
      });
      setForm(EMPTY_FORM);
      setPermissions(permissionsForRole("STAFF"));
      reload();
    } catch (error) {
      push({
        title: "Could not send invitation",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "error",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const copy = async (link: string) => {
    try {
      await navigator.clipboard.writeText(link);
      push({ title: "Invitation link copied", variant: "success" });
    } catch {
      push({
        title: "Copy the link manually",
        description: "Select the link and copy it.",
        variant: "error",
      });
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

      {sent ? (
        <Card className="border-brand-100 bg-brand-50/40">
          <CardContent className="space-y-3">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white">
                <MailPlus className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink-900">
                  Invitation ready for {sent.name}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-ink-600">
                  {sent.link
                    ? "Email delivery arrives with the connected API. For now, share this link so they can create their account and join as "
                    : "The invitation was created. They will appear as invited until they accept it as "}
                  {ROLE_LABELS[sent.role]}.
                </p>
              </div>
            </div>
            {sent.link ? (
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input readOnly value={sent.link} aria-label="Invitation link" className="flex-1" />
                <Button
                  variant="secondary"
                  leftIcon={<Copy className="h-4 w-4" />}
                  onClick={() => void copy(sent.link)}
                >
                  Copy link
                </Button>
              </div>
            ) : null}
          </CardContent>
        </Card>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>Invitation details</CardTitle>
              <CardDescription>
                We&apos;ll email an invite so they can join this business. They never choose their own
                role.
              </CardDescription>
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
                    placeholder="Team member's full name"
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
                    placeholder="Phone number"
                    autoComplete="tel"
                  />
                </Field>
                <Field label="Business role" htmlFor="invite-role" hint={ROLE_HINTS[form.role]}>
                  <Select
                    id="invite-role"
                    value={form.role}
                    onChange={(event) => changeRole(event.target.value as InviteRole)}
                  >
                    <option value="ADMIN">Admin — manages team, products and sales</option>
                    <option value="ACCOUNTANT">Accountant — records expenses and views reports</option>
                    <option value="STAFF">Staff — records sales and views products</option>
                  </Select>
                </Field>
              </div>

              <div className="border-t border-ink-100 pt-4">
                <p className="text-[13px] font-semibold text-ink-900">Permission settings</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-ink-500">
                  Starts from the {ROLE_LABELS[form.role]} defaults. Untick anything they should not
                  reach — access applies to this business only.
                </p>
                <div className="mt-3">
                  <PermissionEditor
                    role={form.role}
                    value={permissions}
                    onChange={setPermissions}
                    disabled={submitting}
                  />
                </div>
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
              A person can hold a different role in each business they belong to.
            </p>
          </CardContent>
        </Card>
      </div>

      {pendingInvites.length ? (
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Pending invitations</CardTitle>
              <CardDescription>
                Waiting for these people to accept and create their account.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-2.5 pt-0">
            {pendingInvites.map((member) => (
              <div
                key={member.id}
                className="flex flex-col gap-2 rounded-xl border border-ink-200/70 p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold text-ink-900">{member.name}</p>
                  <p className="truncate text-[11px] text-ink-500">{member.email}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-medium text-ink-500">{ROLE_LABELS[member.role]}</span>
                  <StaffStatusBadge status={member.status} />
                  {member.inviteToken ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={<Copy className="h-3.5 w-3.5" />}
                      onClick={() => void copy(inviteLink(member.inviteToken as string))}
                    >
                      Copy link
                    </Button>
                  ) : null}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
