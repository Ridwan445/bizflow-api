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

const DAY_ONE = [
  { icon: Receipt, title: "An empty, ready workspace", detail: "Your records, and nothing else" },
  { icon: Boxes, title: "Products and stock tracking", detail: "Add your first product in a minute" },
  { icon: Users, title: "Team roles", detail: "Owner, admin, accountant and staff" },
  { icon: BarChart3, title: "Live figures", detail: "Your dashboard reflects only your records" },
];

export default function LandingPage() {
  const { isAuthenticated, user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const homeHref = user?.isSuperAdmin ? "/admin" : "/dashboard";

  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" aria-label="BizFlow home">
            <Logo variant="dark" height={22} />
          </Link>

          <nav className="hidden items-center gap-6 md:flex" aria-label="Main">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm text-ink-600 transition-colors hover:text-ink-900"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            {isAuthenticated ? (
              <Link to={homeHref}>
                <Button size="sm" leftIcon={<ArrowRight className="h-3.5 w-3.5" />}>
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
            className="-mr-1 rounded-md p-2 text-ink-600 transition-colors hover:bg-ink-100 md:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {menuOpen ? (
          <div className="border-t border-line bg-white px-4 pb-4 pt-2 md:hidden">
            <nav className="flex flex-col" aria-label="Mobile">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-md px-2 py-2.5 text-sm text-ink-700 transition-colors hover:bg-ink-50"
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
        <section className="border-b border-line bg-canvas">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
            <div>
              <span className="inline-flex items-center gap-1.5 text-2xs font-medium uppercase tracking-[0.12em] text-brand-700">
                <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
                Business management, simplified
              </span>

              <h1 className="mt-4 max-w-xl text-4xl font-semibold leading-[1.08] tracking-[-0.02em] text-ink-950 sm:text-[44px]">
                Run your whole business from one calm dashboard.
              </h1>

              <p className="mt-4 max-w-lg text-md leading-relaxed text-ink-600">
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
                  className="inline-flex h-10 items-center justify-center rounded-md border border-line bg-white px-4 text-sm font-medium text-ink-800 transition-colors hover:bg-ink-50"
                >
                  Sign in
                </Link>
              </div>

              <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2">
                {HIGHLIGHTS.map((item) => (
                  <li key={item} className="flex items-center gap-1.5 text-xs text-ink-500">
                    <Check className="h-3.5 w-3.5 text-brand-600" strokeWidth={2} />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-line bg-white">
              <div className="flex items-center justify-between border-b border-line px-4 py-3">
                <p className="text-2xs font-medium uppercase tracking-[0.1em] text-ink-400">
                  What you get on day one
                </p>
                <span className="rounded bg-brand-50 px-1.5 py-0.5 text-2xs font-medium text-brand-800">
                  Empty workspace
                </span>
              </div>
              <ul className="divide-y divide-line">
                {DAY_ONE.map((row) => (
                  <li key={row.title} className="flex items-start gap-3 px-4 py-3.5">
                    <row.icon className="mt-0.5 h-4 w-4 shrink-0 text-ink-400" strokeWidth={1.75} />
                    <div>
                      <p className="text-sm font-medium text-ink-900">{row.title}</p>
                      <p className="text-xs text-ink-500">{row.detail}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <p className="border-t border-line px-4 py-3 text-2xs leading-relaxed text-ink-400">
                No demo records. The figures you see are the ones you enter.
              </p>
            </div>
          </div>
        </section>

        <section id="features" className="scroll-mt-16 py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-2xs font-medium uppercase tracking-[0.14em] text-brand-700">
                Everything in one place
              </p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-ink-900 sm:text-3xl">
                The parts of your business that matter, side by side.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-600">
                Each module works on its own and gets better together — a sale updates stock,
                customer history and your reports at the same time.
              </p>
            </div>

            <div className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feature) => (
                <div key={feature.title} className="border-t border-line pt-5">
                  <feature.icon className="h-5 w-5 text-brand-700" strokeWidth={1.75} />
                  <h3 className="mt-3 text-sm font-semibold text-ink-900">{feature.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-500">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section
          id="how-it-works"
          className="scroll-mt-16 border-y border-line bg-canvas py-14 sm:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-2xs font-medium uppercase tracking-[0.14em] text-brand-700">
                How it works
              </p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-ink-900 sm:text-3xl">
                Set up today, sell tomorrow morning.
              </h2>
            </div>

            <ol className="mt-10 grid gap-8 lg:grid-cols-3">
              {STEPS.map((step, index) => (
                <li key={step.title} className="border-t border-ink-200 pt-5">
                  <span className="tnum text-xs font-medium text-brand-700">0{index + 1}</span>
                  <h3 className="mt-2 text-sm font-semibold text-ink-900">{step.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-500">{step.description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-xl bg-ink-950 px-6 py-12 sm:px-12">
              <div className="max-w-xl">
                <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  Start running your business the calm way.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-ink-300">
                  Create your workspace, add your first products and record your first sale in the
                  same afternoon.
                </p>
                <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center">
                  <Link to="/register">
                    <Button size="lg" className="w-full sm:w-auto" leftIcon={<ArrowRight className="h-4 w-4" />}>
                      Create your account
                    </Button>
                  </Link>
                  <Link
                    to="/login"
                    className="inline-flex h-10 items-center justify-center rounded-md border border-white/20 px-4 text-sm font-medium text-white transition-colors hover:bg-white/10"
                  >
                    Sign in
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-start sm:justify-between sm:px-6 lg:px-8">
          <div>
            <Logo variant="dark" height={20} />
            <p className="mt-2 max-w-sm text-xs leading-relaxed text-ink-500">
              BizFlow helps small and growing businesses keep sales, stock, customers, expenses and
              staff in one place.
            </p>
          </div>
          <div className="flex flex-wrap gap-5 text-sm text-ink-600">
            <Link to="/login" className="transition-colors hover:text-ink-900">
              Sign in
            </Link>
            <Link to="/register" className="transition-colors hover:text-ink-900">
              Create an account
            </Link>
            <Link to="/forgot-password" className="transition-colors hover:text-ink-900">
              Forgot password
            </Link>
          </div>
        </div>
        <div className="border-t border-line px-4 py-4 text-center text-2xs text-ink-400 sm:px-6 lg:px-8">
          © {new Date().getFullYear()} BizFlow. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
