import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { AlertTriangle, LifeBuoy, Save, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Input";
import { Switch } from "@/components/ui/Switch";
import { ErrorState } from "@/components/ui/EmptyState";
import { useFetch } from "@/hooks/useFetch";
import { useToast } from "@/contexts/ToastContext";
import { platformService } from "@/services/platformService";
import type { PlatformSettings } from "@/types";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function FormSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-48 animate-pulse rounded-lg border border-line bg-white" />
      <div className="h-64 animate-pulse rounded-lg border border-line bg-white" />
    </div>
  );
}

export default function AdminSettingsPage() {
  const { data, loading, error, reload } = useFetch(() => platformService.settings());
  const { push } = useToast();
  const [form, setForm] = useState<PlatformSettings | null>(null);
  const [touched, setTouched] = useState<{ email: boolean; trial: boolean }>({
    email: false,
    trial: false,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data) setForm({ ...data });
  }, [data]);

  const emailError = useMemo(() => {
    if (!form) return undefined;
    const value = form.supportEmail.trim();
    if (!value) return "Enter the email address people should write to.";
    if (!EMAIL_PATTERN.test(value)) return "Enter a valid email address, e.g. support@bizflow.app.";
    return undefined;
  }, [form]);

  const trialError = useMemo(() => {
    if (!form) return undefined;
    const days = form.trialLengthDays;
    if (!Number.isFinite(days) || !Number.isInteger(days)) return "Enter a whole number of days.";
    if (days < 1 || days > 90) return "Trial length must be between 1 and 90 days.";
    return undefined;
  }, [form]);

  const invalid = Boolean(emailError || trialError);

  const patch = (values: Partial<PlatformSettings>) => {
    setForm((current) => (current ? { ...current, ...values } : current));
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!form) return;
    setTouched({ email: true, trial: true });
    if (emailError || trialError) {
      push({
        title: "Check the highlighted fields",
        description: emailError ?? trialError,
        variant: "error",
      });
      return;
    }

    setSaving(true);
    try {
      const saved = await platformService.updateSettings({
        supportEmail: form.supportEmail.trim(),
        allowNewRegistrations: form.allowNewRegistrations,
        requireEmailVerification: form.requireEmailVerification,
        trialLengthDays: form.trialLengthDays,
        maintenanceMode: form.maintenanceMode,
      });
      setForm({ ...saved });
      setTouched({ email: false, trial: false });
      push({
        title: "Platform settings saved",
        description: "These values now apply to every business on the platform.",
        variant: "success",
      });
      reload();
    } catch (cause) {
      push({
        title: "Could not save settings",
        description: cause instanceof Error ? cause.message : "Please try again.",
        variant: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Super admin"
        title="Platform settings"
        description="Rules that apply to every business and every new signup on BizFlow."
      />

      {loading ? (
        <FormSkeleton />
      ) : error || !form ? (
        <Card>
          <ErrorState message={error ?? "Platform settings could not be loaded."} onRetry={reload} />
        </Card>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <Card>
            <CardHeader>
              <div>
                <CardTitle className="flex items-center gap-2">
                  <LifeBuoy className="h-4 w-4 text-brand-600" />
                  Support contact
                </CardTitle>
                <CardDescription>Where platform emails and help links point.</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <Field
                label="Support email"
                htmlFor="platform-support-email"
                required
                error={touched.email ? emailError : undefined}
                hint="Shown on the help page and used as the reply-to address for platform emails."
                className="sm:max-w-md"
              >
                <Input
                  id="platform-support-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={form.supportEmail}
                  error={Boolean(touched.email && emailError)}
                  onBlur={() => setTouched((current) => ({ ...current, email: true }))}
                  onChange={(event) => patch({ supportEmail: event.target.value })}
                  placeholder="support@bizflow.app"
                />
              </Field>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-brand-600" />
                  Signups &amp; trials
                </CardTitle>
                <CardDescription>Who can create a business and how long a trial lasts.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="divide-y divide-ink-100">
              <Switch
                checked={form.allowNewRegistrations}
                onChange={(checked) => patch({ allowNewRegistrations: checked })}
                label="Allow new registrations"
                description="When off, nobody can create a new BizFlow account or business. Existing accounts keep working."
              />
              <Switch
                checked={form.requireEmailVerification}
                onChange={(checked) => patch({ requireEmailVerification: checked })}
                label="Require email verification"
                description="New accounts must confirm their email address before they can sign in for the first time."
              />
              <div className="py-4">
                <Field
                  label="Trial length (days)"
                  htmlFor="platform-trial-days"
                  required
                  error={touched.trial ? trialError : undefined}
                  hint="How many days a new business can use BizFlow before it needs a paid plan. Between 1 and 90."
                  className="sm:max-w-[16rem]"
                >
                  <Input
                    id="platform-trial-days"
                    type="number"
                    min={1}
                    max={90}
                    step={1}
                    value={Number.isFinite(form.trialLengthDays) ? String(form.trialLengthDays) : ""}
                    error={Boolean(touched.trial && trialError)}
                    onBlur={() => setTouched((current) => ({ ...current, trial: true }))}
                    onChange={(event) =>
                      patch({ trialLengthDays: event.target.value === "" ? NaN : Number(event.target.value) })
                    }
                  />
                </Field>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-500" />
                  Maintenance
                </CardTitle>
                <CardDescription>Pause the platform without deleting anything.</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <Switch
                checked={form.maintenanceMode}
                onChange={(checked) => patch({ maintenanceMode: checked })}
                label="Maintenance mode"
                description="When on, business users see a maintenance notice instead of their workspace. Platform administrators keep full access."
              />
              {form.maintenanceMode ? (
                <div className="mt-2 rounded-xl bg-amber-50 px-3 py-2.5">
                  <p className="text-[11px] leading-relaxed text-amber-700">
                    Maintenance mode is on. Every business user will be blocked from their workspace
                    as soon as this is saved — no records are changed.
                  </p>
                </div>
              ) : null}
            </CardContent>
            <CardFooter className="justify-between">
              <p className="max-w-md text-[11px] leading-relaxed text-ink-400">
                These settings are enforced by the platform API once connected. Until then they are
                saved on this device.
              </p>
              <Button
                type="submit"
                loading={saving}
                disabled={invalid}
                leftIcon={<Save className="h-4 w-4" />}
              >
                Save settings
              </Button>
            </CardFooter>
          </Card>
        </form>
      )}
    </div>
  );
}
