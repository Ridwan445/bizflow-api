import { useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { AlertTriangle, Bell, Globe, KeyRound, Save, Trash2, UserRound } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/Card";
import { Tabs } from "@/components/ui/Tabs";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select } from "@/components/ui/Input";
import { Switch } from "@/components/ui/Switch";
import { Avatar } from "@/components/ui/Avatar";
import { ErrorState } from "@/components/ui/EmptyState";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import { USE_MOCK_API } from "@/services/api";

type Section = "account" | "profile" | "password" | "notifications";

const TAB_ITEMS: { key: Section; label: string }[] = [
  { key: "account", label: "Account" },
  { key: "profile", label: "Profile" },
  { key: "password", label: "Password" },
  { key: "notifications", label: "Notifications" },
];

const LANGUAGES = ["English", "French", "Yoruba"];
const TIMEZONES = ["Africa/Lagos", "Europe/London", "America/New_York"];

const NOTIFICATION_ROWS: { key: string; label: string; description: string }[] = [
  { key: "lowStock", label: "Low-stock alerts", description: "Email me when a product falls below its reorder level." },
  { key: "paymentReminders", label: "Payment reminders", description: "Nudges when a customer has an outstanding balance." },
  { key: "weeklySummary", label: "Weekly summary", description: "A Monday morning digest of sales and expenses." },
  { key: "productUpdates", label: "Product updates", description: "Occasional news about new BizFlow features." },
];

function options(values: string[]): ReactNode {
  return values.map((value) => (
    <option key={value} value={value}>
      {value}
    </option>
  ));
}

function cardTitle(icon: ReactNode, title: string, description: string): ReactNode {
  return (
    <CardHeader>
      <div>
        <CardTitle className="flex items-center gap-2">
          {icon} {title}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </div>
    </CardHeader>
  );
}

function toSection(value: string | null | undefined): Section {
  return value && TAB_ITEMS.some((tab) => tab.key === value) ? (value as Section) : "account";
}

function AccountSection() {
  const { user } = useAuth();
  const { push } = useToast();
  const [language, setLanguage] = useState(LANGUAGES[0]);
  const [timezone, setTimezone] = useState(TIMEZONES[0]);

  if (!user) return <ErrorState message="Sign in again to manage your account." />;

  const onSave = (event: FormEvent) => {
    event.preventDefault();
    push({
      title: "Account preferences saved",
      description: "Your language and timezone are saved on this device until the API is connected.",
      variant: "success",
    });
  };

  return (
    <div className="space-y-4">
      <form onSubmit={onSave}>
        <Card>
          {cardTitle(<Globe className="h-4 w-4 text-brand-600" />, "Account preferences", "Your language and timezone.")}
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Field label="Email address" htmlFor="settings-email" hint="This is the address you sign in with.">
              <Input id="settings-email" value={user.email} readOnly className="cursor-default bg-ink-50 text-ink-500" />
            </Field>
            <Field label="Language" htmlFor="settings-language">
              <Select id="settings-language" value={language} onChange={(event) => setLanguage(event.target.value)}>
                {options(LANGUAGES)}
              </Select>
            </Field>
            <Field label="Timezone" htmlFor="settings-timezone">
              <Select id="settings-timezone" value={timezone} onChange={(event) => setTimezone(event.target.value)}>
                {options(TIMEZONES)}
              </Select>
            </Field>
          </CardContent>
          <CardFooter className="justify-end">
            <Button type="submit" leftIcon={<Save className="h-4 w-4" />}>
              Save
            </Button>
          </CardFooter>
        </Card>
      </form>

      {USE_MOCK_API ? (
        <Card className="border-amber-200 bg-amber-50/40">
          <CardContent className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <AlertTriangle className="h-4 w-4" />
            </span>
            <p className="text-xs leading-relaxed text-ink-600">
              <span className="font-semibold text-ink-800">Preview data.</span> BizFlow is running on
              this browser&apos;s local workspace until the Express API is connected. Accounts,
              businesses and records stay in this browser, and the API will own them once connected.
            </p>
          </CardContent>
        </Card>
      ) : null}

      <Card className="border-rose-200">
        {cardTitle(
          <span className="text-rose-600">
            <AlertTriangle className="h-4 w-4" /> Danger zone
          </span>,
          "Danger zone",
          "Irreversible actions live here.",
        )}
        <CardContent className="flex flex-wrap items-center justify-between gap-4">
          <p className="max-w-md text-sm leading-relaxed text-ink-600">
            Deleting your account removes every business, sale and record tied to your login, and the
            action <span className="font-semibold text-ink-900">cannot be undone</span>. Ask the business
            owner to transfer anything you still need first.
          </p>
          <Button variant="danger" disabled leftIcon={<Trash2 className="h-4 w-4" />}>
            Delete account
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function ProfileSection() {
  const { user, updateUser } = useAuth();
  const { push } = useToast();
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [nameError, setNameError] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name);
    setPhone(user.phone ?? "");
    setNameError(undefined);
  }, [user]);

  if (!user) return <ErrorState message="Sign in again to update your profile." />;

  const onSave = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) {
      setNameError("Enter your full name.");
      return;
    }
    setNameError(undefined);
    setSaving(true);
    updateUser({ name: name.trim(), phone: phone.trim() });
    push({ title: "Profile updated", description: "Your name and phone number were saved." });
    setSaving(false);
  };

  return (
    <form onSubmit={onSave}>
      <Card>
        {cardTitle(<UserRound className="h-4 w-4 text-brand-600" />, "Personal details", "How teammates see you inside BizFlow.")}
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3 rounded-xl border border-ink-100 bg-ink-50/60 p-3">
            <Avatar name={user.name || user.email} size="lg" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink-900">{user.name || "Unnamed"}</p>
              <p className="truncate text-xs text-ink-500">{user.email}</p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" htmlFor="profile-name" required error={nameError}>
              <Input
                id="profile-name"
                value={name}
                error={Boolean(nameError)}
                onChange={(event) => {
                  setName(event.target.value);
                  setNameError(undefined);
                }}
                placeholder="Your full name"
                required
              />
            </Field>
            <Field label="Phone number" htmlFor="profile-phone">
              <Input id="profile-phone" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="Phone number" inputMode="tel" />
            </Field>
          </div>
        </CardContent>
        <CardFooter className="justify-end">
          <Button type="submit" loading={saving} leftIcon={<Save className="h-4 w-4" />}>
            Save
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}

