import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Boxes,
  Building2,
  Check,
  CheckCircle2,
  Menu,
  Pill,
  ShieldCheck,
  Shirt,
  ShoppingCart,
  Smartphone,
  Sparkles,
  Store,
  TrendingUp,
  UserCog,
  Users,
  Utensils,
  Wallet,
  Wrench,
  X,
} from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/contexts/AuthContext";
import { formatCurrency } from "@/utils/format";

const NAV_LINKS = [
  { href: "#features", label: "Features" },
  { href: "#businesses", label: "For your business" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#console", label: "Platform console" },
];

const FEATURES = [
  {
    icon: ShoppingCart,
    title: "Sales & receipts",
    description: "Record a sale in seconds, take part payments and see exactly what is still owed.",
  },
  {
    icon: Boxes,
    title: "Products & inventory",
    description: "Know what is in stock, what is running low and what needs reordering today.",
  },
  {
    icon: Users,
    title: "Customers & credit",
    description: "Keep every customer, their history and their balance in one tidy list.",
  },
  {
    icon: Wallet,
    title: "Expenses",
    description: "Log spending as it happens so profit is never a guess at the end of the month.",
  },
  {
    icon: UserCog,
    title: "Team & roles",
    description: "Invite staff and decide who can sell, who can see reports and who manages settings.",
  },
  {
    icon: BarChart3,
    title: "Reports",
    description: "Revenue, expenses, profit and your best sellers — ready whenever you need them.",
  },
];

const BUSINESS_TYPES = [
  { icon: Shirt, name: "Fashion stores", detail: "Sizes, colours, fabric lines and repeat customers." },
  { icon: Store, name: "Retail shops", detail: "Fast checkout, daily takings and stock that stays accurate." },
  { icon: Smartphone, name: "Electronics", detail: "High-value items, warranties and serialised stock." },
  { icon: Wrench, name: "Service businesses", detail: "Bookings, jobs and invoices without the paperwork." },
  { icon: Pill, name: "Pharmacies", detail: "Expiry-aware stock and quick counter sales." },
  { icon: Utensils, name: "Food & drinks", detail: "Busy counters, daily specials and repeat orders." },
  { icon: BookOpen, name: "Books & stationery", detail: "Large catalogues that stay easy to search." },
  { icon: Building2, name: "Multi-branch shops", detail: "One business, several locations, one clear picture." },
];

const STEPS = [
  {
    title: "Create your business",
    description: "Add your business name, currency and location. Your workspace is ready immediately.",
  },
  {
    title: "Add products and people",
    description: "Bring in your stock, invite the team and set what each person can access.",
  },
  {
    title: "Sell and stay informed",
    description: "Record sales and expenses as they happen and watch the dashboard stay current.",
  },
];

function HeroPreview() {
  const week = [42, 58, 47, 71, 63, 88, 76];
  const days = ["M", "T", "W", "T", "F", "S", "S"];
  const rows = [
    { reference: "INV-2041", name: "Ankara Peplum Top", amount: 48000, status: "Paid", tone: "bg-emerald-50 text-emerald-700" },
    { reference: "INV-2040", name: "Aso-Ebi Two Piece", amount: 125000, status: "Part paid", tone: "bg-amber-50 text-amber-700" },
  ];

  return (
    <div className="relative mx-auto w-full max-w-md lg:max-w-none">
      <div
        className="absolute -inset-4 rounded-[2rem] bg-brand-500/20 blur-2xl"
        aria-hidden="true"
      />
      <div className="relative rounded-2xl border border-white/15 bg-white p-4 shadow-pop sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white">
              <Building2 className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-ink-900">Adire &amp; Co.</p>
              <p className="truncate text-[10px] text-ink-400">Fashion &amp; Apparel · Lekki</p>
            </div>
          </div>
          <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
            Live
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <div className="rounded-xl bg-ink-50 p-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-400">
              Revenue today
            </p>
            <p className="mt-1 text-base font-bold tracking-tight text-ink-900">
              {formatCurrency(184500)}
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-[10px] font-medium text-emerald-600">
              <TrendingUp className="h-3 w-3" /> 12.4% vs yesterday
            </p>
          </div>
          <div className="rounded-xl bg-ink-50 p-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-400">Orders</p>
            <p className="mt-1 text-base font-bold tracking-tight text-ink-900">27</p>
            <p className="mt-0.5 text-[10px] text-ink-500">6 awaiting payment</p>
          </div>
        </div>

        <div className="mt-3 rounded-xl border border-ink-100 p-3">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold text-ink-700">Sales this week</p>
            <p className="text-[10px] text-ink-400">Mon – Sun</p>
          </div>
          <div className="mt-3 flex h-20 items-end gap-1.5">
            {week.map((height, index) => (
              <div
                key={index}
                className="flex-1 rounded-t bg-brand-500/85"
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
          <div className="mt-1.5 flex gap-1.5">
            {days.map((day, index) => (
              <span key={index} className="flex-1 text-center text-[9px] text-ink-400">
                {day}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-3 space-y-1.5">
          {rows.map((row) => (
            <div
              key={row.reference}
              className="flex items-center gap-2 rounded-xl border border-ink-100 px-2.5 py-2"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ink-100 text-ink-500">
                <ShoppingCart className="h-3.5 w-3.5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px] font-semibold text-ink-800">{row.name}</p>
                <p className="text-[10px] text-ink-400">{row.reference}</p>
              </div>
              <div className="text-right">
                <p className="text-[11px] font-semibold text-ink-900">{formatCurrency(row.amount)}</p>
                <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-semibold ${row.tone}`}>
                  {row.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const CONSOLE_ROWS = [
  { name: "GreenLeaf Pharmacy", plan: "Growth", revenue: 3450000, status: "Active", tone: "bg-emerald-50 text-emerald-700" },
  { name: "TechNova Gadgets", plan: "Growth", revenue: 2900000, status: "Trial", tone: "bg-sky-50 text-sky-700" },
  { name: "Mama's Kitchen", plan: "Starter", revenue: 2100000, status: "Active", tone: "bg-emerald-50 text-emerald-700" },
  { name: "SwiftFix Services", plan: "Starter", revenue: 430000, status: "Suspended", tone: "bg-rose-50 text-rose-700" },
];

function ConsolePreview() {
  return (
    <div className="relative">
      <div className="absolute -inset-4 rounded-[2rem] bg-accent-500/15 blur-2xl" aria-hidden="true" />
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white shadow-pop">
        <div className="flex items-center justify-between border-b border-ink-100 px-4 py-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">
              Platform overview
            </p>
            <p className="text-[13px] font-semibold text-ink-900">10 businesses · 7 active</p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-ink-100 px-2 py-1 text-[10px] font-semibold text-ink-600">
            <ShieldCheck className="h-3 w-3" /> Super admin
          </span>
        </div>
        <div className="divide-y divide-ink-100">
          {CONSOLE_ROWS.map((row) => (
            <div key={row.name} className="flex items-center gap-3 px-4 py-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ink-100 text-ink-500">
                <Building2 className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12px] font-semibold text-ink-900">{row.name}</p>
                <p className="text-[10px] text-ink-400">{row.plan} plan</p>
              </div>
              <div className="text-right">
                <p className="text-[12px] font-semibold text-ink-900">{formatCurrency(row.revenue)}</p>
                <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-semibold ${row.tone}`}>
                  {row.status}
                </span>
              </div>
            </div>
          ))}
        </div>
        <div className="border-t border-ink-100 bg-ink-50/60 px-4 py-2.5">
          <p className="text-[10px] text-ink-500">
            Total platform revenue (30 days) ·{" "}
            <span className="font-semibold text-ink-800">{formatCurrency(16664400)}</span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LandingPage() {
  const { isAuthenticated, user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const homeHref = user?.isSuperAdmin ? "/admin" : "/dashboard";

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-ink-200/70 bg-white/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" aria-label="BizFlow home">
            <Logo variant="dark" height={28} />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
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

          <div className="hidden items-center gap-2 lg:flex">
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
                  <Button size="sm">Get started free</Button>
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="rounded-lg p-2 text-ink-600 transition hover:bg-ink-100 lg:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {menuOpen ? (
          <div className="border-t border-ink-200/70 bg-white px-4 pb-4 pt-2 lg:hidden">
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
                    <Button fullWidth>Get started free</Button>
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
        {/* Hero */}
        <section className="relative overflow-hidden bg-ink-950">
          <div
            className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-brand-500/30 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -right-16 bottom-0 h-80 w-80 rounded-full bg-accent-500/20 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-20 pt-14 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:pb-24 lg:pt-20">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold text-brand-100">
                <Sparkles className="h-3.5 w-3.5 text-accent-300" />
                Built for small and growing businesses
              </span>

              <h1 className="mt-5 text-3xl font-bold leading-[1.1] tracking-tight text-white sm:text-4xl lg:text-5xl">
                Run your whole business from one calm dashboard.
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-300 sm:text-base">
                BizFlow brings sales, stock, customers, expenses and staff together — so you always
                know what sold, what is left and what you earned. No spreadsheets, no guesswork.
              </p>

              <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <Link to="/register">
                  <Button size="lg" className="w-full sm:w-auto" leftIcon={<ArrowRight className="h-4 w-4" />}>
                    Start free
                  </Button>
                </Link>
                <Link
                  to="/login"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Try the demo
                </Link>
              </div>

              <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[12px] text-ink-300">
                {["No card required", "Sample data ready", "Works on any phone"].map((item) => (
                  <li key={item} className="flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5 text-accent-400" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <HeroPreview />
          </div>
        </section>

        {/* Stat band */}
        <section className="border-b border-ink-200/70 bg-white">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-4 lg:px-8">
            {[
              { value: "2,400+", label: "businesses onboarded" },
              { value: "₦1.8B", label: "in sales recorded" },
              { value: "18k+", label: "products managed" },
              { value: "4.9/5", label: "average owner rating" },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs text-ink-500">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Features */}
        <section id="features" className="scroll-mt-20 bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-600">
                Everything in one place
              </p>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl lg:text-4xl">
                The parts of your business that matter, side by side.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-500 sm:text-base">
                Each module works on its own and gets better together — a sale updates stock,
                customer history and your reports at the same time.
              </p>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feature) => (
                <div
                  key={feature.title}
                  className="group rounded-2xl border border-ink-200/70 bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:border-brand-200"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                    <feature.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-[15px] font-semibold text-ink-900">{feature.title}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-ink-500">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Business types */}
        <section id="businesses" className="scroll-mt-20 border-y border-ink-200/70 bg-ink-50/70 py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-600">
                Made for your kind of business
              </p>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl lg:text-4xl">
                One platform, shaped around how you sell.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-500 sm:text-base">
                From a single fashion store to a shop with branches and a team, BizFlow adjusts to
                the way you already work.
              </p>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {BUSINESS_TYPES.map((type) => (
                <div
                  key={type.name}
                  className="rounded-2xl border border-ink-200/70 bg-white p-5 shadow-card"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-50 text-accent-600">
                    <type.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-sm font-semibold text-ink-900">{type.name}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-500">{type.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-20 bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-600">
                How it works
              </p>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl lg:text-4xl">
                Set up today, sell tomorrow morning.
              </h2>
            </div>

            <div className="mt-10 grid gap-4 lg:grid-cols-3">
              {STEPS.map((step, index) => (
                <div key={step.title} className="relative rounded-2xl border border-ink-200/70 bg-white p-6 shadow-card">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-sm font-bold text-white">
                    {index + 1}
                  </span>
                  <h3 className="mt-4 text-[15px] font-semibold text-ink-900">{step.title}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-ink-500">{step.description}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 rounded-2xl border border-brand-100 bg-brand-50/60 px-6 py-5 text-center sm:flex-row sm:text-left">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-brand-600" />
              <p className="text-[13px] text-ink-700">
                <span className="font-semibold text-ink-900">Ready in minutes.</span> Bring your
                existing product list, invite your team and keep selling the way you always have.
              </p>
            </div>
          </div>
        </section>

        {/* Platform console */}
        <section id="console" className="scroll-mt-20 bg-ink-950 py-16 sm:py-20">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold text-brand-100">
                <ShieldCheck className="h-3.5 w-3.5 text-accent-300" />
                Platform console
              </span>
              <h2 className="mt-5 text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
                One console for every business on BizFlow.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-300 sm:text-base">
                The super admin console gives the platform team a single view of every business —
                how much each one sells, how active it is and whether it still has access.
              </p>

              <ul className="mt-6 space-y-3">
                {[
                  "See every business, its owner and its plan in one table",
                  "Compare revenue across businesses and spot the quiet ones",
                  "Open a business to review its figures, team and recent sales",
                  "Suspend or restore access when an account needs attention",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[13px] text-ink-200">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-400" />
                    {item}
                  </li>
                ))}
              </ul>

              <div className="mt-7">
                <Link to="/login">
                  <Button size="lg" variant="secondary" leftIcon={<ShieldCheck className="h-4 w-4" />}>
                    Open the super admin demo
                  </Button>
                </Link>
                <p className="mt-2 text-[11px] text-ink-400">
                  Sign in with admin@bizflow.app — the login screen fills it in for you.
                </p>
              </div>
            </div>

            <ConsolePreview />
          </div>
        </section>

        {/* Final CTA */}
        <section className="bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-800 to-ink-950 px-6 py-12 text-center sm:px-12">
              <div
                className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-accent-500/25 blur-3xl"
                aria-hidden="true"
              />
              <div className="relative">
                <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  Start running your business the calm way.
                </h2>
                <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-brand-100">
                  Create your workspace, add your first products and record your first sale in the
                  same afternoon.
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
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-ink-200/70 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2">
              <Logo variant="dark" height={28} />
              <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-ink-500">
                BizFlow helps small and growing businesses keep sales, stock, customers, expenses and
                staff in one calm place.
              </p>
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">Product</p>
              <ul className="mt-3 space-y-2 text-[13px] text-ink-600">
                <li>
                  <a href="#features" className="transition hover:text-brand-700">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#businesses" className="transition hover:text-brand-700">
                    For your business
                  </a>
                </li>
                <li>
                  <a href="#console" className="transition hover:text-brand-700">
                    Platform console
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">
                Get started
              </p>
              <ul className="mt-3 space-y-2 text-[13px] text-ink-600">
                <li>
                  <Link to="/register" className="transition hover:text-brand-700">
                    Create an account
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="transition hover:text-brand-700">
                    Sign in
                  </Link>
                </li>
                <li>
                  <Link to="/forgot-password" className="transition hover:text-brand-700">
                    Forgot password
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-2 border-t border-ink-200/70 pt-6 text-[11px] text-ink-400 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} BizFlow. All rights reserved.</p>
            <p>Frontend prototype · sample data · Express API not connected</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
