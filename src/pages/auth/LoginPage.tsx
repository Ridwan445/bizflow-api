import { useState } from "react";
import type { FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { AuthCard, AuthLink } from "./AuthCard";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Input";
import { useAuth } from "@/contexts/AuthContext";

interface LocationState {
  from?: string;
}

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [email, setEmail] = useState("adaeze@adireandco.com");
  const [password, setPassword] = useState("bizflow2026");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const next: { email?: string; password?: string } = {};
    if (!email.trim()) next.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      next.email = "Enter a valid email address.";
    if (!password) next.password = "Password is required.";
    else if (password.length < 6) next.password = "Password must be at least 6 characters.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);
    if (!validate()) return;
    setLoading(true);
    try {
      const signedIn = await login({ email: email.trim(), password });
      const state = location.state as LocationState | null;
      navigate(signedIn.isSuperAdmin ? "/admin" : state?.from ?? "/dashboard", { replace: true });
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Unable to sign in right now.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Sign in to manage sales, stock and customers."
      footer={
        <p>
          New to BizFlow? <AuthLink to="/register">Create an account</AuthLink>
        </p>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {formError ? (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[13px] font-medium text-rose-700"
          >
            {formError}
          </div>
        ) : null}

        <Field label="Email address" htmlFor="email" error={errors.email} required>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@business.com"
            icon={<Mail className="h-4 w-4" />}
            value={email}
            error={Boolean(errors.email)}
            onChange={(event) => setEmail(event.target.value)}
          />
        </Field>

        <Field label="Password" htmlFor="password" error={errors.password} required>
          <Input
            id="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            error={Boolean(errors.password)}
            icon={<Lock className="h-4 w-4" />}
            onChange={(event) => setPassword(event.target.value)}
            rightSlot={
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-ink-400 transition hover:text-ink-700"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            }
          />
        </Field>

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 text-[13px] text-ink-600">
            <input
              type="checkbox"
              defaultChecked
              className="h-4 w-4 rounded border-ink-300 text-brand-600"
            />
            Keep me signed in
          </label>
          <AuthLink to="/forgot-password">Forgot password?</AuthLink>
        </div>

        <Button type="submit" fullWidth loading={loading}>
          {loading ? "Signing in…" : "Sign in"}
        </Button>

        <p className="rounded-xl bg-ink-50 px-3 py-2.5 text-[11px] leading-relaxed text-ink-500">
          <span className="font-semibold text-ink-700">Prototype mode.</span> Authentication is
          mocked until the Express API is connected — any valid email with a 6+ character password
          signs you in. For the super admin console,{" "}
          <button
            type="button"
            onClick={() => {
              setEmail("admin@bizflow.app");
              setPassword("bizflow2026");
            }}
            className="font-semibold text-brand-700 underline-offset-2 hover:underline"
          >
            use admin@bizflow.app
          </button>
          .
        </p>
      </form>
    </AuthCard>
  );
}
