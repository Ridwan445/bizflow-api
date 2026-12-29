import { useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { ArrowLeftRight, Building2, Copy, Mail, MapPin, Phone, Plus, Save, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { EmptyState, ErrorState } from "@/components/ui/EmptyState";
import { useBusiness } from "@/contexts/BusinessContext";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import { ROLE_LABELS } from "@/types";
import type { Business } from "@/types";
import { can } from "@/utils/permissions";

interface BusinessForm {
  name: string;
  type: string;
  email: string;
  phone: string;
  website: string;
  address: string;
  city: string;
  state: string;
  country: string;
  taxId: string;
}

const FORM_FIELDS: { key: keyof BusinessForm; label: string; type?: string; hint?: string }[] = [
  { key: "name", label: "Business name" },
  { key: "type", label: "Business type" },
  { key: "email", label: "Email address", type: "email" },
  { key: "phone", label: "Phone number", type: "tel" },
  { key: "website", label: "Website", hint: "Optional." },
  { key: "taxId", label: "Tax ID", hint: "Optional, e.g. TIN or RC number." },
  { key: "address", label: "Street address" },
  { key: "city", label: "City" },
  { key: "state", label: "State" },
  { key: "country", label: "Country" },
];

function toForm(business: Business): BusinessForm {
  return {
    name: business.name,
    type: business.type,
    email: business.email,
    phone: business.phone,
    website: business.website ?? "",
    address: business.address,
    city: business.city,
    state: business.state,
    country: business.country,
    taxId: business.taxId ?? "",
  };
}

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

function cardHeader(icon: ReactNode | undefined, title: string, description: string): ReactNode {
  return (
    <CardHeader>
      <div>
        <CardTitle className="flex items-center gap-2">
          {icon ? (
            <>
              {icon} {title}
            </>
          ) : (
            title
          )}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </div>
    </CardHeader>
  );
}

export default function BusinessPage() {
  const { businesses, currentBusiness, isLoading, switchBusiness, updateBusiness, createBusiness } = useBusiness();
  const { user } = useAuth();
  const { push } = useToast();
  const role = currentBusiness?.role ?? user?.role;
  const canManage = can(role, "settings:manage");
  const [form, setForm] = useState<BusinessForm | null>(currentBusiness ? toForm(currentBusiness) : null);
  const [saving, setSaving] = useState(false);
  const [switchingId, setSwitchingId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newType, setNewType] = useState("");
  const [newNameError, setNewNameError] = useState<string | undefined>();
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    setForm(currentBusiness ? toForm(currentBusiness) : null);
  }, [currentBusiness]);

  const openCreate = () => {
    setNewName("");
    setNewType("");
    setNewNameError(undefined);
    setCreateOpen(true);
  };

  const handleCreate = async (event: FormEvent) => {
    event.preventDefault();
    if (!newName.trim()) {
      setNewNameError("Enter a name for the business.");
      return;
    }
    setNewNameError(undefined);
    setCreating(true);
    try {
      const created = await createBusiness({ name: newName.trim(), type: newType.trim() });
      push({ title: `${created.name} created`, description: "You are now working in this business." });
      setCreateOpen(false);
    } catch (error) {
      push({ title: "Could not create business", description: errorMessage(error, "Please try again."), variant: "error" });
    } finally {
      setCreating(false);
    }
  };

  const handleSwitch = async (id: string) => {
    if (currentBusiness?.id === id) return;
    setSwitchingId(id);
    try {
      const next = await switchBusiness(id);
      push({ title: `Switched to ${next.name}`, description: "You are now working in this business." });
    } catch (error) {
      push({ title: "Could not switch business", description: errorMessage(error, "Please try again."), variant: "error" });
    } finally {
      setSwitchingId(null);
    }
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    if (!currentBusiness || !form) return;
    setSaving(true);
    try {
      await updateBusiness({
        name: form.name.trim(),
        type: form.type.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        website: form.website.trim() || undefined,
        address: form.address.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        country: form.country.trim(),
        taxId: form.taxId.trim() || undefined,
      });
      push({ title: "Business details updated", description: `${form.name.trim()} was saved.` });
    } catch (error) {
      push({ title: "Could not save business details", description: errorMessage(error, "Please try again."), variant: "error" });
    } finally {
      setSaving(false);
    }
  };

  const copy = async (label: string, value: string) => {
    if (!value) {
      push({ title: "Nothing to copy", description: `No ${label.toLowerCase()} saved yet.`, variant: "info" });
      return;
    }
    try {
      if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
        throw new Error("Clipboard is unavailable in this browser.");
      }
      await navigator.clipboard.writeText(value);
      push({ title: `${label} copied`, description: value });
    } catch {
      push({
        title: "Copy failed",
        description: "Your browser blocked clipboard access. Select the text and copy manually.",
        variant: "error",
      });
    }
  };

  const header = (
    <PageHeader
      eyebrow="Workspace"
      title="Business"
      description="Profile, contact details and the businesses you belong to."
    />
  );

  if (isLoading) {
    return (
      <div className="space-y-5">
        {header}
        <Card>
          <EmptyState title="Loading your businesses…" description="Fetching the workspaces linked to your account." />
        </Card>
      </div>
    );
  }

  if (!currentBusiness) {
    return (
      <div className="space-y-5">
        {header}
        <Card>
          <ErrorState message="We could not find a business for your account. Please try again." />
        </Card>
      </div>
    );
  }

  const contactRows: { icon: ReactNode; label: string; value: string }[] = [
    { icon: <Mail className="h-4 w-4 text-ink-400" />, label: "Email", value: currentBusiness.email },
    { icon: <Phone className="h-4 w-4 text-ink-400" />, label: "Phone", value: currentBusiness.phone },
    {
      icon: <MapPin className="h-4 w-4 text-ink-400" />,
      label: "Address",
      value: [currentBusiness.address, currentBusiness.city, currentBusiness.state, currentBusiness.country]
        .filter(Boolean)
        .join(", "),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Workspace"
        title="Business"
        description="Profile, contact details and the businesses you belong to."
        actions={
          <>
            <Badge tone="brand">
              <ShieldCheck className="h-3 w-3" /> {ROLE_LABELS[currentBusiness.role]}
            </Badge>
            {canManage ? (
              <Button leftIcon={<Plus className="h-4 w-4" />} onClick={openCreate}>
                Add another business
              </Button>
            ) : null}
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card>
          {cardHeader(
            <ArrowLeftRight className="h-4 w-4 text-brand-600" />,
            "Your businesses",
            "Jump between the workspaces you belong to.",
          )}
          <CardContent className="space-y-3">
            {businesses.map((business) => {
              const active = business.id === currentBusiness.id;
              return (
                <div
                  key={business.id}
                  className={
                    "rounded-xl border p-3.5 transition " +
                    (active ? "border-brand-200 bg-brand-50/70" : "border-ink-200/70 bg-white hover:bg-ink-50")
                  }
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink-900">{business.name}</p>
                      <p className="mt-0.5 text-xs text-ink-500">{business.type}</p>
                    </div>
                    {active ? <Badge tone="brand">Active</Badge> : null}
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <Badge tone="neutral">
                      <ShieldCheck className="h-3 w-3" /> {ROLE_LABELS[business.role]}
                    </Badge>
                    <Button
                      size="sm"
                      variant={active ? "secondary" : "outline"}
                      disabled={active}
                      loading={switchingId === business.id}
                      onClick={() => void handleSwitch(business.id)}
                    >
                      Switch
                    </Button>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <div className="space-y-4 xl:col-span-2">
          <form onSubmit={handleSave}>
            <Card>
              {cardHeader(
                <Building2 className="h-4 w-4 text-brand-600" />,
                "Business profile",
                `Details for ${currentBusiness.name}, shown on receipts and reports.`,
              )}
              <CardContent>
                {form ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {FORM_FIELDS.map((field) => (
                      <Field key={field.key} label={field.label} htmlFor={`business-${field.key}`} hint={field.hint}>
                        <Input
                          id={`business-${field.key}`}
                          type={field.type}
                          value={form[field.key]}
                          onChange={(event) => setForm((current) => (current ? { ...current, [field.key]: event.target.value } : current))}
                        />
                      </Field>
                    ))}
                  </div>
                ) : null}
              </CardContent>
              <CardFooter className="justify-end">
                <Button type="submit" loading={saving} leftIcon={<Save className="h-4 w-4" />}>
                  Save changes
                </Button>
              </CardFooter>
            </Card>
          </form>

          <Card>
            {cardHeader(undefined, "Contact information", "What customers see and where they reach you.")}
            <CardContent className="divide-y divide-ink-100">
              {contactRows.map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="flex min-w-0 items-center gap-2.5">
                    {row.icon}
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-400">{row.label}</p>
                      <p className="truncate text-sm text-ink-900">{row.value || "—"}</p>
                    </div>
                  </div>
                  <Button size="sm" variant="ghost" leftIcon={<Copy className="h-3.5 w-3.5" />} onClick={() => void copy(row.label, row.value)}>
                    Copy
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      <Modal
        open={createOpen}
        onClose={() => {
          if (!creating) setCreateOpen(false);
        }}
        title="Add another business"
        description="Create a separate workspace with its own products, sales and team."
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setCreateOpen(false)} disabled={creating}>
              Cancel
            </Button>
            <Button size="sm" type="submit" form="create-business-form" loading={creating}>
              Create business
            </Button>
          </div>
        }
      >
        <form id="create-business-form" onSubmit={handleCreate} noValidate className="space-y-4">
          <Field label="Business name" htmlFor="new-business-name" required error={newNameError}>
            <Input
              id="new-business-name"
              value={newName}
              error={Boolean(newNameError)}
              onChange={(event) => {
                setNewName(event.target.value);
                setNewNameError(undefined);
              }}
              placeholder="Business name"
            />
          </Field>
          <Field label="Business type" htmlFor="new-business-type" hint="Optional — for example retail, services or food.">
            <Input
              id="new-business-type"
              value={newType}
              onChange={(event) => setNewType(event.target.value)}
              placeholder="Business type"
            />
          </Field>
        </form>
      </Modal>
    </div>
  );
}