function PasswordSection() {
  const { push } = useToast();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<{ current?: string; next?: string; confirm?: string }>({});

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: typeof errors = {};
    if (!current) nextErrors.current = "Enter your current password.";
    if (next.length < 8) nextErrors.next = "Use at least 8 characters.";
    if (next !== confirm) nextErrors.confirm = "Both new passwords must match.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setCurrent("");
    setNext("");
    setConfirm("");
    push({
      title: "Password change not sent yet",
      description:
        "Password changes will call POST /auth/change-password once the API is connected. Until then your current password still works.",
      variant: "info",
    });
  };

  return (
    <form onSubmit={onSubmit}>
      <Card>
        {cardTitle(<KeyRound className="h-4 w-4 text-brand-600" />, "Change password", "Keep your account secure with a strong password.")}
        <CardContent className="space-y-4">
          <Field label="Current password" htmlFor="password-current" error={errors.current} required>
            <Input
              id="password-current"
              type="password"
              value={current}
              error={Boolean(errors.current)}
              onChange={(event) => setCurrent(event.target.value)}
              autoComplete="current-password"
              required
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="New password" htmlFor="password-new" error={errors.next} hint="At least 8 characters." required>
              <Input
                id="password-new"
                type="password"
                value={next}
                error={Boolean(errors.next)}
                onChange={(event) => setNext(event.target.value)}
                autoComplete="new-password"
                required
              />
            </Field>
            <Field label="Confirm new password" htmlFor="password-confirm" error={errors.confirm} required>
              <Input
                id="password-confirm"
                type="password"
                value={confirm}
                error={Boolean(errors.confirm)}
                onChange={(event) => setConfirm(event.target.value)}
                autoComplete="new-password"
                required
              />
            </Field>
          </div>
          <p className="rounded-xl border border-brand-100 bg-brand-50 p-3 text-xs leading-relaxed text-brand-700">
            Password changes will call <span className="font-semibold">POST /auth/change-password</span> once the
            API is connected. Until then your current password keeps working.
          </p>
        </CardContent>
        <CardFooter className="justify-end">
          <Button type="submit">Update password</Button>
        </CardFooter>
      </Card>
    </form>
  );
}

function NotificationsSection() {
  const { push } = useToast();
  const [preferences, setPreferences] = useState<Record<string, boolean>>({
    lowStock: true,
    paymentReminders: true,
    weeklySummary: false,
    productUpdates: false,
  });

  const onSave = (event: FormEvent) => {
    event.preventDefault();
    push({
      title: "Notification preferences saved",
      description: "Your choices are kept on this device until the API is connected.",
    });
  };

  return (
    <form onSubmit={onSave}>
      <Card>
        {cardTitle(<Bell className="h-4 w-4 text-brand-600" />, "Notifications", "Choose what BizFlow tells you about.")}
        <CardContent className="divide-y divide-ink-100 py-0">
          {NOTIFICATION_ROWS.map((row) => (
            <Switch
              key={row.key}
              checked={preferences[row.key]}
              onChange={(checked) => setPreferences((current) => ({ ...current, [row.key]: checked }))}
              label={row.label}
              description={row.description}
            />
          ))}
        </CardContent>
        <CardFooter className="justify-end">
          <Button type="submit" leftIcon={<Save className="h-4 w-4" />}>
            Save
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}

export default function SettingsPage() {
  const { section: routeSection } = useParams<{ section?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const section = toSection(routeSection ?? searchParams.get("tab") ?? searchParams.get("section"));

  const onTabChange = (key: string) => {
    if (routeSection) {
      navigate(`/settings/${key}`, { replace: true });
      return;
    }
    setSearchParams(key === "account" ? {} : { tab: key }, { replace: true });
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Settings" description="Manage your account, profile and how BizFlow talks to you." />
      <Tabs items={TAB_ITEMS} value={section} onChange={onTabChange} />
      {section === "account" ? <AccountSection /> : null}
      {section === "profile" ? <ProfileSection /> : null}
      {section === "password" ? <PasswordSection /> : null}
      {section === "notifications" ? <NotificationsSection /> : null}
    </div>
  );
}
