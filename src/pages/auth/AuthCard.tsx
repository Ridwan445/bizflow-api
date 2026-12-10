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
      <Link to="/login" className="mb-8 hidden lg:block">
        <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-600">
          BizFlow
        </span>
      </Link>
      <h1 className="text-2xl font-bold tracking-tight text-ink-900">{title}</h1>
      {subtitle ? <p className="mt-1.5 text-sm text-ink-500">{subtitle}</p> : null}
      <div className="mt-7">{children}</div>
      {footer ? <div className="mt-6 text-sm text-ink-500">{footer}</div> : null}
    </div>
  );
}

export function AuthLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="font-semibold text-brand-700 hover:text-brand-800 hover:underline">
      {children}
    </Link>
  );
}
