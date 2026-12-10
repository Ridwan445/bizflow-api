import { Link, Outlet } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { Logo } from "@/components/layout/Logo";

const HIGHLIGHTS = [
  "Sales, inventory and customers in one place",
  "Know exactly what is in stock and what is owed",
  "Reports that show revenue, expenses and profit",
];

export default function AuthLayout() {
  return (
    <div className="flex min-h-screen bg-white">
      {/* Brand panel */}
      <div className="relative hidden w-[46%] overflow-hidden bg-gradient-to-br from-brand-700 via-brand-800 to-ink-950 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div
          className="pointer-events-none absolute -right-24 top-1/3 h-72 w-72 rounded-full bg-accent-500/25 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-16 bottom-0 h-64 w-64 rounded-full bg-brand-400/25 blur-3xl"
          aria-hidden="true"
        />

        <Link to="/login" className="relative">
          <Logo height={34} />
        </Link>

        <div className="relative max-w-md">
          <h2 className="text-3xl font-bold leading-tight tracking-tight text-white">
            Run your whole business from one calm dashboard.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-brand-100">
            BizFlow brings sales, stock, customers, expenses and staff together so you always know
            how the business is doing.
          </p>
          <ul className="mt-8 space-y-3">
            {HIGHLIGHTS.map((highlight) => (
              <li key={highlight} className="flex items-start gap-2.5 text-sm text-brand-50">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-300" />
                {highlight}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-brand-200/80">
          © {new Date().getFullYear()} BizFlow. Prototype build with sample data.
        </p>
      </div>

      {/* Form panel */}
      <div className="flex w-full flex-1 flex-col px-5 py-8 sm:px-10">
        <div className="lg:hidden">
          <Logo variant="dark" height={28} />
        </div>
        <div className="flex flex-1 items-center justify-center py-8">
          <div className="w-full max-w-md">
            <Outlet />
          </div>
        </div>
        <p className="text-center text-[11px] text-ink-400">
          © {new Date().getFullYear()} BizFlow · Frontend prototype with sample data
        </p>
      </div>
    </div>
  );
}
