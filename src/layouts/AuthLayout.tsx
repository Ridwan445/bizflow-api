import { Link, Outlet } from "react-router-dom";
import { Check } from "lucide-react";
import { Logo } from "@/components/layout/Logo";

const HIGHLIGHTS = [
  "Sales, inventory and customers in one place",
  "Know exactly what is in stock and what is owed",
  "Reports that show revenue, expenses and profit",
];

export default function AuthLayout() {
  return (
    <div className="flex min-h-screen bg-white">
      {/* Brand panel — flat ink, no decoration */}
      <div className="hidden w-[44%] flex-col justify-between bg-ink-950 p-10 lg:flex xl:p-14">
        <Link to="/login">
          <Logo height={24} />
        </Link>

        <div className="max-w-sm">
          <h2 className="text-3xl font-semibold leading-tight tracking-[-0.02em] text-white">
            Run your whole business from one calm dashboard.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-300">
            BizFlow brings sales, stock, customers, expenses and staff together so you always know
            how the business is doing.
          </p>
          <ul className="mt-8 space-y-3 border-t border-white/10 pt-6">
            {HIGHLIGHTS.map((highlight) => (
              <li key={highlight} className="flex items-start gap-2.5 text-sm text-ink-200">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" strokeWidth={2} />
                {highlight}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-2xs text-ink-500">
          © {new Date().getFullYear()} BizFlow. All rights reserved.
        </p>
      </div>

      {/* Form panel */}
      <div className="flex w-full flex-1 flex-col px-5 py-7 sm:px-10">
        <div className="lg:hidden">
          <Logo variant="dark" height={22} />
        </div>
        <div className="flex flex-1 items-center justify-center py-8">
          <div className="w-full max-w-sm">
            <Outlet />
          </div>
        </div>
        <p className="text-center text-2xs text-ink-400">© {new Date().getFullYear()} BizFlow</p>
      </div>
    </div>
  );
}
