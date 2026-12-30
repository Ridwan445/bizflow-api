import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { AuthCard, AuthLink } from "./AuthCard";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Input";
import { authService } from "@/services/authService";

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<{ password?: string; confirmPassword?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!token) {
    return (
      <AuthCard
        title="Link not valid"
        subtitle="This reset link is missing or has expired."
        footer={<AuthLink to="/forgot-password">Request a new link</AuthLink>}
      >
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-800">
          Open the reset link from your email, or request a fresh one to continue.
        </div>
      </AuthCard>
    );
  }

  if (done) {
    return (
      <AuthCard
        title="Password updated"
        subtitle="You can now sign in with your new password."
        footer={<AuthLink to="/login">Go to sign in</AuthLink>}
      >
        <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          <p className="text-xs leading-relaxed text-emerald-700">
            Your password was changed successfully. The API will sign out other sessions once it is
            connected.
          </p>
        </div>
      </AuthCard>
    );
  }

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);
    const next: { password?: string; confirmPassword?: string } = {};
    if (password.length < 8) next.password = "Use at least 8 characters.";
    if (confirmPassword !== password) next.confirmPassword = "Passwords do not match.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      await authService.resetPassword(token, password);
      setDone(true);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Unable to reset the password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Choose a new password"
      subtitle="Make it something you have not used before."
      footer={<AuthLink to="/login">Back to sign in</AuthLink>}
    >
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {formError ? (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
          >
            {formError}
          </div>
        ) : null}

        <Field
          label="New password"
          htmlFor="new-password"
          error={errors.password}
          hint="At least 8 characters."
          required
        >
          <Input
            id="new-password"
            type="password"
            autoComplete="new-password"
            placeholder="New password"
            value={password}
            error={Boolean(errors.password)}
            onChange={(event) => setPassword(event.target.value)}
          />
        </Field>

        <Field
          label="Confirm new password"
          htmlFor="confirm-password"
          error={errors.confirmPassword}
          required
        >
          <Input
            id="confirm-password"
            type="password"
            autoComplete="new-password"
            placeholder="Repeat the new password"
            value={confirmPassword}
            error={Boolean(errors.confirmPassword)}
            onChange={(event) => setConfirmPassword(event.target.value)}
          />
        </Field>

        <Button type="submit" fullWidth loading={loading}>
          {loading ? "Updating…" : "Update password"}
        </Button>
      </form>
    </AuthCard>
  );
}
