import type { ReactNode } from "react";
import { Link } from "react-router-dom";

interface AuthCardProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthCard({ title, subtitle, children, footer }: AuthCardProps) {
  return (
    <div className="w-full">
      <Link to="/login" className="mb-7 hidden lg:block">
        <span className="text-2xs font-medium uppercase tracking-[0.14em] text-brand-700">BizFlow</span>
      </Link>
      <h1 className="text-2xl font-semibold tracking-tight text-ink-900">{title}</h1>
      {subtitle ? <p className="mt-1.5 text-sm text-ink-500">{subtitle}</p> : null}
      <div className="mt-7">{children}</div>
      {footer ? <div className="mt-6 text-sm text-ink-500">{footer}</div> : null}
    </div>
  );
}

export function AuthLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="font-medium text-brand-700 hover:text-brand-800 hover:underline">
      {children}
    </Link>
  );
}
