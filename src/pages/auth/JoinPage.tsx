import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Lock, Mail, ShieldCheck, User } from "lucide-react";
import { AuthCard, AuthLink } from "./AuthCard";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { useAuth } from "@/contexts/AuthContext";
import { useFetch } from "@/hooks/useFetch";
import { authService } from "@/services/authService";
import { ROLE_LABELS } from "@/types";
import { effectivePermissions, permissionLabel } from "@/utils/permissions";

/**
 * The invitation link an owner or administrator sends. The invitee never picks
 * a role: the business, role and permissions come from the invitation itself.
 */
export default function JoinPage() {
  const { token = "" } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const { acceptInvitation } = useAuth();

  const { data: invitation, loading, error } = useFetch(
    () => authService.getInvitation(token),
    [token],
  );

  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ password?: string; confirmPassword?: string }>({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next: { password?: string; confirmPassword?: string } = {};
    if (password.length < 8) next.password = "Use at least 8 characters.";
    if (confirmPassword !== password) next.confirmPassword = "Passwords do not match.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);
    if (!invitation || !validate()) return;
    setSubmitting(true);
    try {
      await acceptInvitation(token, { name: name.trim() || invitation.name, password });
      navigate("/dashboard", { replace: true });
    } catch (submitError) {
      setFormError(submitError instanceof Error ? submitError.message : "Unable to join right now.");
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <AuthCard title="Joining your team">
        <div className="space-y-3">
          <div className="h-4 w-2/3 animate-pulse rounded bg-ink-100" />
          <div className="h-10 animate-pulse rounded-xl bg-ink-100" />
          <div className="h-10 animate-pulse rounded-xl bg-ink-100" />
        </div>
      </AuthCard>
    );
  }

  if (error || !invitation) {
    return (
      <AuthCard
        title="This invitation is not valid"
        subtitle="It may have expired, or the business may have cancelled it."
        footer={
          <p>
            Already have an account? <AuthLink to="/login">Sign in</AuthLink>
          </p>
        }
      >
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-[13px] font-medium text-amber-800">
          {error ?? "Ask the business owner to send you a new invitation."}
        </p>
      </AuthCard>
    );
  }

  const granted = effectivePermissions(invitation.role, invitation.permissions);

  return (
    <AuthCard
      title={`Join ${invitation.businessName}`}
      subtitle={`${invitation.email} was invited as ${ROLE_LABELS[invitation.role]}.`}
      footer={
        <p>
          Already have a BizFlow account with this email? Enter its password below to connect it.{" "}
          <AuthLink to="/login">Sign in instead</AuthLink>
        </p>
      }
    >
      <div className="mb-5 rounded-xl border border-ink-200/70 bg-ink-50/60 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-[13px] font-semibold text-ink-800">
            <ShieldCheck className="h-4 w-4 text-brand-600" />
            {invitation.businessName}
          </span>
          <Badge tone="brand">{ROLE_LABELS[invitation.role]}</Badge>
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-ink-500">
          You will be able to: {granted.map(permissionLabel).join(", ")}.
        </p>
        <p className="mt-2 text-[11px] leading-relaxed text-ink-400">
          Only the business owner can change your role or permissions.
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {formError ? (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[13px] font-medium text-rose-700"
          >
            {formError}
          </div>
        ) : null}

        <Field label="Full name" htmlFor="join-name" required>
          <Input
            id="join-name"
            autoComplete="name"
            placeholder={invitation.name}
            icon={<User className="h-4 w-4" />}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </Field>

        <Field label="Email address" htmlFor="join-email" hint="From your invitation.">
          <Input
            id="join-email"
            type="email"
            value={invitation.email}
            readOnly
            icon={<Mail className="h-4 w-4" />}
            className="bg-ink-50/70 text-ink-500"
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Password" htmlFor="join-password" error={errors.password} hint="At least 8 characters." required>
            <Input
              id="join-password"
              type="password"
              autoComplete="new-password"
              placeholder="Create a password"
              icon={<Lock className="h-4 w-4" />}
              value={password}
              error={Boolean(errors.password)}
              onChange={(event) => setPassword(event.target.value)}
            />
          </Field>
          <Field label="Confirm password" htmlFor="join-confirm" error={errors.confirmPassword} required>
            <Input
              id="join-confirm"
              type="password"
              autoComplete="new-password"
              placeholder="Repeat your password"
              icon={<Lock className="h-4 w-4" />}
              value={confirmPassword}
              error={Boolean(errors.confirmPassword)}
              onChange={(event) => setConfirmPassword(event.target.value)}
            />
          </Field>
        </div>

        <Button type="submit" fullWidth loading={submitting}>
          {submitting ? "Joining…" : `Join ${invitation.businessName}`}
        </Button>
      </form>
    </AuthCard>
  );
}
