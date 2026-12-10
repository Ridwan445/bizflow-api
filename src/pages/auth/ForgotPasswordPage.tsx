import { useState } from "react";
import type { FormEvent } from "react";
import { ArrowLeft, CheckCircle2, Mail } from "lucide-react";
import { AuthCard, AuthLink } from "./AuthCard";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Input";
import { authService } from "@/services/authService";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    setLoading(true);
    try {
      const result = await authService.forgotPassword(email.trim());
      setMessage(result.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to send the reset link.");
    } finally {
      setLoading(false);
    }
  };

  const backLink = (
    <AuthLink to="/login">
      <span className="inline-flex items-center gap-1.5">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to sign in
      </span>
    </AuthLink>
  );

  if (message) {
    return (
      <AuthCard
        title="Check your inbox"
        subtitle="Password reset instructions are on the way."
        footer={backLink}
      >
        <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          <div>
            <p className="text-sm font-semibold text-emerald-800">Email sent</p>
            <p className="mt-1 text-xs leading-relaxed text-emerald-700">{message}</p>
          </div>
        </div>
        <p className="mt-4 text-[11px] leading-relaxed text-ink-400">
          Prototype note: no email is actually sent. You can open the{" "}
          <AuthLink to="/reset-password?token=demo-token">password reset screen</AuthLink> directly.
        </p>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Reset your password"
      subtitle="Enter your email and we will send you a secure reset link."
      footer={backLink}
    >
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {error ? (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
          >
            {error}
          </div>
        ) : null}

        <Field label="Email address" htmlFor="email" required>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@business.com"
            icon={<Mail className="h-4 w-4" />}
            value={email}
            error={Boolean(error)}
            onChange={(event) => setEmail(event.target.value)}
          />
        </Field>

        <Button type="submit" fullWidth loading={loading}>
          {loading ? "Sending…" : "Send reset link"}
        </Button>

        <p className="text-[11px] leading-relaxed text-ink-400">
          The real endpoint will be <code className="text-ink-600">POST /auth/forgot-password</code>{" "}
          on the Express API. Nothing is sent in this prototype.
        </p>
      </form>
    </AuthCard>
  );
}
