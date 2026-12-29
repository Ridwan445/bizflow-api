import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, Mail, User } from "lucide-react";
import { AuthCard, AuthLink } from "./AuthCard";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Input";
import { useAuth } from "@/contexts/AuthContext";

interface Errors {
  username?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [values, setValues] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const setField = (field: keyof typeof values) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setValues((current) => ({ ...current, [field]: event.target.value }));

  const validate = () => {
    const next: Errors = {};
    if (values.username.trim().length < 3) next.username = "Use at least 3 characters.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()))
      next.email = "Enter a valid email address.";
    if (values.password.length < 8) next.password = "Use at least 8 characters.";
    if (values.confirmPassword !== values.password)
      next.confirmPassword = "Passwords do not match.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);
    if (!validate()) return;
    setLoading(true);
    try {
      await register({
        username: values.username.trim(),
        email: values.email.trim(),
        password: values.password,
      });
      navigate("/dashboard", { replace: true });
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Unable to create the account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Create your account"
      subtitle="Start managing your business in a few minutes."
      footer={
        <p>
          Already have an account? <AuthLink to="/login">Sign in</AuthLink>
        </p>
      }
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

        <Field label="Username" htmlFor="username" error={errors.username} required>
          <Input
            id="username"
            autoComplete="username"
            placeholder="e.g. adaeze"
            icon={<User className="h-4 w-4" />}
            value={values.username}
            error={Boolean(errors.username)}
            onChange={setField("username")}
          />
        </Field>

        <Field label="Email address" htmlFor="email" error={errors.email} required>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@business.com"
            icon={<Mail className="h-4 w-4" />}
            value={values.email}
            error={Boolean(errors.email)}
            onChange={setField("email")}
          />
        </Field>

        <Field
          label="Password"
          htmlFor="password"
          error={errors.password}
          hint="At least 8 characters."
          required
        >
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            placeholder="Create a password"
            icon={<Lock className="h-4 w-4" />}
            value={values.password}
            error={Boolean(errors.password)}
            onChange={setField("password")}
          />
        </Field>

        <Field
          label="Confirm password"
          htmlFor="confirmPassword"
          error={errors.confirmPassword}
          required
        >
          <Input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            placeholder="Repeat your password"
            icon={<Lock className="h-4 w-4" />}
            value={values.confirmPassword}
            error={Boolean(errors.confirmPassword)}
            onChange={setField("confirmPassword")}
          />
        </Field>

        <Button type="submit" fullWidth loading={loading}>
          {loading ? "Creating account…" : "Create account"}
        </Button>

        <p className="text-[11px] leading-relaxed text-ink-400">
          Accounts are created in the browser for this prototype. The Express API will own
          registration and password storage once it is connected.
        </p>
      </form>
    </AuthCard>
  );
}
