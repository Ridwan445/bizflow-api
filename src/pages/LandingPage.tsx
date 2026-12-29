import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  Boxes,
  Check,
  FileText,
  Menu,
  Receipt,
  ShieldCheck,
  ShoppingCart,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/contexts/AuthContext";

const NAV_LINKS = [
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How it works" },
];

const FEATURES = [
  {
    icon: ShoppingCart,
    title: "Sales",
    description: "Record a sale in seconds, take part payments and see exactly what is still owed.",
  },
  {
    icon: Boxes,
    title: "Products and stock",
    description: "Know what is in stock, what is running low and what needs reordering.",
  },
  {
    icon: Users,
    title: "Customers",
    description: "Keep every customer, their purchase history and their balance in one list.",
  },
  {
    icon: Wallet,
    title: "Expenses",
    description: "Log spending as it happens so profit is never a guess at the end of the month.",
  },
  {
    icon: FileText,
    title: "Invoices",
    description: "Bill a customer, track what has been paid and print the invoice when asked.",
  },
  {
    icon: BarChart3,
    title: "Reports",
    description: "Sales, expenses and profit for any period, written in plain language.",
  },
];

const STEPS = [
  {
    title: "Create your workspace",
    description: "Sign up with your business name and you land in an empty, ready workspace.",
  },
  {
    title: "Add products and people",
    description: "Bring in your stock, invite your team and choose what each person can access.",
  },
  {
    title: "Start recording",
    description: "Every sale, expense and payment you record updates your dashboard immediately.",
  },
];

const HIGHLIGHTS = ["Works on any phone", "Simple enough to learn in a day", "Built for real records"];

export default function LandingPage() {
  const { isAuthenticated, user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const homeHref = user?.isSuperAdmin ? "/admin" : "/dashboard";

  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-30 border-b border-ink-200/70 bg-white/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" aria-label="BizFlow home">
            <Logo variant="dark" height={28} />
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-lg px-3 py-2 text-[13px] font-medium text-ink-600 transition hover:bg-ink-50 hover:text-ink-900"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            {isAuthenticated ? (
              <Link to={homeHref}>
                <Button size="sm" leftIcon={<ArrowRight className="h-4 w-4" />}>
                  {user?.isSuperAdmin ? "Open console" : "Open dashboard"}
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Sign in
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm">Get started</Button>
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="rounded-lg p-2 text-ink-600 transition hover:bg-ink-100 md:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {menuOpen ? (
          <div className="border-t border-ink-200/70 bg-white px-4 pb-4 pt-2 md:hidden">
            <nav className="flex flex-col" aria-label="Mobile">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-2 py-2.5 text-sm font-medium text-ink-700 transition hover:bg-ink-50"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="mt-3 flex flex-col gap-2">
              {isAuthenticated ? (
                <Link to={homeHref}>
                  <Button fullWidth>{user?.isSuperAdmin ? "Open console" : "Open dashboard"}</Button>
                </Link>
              ) : (
                <>
                  <Link to="/register">
                    <Button fullWidth>Get started</Button>
                  </Link>
                  <Link to="/login">
                    <Button variant="secondary" fullWidth>
                      Sign in
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        ) : null}
      </header>

      <main>
        <section className="bg-ink-950">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold text-brand-100">
                <ShieldCheck className="h-3.5 w-3.5 text-accent-300" />
                Business management, simplified
              </span>

              <h1 className="mt-5 text-3xl font-bold leading-[1.1] tracking-tight text-white sm:text-4xl lg:text-5xl">
                Run your whole business from one calm dashboard.
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-300 sm:text-base">
                BizFlow brings sales, stock, customers, expenses and invoices together, so you always
                know what sold, what is left and what you earned.
              </p>

              <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <Link to="/register">
                  <Button size="lg" className="w-full sm:w-auto" leftIcon={<ArrowRight className="h-4 w-4" />}>
                    Create your account
                  </Button>
                </Link>
                <Link
                  to="/login"
                  className="inline-flex h-11 items-center justify-center rounded-xl border border-white/15 bg-white/5 px-5 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Sign in
                </Link>
              </div>

              <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[12px] text-ink-300">
                {HIGHLIGHTS.map((item) => (
                  <li key={item} className="flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5 text-accent-400" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white p-5 shadow-pop">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">
                What you get on day one
              </p>
              <ul className="mt-3 space-y-3">
                {[
                  { icon: Receipt, title: "An empty, ready workspace", detail: "Your records, and nothing else" },
                  { icon: Boxes, title: "Products and stock tracking", detail: "Add your first product in under a minute" },
                  { icon: Users, title: "Team roles", detail: "Owner, admin, accountant and staff" },
                  { icon: BarChart3, title: "Live figures", detail: "Your dashboard reflects only your records" },
                ].map((row) => (
                  <li key={row.title} className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                      <row.icon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-[13px] font-semibold text-ink-900">{row.title}</p>
                      <p className="text-[11px] text-ink-500">{row.detail}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="features" className="scroll-mt-20 bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-600">
                Everything in one place
              </p>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">
                The parts of your business that matter, side by side.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-500">
                Each module works on its own and gets better together — a sale updates stock,
                customer history and your reports at the same time.
              </p>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feature) => (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-ink-200/70 bg-white p-5 shadow-card"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                    <feature.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-[15px] font-semibold text-ink-900">{feature.title}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-ink-500">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="scroll-mt-20 border-y border-ink-200/70 bg-ink-50/70 py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-600">
                How it works
              </p>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">
                Set up today, sell tomorrow morning.
              </h2>
            </div>

            <div className="mt-10 grid gap-4 lg:grid-cols-3">
              {STEPS.map((step, index) => (
                <div key={step.title} className="rounded-2xl border border-ink-200/70 bg-white p-6 shadow-card">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-sm font-bold text-white">
                    {index + 1}
                  </span>
                  <h3 className="mt-4 text-[15px] font-semibold text-ink-900">{step.title}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-ink-500">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-3xl bg-ink-950 px-6 py-12 text-center sm:px-12">
              <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Start running your business the calm way.
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ink-300">
                Create your workspace, add your first products and record your first sale in the same
                afternoon.
              </p>
              <div className="mt-6 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
                <Link to="/register">
                  <Button size="lg" leftIcon={<ArrowRight className="h-4 w-4" />}>
                    Create your account
                  </Button>
                </Link>
                <Link
                  to="/login"
                  className="inline-flex h-11 items-center justify-center rounded-xl border border-white/20 px-5 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Sign in
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-ink-200/70 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            <Logo variant="dark" height={26} />
            <p className="mt-2 max-w-sm text-[12px] leading-relaxed text-ink-500">
              BizFlow helps small and growing businesses keep sales, stock, customers, expenses and
              staff in one place.
            </p>
          </div>
          <div className="flex flex-wrap gap-4 text-[13px] text-ink-600">
            <Link to="/login" className="transition hover:text-brand-700">
              Sign in
            </Link>
            <Link to="/register" className="transition hover:text-brand-700">
              Create an account
            </Link>
            <Link to="/forgot-password" className="transition hover:text-brand-700">
              Forgot password
            </Link>
          </div>
        </div>
        <div className="border-t border-ink-200/70 px-4 py-4 text-center text-[11px] text-ink-400 sm:px-6 lg:px-8">
          © {new Date().getFullYear()} BizFlow. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
