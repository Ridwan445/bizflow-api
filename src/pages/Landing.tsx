import { Link } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  Car,
  CheckCircle2,
  Clock3,
  MapPin,
  Route as RouteIcon,
  ShieldCheck,
  Star,
  Wallet,
  Wrench,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Avatar } from "@/components/ui/Avatar";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/Button";
import { TrendChart } from "@/components/charts/TrendChart";
import { captainWeek } from "@/data/mock";
import { ngn } from "@/lib/format";

const NAV_LINKS = [
  { label: "Rides", href: "#rides" },
  { label: "Captains", href: "#captains" },
  { label: "AutoCare", href: "#autocare" },
  { label: "How it works", href: "#how" },
];

const SERVICES = [
  {
    icon: Car,
    title: "Passenger rides",
    copy: "Book a verified captain in seconds, follow every trip live and pay in the app.",
    to: "/passenger",
    cta: "Book a ride",
  },
  {
    icon: RouteIcon,
    title: "Captain hub",
    copy: "Go online, accept trips and watch your earnings grow with weekly payouts.",
    to: "/captain",
    cta: "See the captain hub",
  },
  {
    icon: Wrench,
    title: "HUBER AutoCare",
    copy: "Servicing, diagnostics and repairs from vetted technicians, priced upfront.",
    to: "/autocare",
    cta: "Explore AutoCare",
  },
  {
    icon: ShieldCheck,
    title: "Operations",
    copy: "Live marketplace health, captain supply and AutoCare capacity in one view.",
    to: "/admin",
    cta: "Open operations",
  },
];

const STEPS = [
  { title: "Set your destination", copy: "Choose where you're going and the ride that fits your day." },
  { title: "Match with a captain", copy: "Nearby captains accept in seconds with upfront pricing." },
  { title: "Ride, pay, repeat", copy: "Pay in-app, rate your captain and book AutoCare when you need it." },
];

const QUOTES = [
  {
    name: "Amaka Obi",
    role: "Passenger · Lekki",
    quote: "HUBER is the only app I use for early meetings. Upfront fares, no haggling, and the captain is always a minute away.",
  },
  {
    name: "Emeka Okafor",
    role: "Captain · Lekki",
    quote: "I switched to HUBER last year. Weekly payouts land on time and I can see exactly what each trip earned.",
  },
  {
    name: "Ngozi Kalu",
    role: "AutoCare customer",
    quote: "Booked a full service on my way to work and picked the car up the same evening. The quote never changed.",
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-canvas">
      <header className="sticky top-0 z-40 border-b border-line/80 bg-canvas/85 backdrop-blur">
        <div className="mx-auto flex h-[72px] w-full max-w-[1200px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          <Link to="/" aria-label="HUBER home">
            <Logo size={32} />
          </Link>
          <nav className="hidden items-center gap-7 md:flex">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href} className="text-sm font-semibold text-ink-500 transition-colors hover:text-ink">
                {link.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/passenger" className={buttonStyles("ghost", "sm", "hidden sm:inline-flex")}>
              Sign in
            </Link>
            <Link to="/passenger" className={buttonStyles("primary", "sm")}>
              Open app
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden">
          <div aria-hidden className="pointer-events-none absolute -right-32 -top-40 h-[420px] w-[420px] rounded-full bg-brand-100/70 blur-3xl" />
          <div aria-hidden className="pointer-events-none absolute -left-24 top-44 h-[320px] w-[320px] rounded-full bg-accent-100/50 blur-3xl" />

          <div className="relative mx-auto grid w-full max-w-[1200px] items-center gap-14 px-4 pb-20 pt-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:pt-20">
            <div>
              <Badge tone="brand" dot>
                Rides · Captains · AutoCare
              </Badge>
              <h1 className="mt-5 font-display text-[38px] font-extrabold leading-[1.05] tracking-tight text-ink sm:text-[52px] xl:text-[58px]">
                The city moves{" "}
                <span className="relative inline-block">
                  <span
                    aria-hidden
                    className="absolute inset-x-[-0.06em] bottom-[0.05em] top-[0.36em] rounded-[0.3em] bg-lime-400"
                  />
                  <span className="relative">on HUBER.</span>
                </span>
              </h1>
              <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-ink-500">
                Book a trusted ride in seconds, earn on your own schedule as a captain, and keep your car road-ready with
                HUBER AutoCare — one account, one standard.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link to="/passenger" className={buttonStyles("primary", "lg")}>
                  Book a ride
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/captain" className={buttonStyles("secondary", "lg")}>
                  Drive with HUBER
                </Link>
              </div>
              <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-[13px] font-medium text-ink-500">
                <span className="inline-flex items-center gap-1.5">
                  <Star className="h-4 w-4 fill-accent-400 text-accent-400" />
                  <strong className="font-semibold text-ink">4.9</strong> average rating
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Car className="h-4 w-4 text-brand-600" />
                  <strong className="font-semibold text-ink">480k+</strong> rides completed
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <BadgeCheck className="h-4 w-4 text-brand-600" />
                  <strong className="font-semibold text-ink">12k</strong> verified captains
                </span>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[440px]">
              <div className="rounded-3xl border border-line bg-white p-5 shadow-lift">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-400">Active ride</p>
                    <p className="font-display text-lg font-bold text-ink">Victoria Island</p>
                  </div>
                  <StatusBadge status="On the way" />
                </div>

                <div
                  className="relative mt-4 h-40 overflow-hidden rounded-2xl bg-brand-50 ring-1 ring-brand-100"
                  style={{
                    backgroundImage:
                      "linear-gradient(#E2F2BC 1px, transparent 1px), linear-gradient(90deg, #E2F2BC 1px, transparent 1px)",
                    backgroundSize: "32px 32px",
                  }}
                >
                  <svg className="absolute inset-0 h-full w-full" viewBox="0 0 400 160" fill="none" aria-hidden>
                    <path
                      d="M58 120C104 120 104 66 172 66s96-28 158-16"
                      stroke="#0A342A"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                    <circle cx="58" cy="120" r="7" fill="#0A342A" stroke="#FFFFFF" strokeWidth="3" />
                    <circle cx="330" cy="50" r="7" fill="#84B00F" stroke="#FFFFFF" strokeWidth="3" />
                  </svg>
                  <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-ink-600">
                    Lekki Phase 1
                  </span>
                  <span className="absolute bottom-3 right-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-ink-600">
                    Victoria Island
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-3 rounded-2xl border border-line px-3.5 py-3">
                  <Avatar name="Emeka Okafor" size="md" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">Emeka Okafor</p>
                    <p className="truncate text-[12px] text-ink-400">Toyota Corolla · LAG-482-KJ</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-400">ETA</p>
                    <p className="font-display text-base font-bold text-brand-700">4 min</p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between text-[11px] font-semibold text-ink-400">
                  <span className="flex items-center gap-1.5 text-brand-700">
                    <span className="h-2 w-2 rounded-full bg-brand-500" /> Accepted
                  </span>
                  <span className="h-px flex-1 bg-line" />
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-brand-300" /> Arriving
                  </span>
                  <span className="h-px flex-1 bg-line" />
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-ink-200" /> In trip
                  </span>
                </div>
              </div>

              <div className="absolute -right-2 top-6 hidden items-center gap-2.5 rounded-xl border border-line bg-white px-3 py-2 shadow-lift sm:flex">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-50 text-brand-700">
                  <Wallet className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-400">Today</p>
                  <p className="font-display text-sm font-bold text-ink">{ngn(24800)}</p>
                </div>
              </div>

              <div className="absolute -left-3 bottom-10 hidden items-center gap-2.5 rounded-xl border border-line bg-white px-3 py-2 shadow-lift sm:flex">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent-50 text-accent-600">
                  <Wrench className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-400">AutoCare booked</p>
                  <p className="text-[12px] font-semibold text-ink">Tomorrow · 09:00</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-6 rounded-2xl border border-line bg-white px-6 py-7 shadow-card sm:grid-cols-4">
            {[
              { value: "18", label: "Cities covered" },
              { value: "12k", label: "Verified captains" },
              { value: "4.9", label: "Average rating" },
              { value: "< 4 min", label: "Median pickup" },
            ].map((item) => (
              <div key={item.label}>
                <p className="font-display text-[26px] font-extrabold tracking-tight text-ink">{item.value}</p>
                <p className="mt-0.5 text-[12px] font-medium text-ink-400">{item.label}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="rides" className="mx-auto w-full max-w-[1200px] scroll-mt-24 px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-700">What HUBER does</p>
            <h2 className="mt-2 font-display text-[30px] font-extrabold tracking-tight text-ink sm:text-[36px]">
              One app, four ways to move.
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-500">
              Every part of HUBER shares the same account, the same standards and the same support team.
            </p>
          </div>

          <div className="mt-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {SERVICES.map((service) => (
              <Link
                key={service.title}
                to={service.to}
                className="group flex flex-col rounded-2xl border border-line bg-white p-5 shadow-card transition hover:border-brand-300 hover:shadow-lift"
              >
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-700">
                  <service.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-[16px] font-bold text-ink">{service.title}</h3>
                <p className="mt-1.5 flex-1 text-[13px] leading-relaxed text-ink-500">{service.copy}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-brand-700">
                  {service.cta}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section id="how" className="scroll-mt-24 border-y border-line bg-white">
          <div className="mx-auto w-full max-w-[1200px] px-4 py-20 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-xl">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-700">How it works</p>
                <h2 className="mt-2 font-display text-[30px] font-extrabold tracking-tight text-ink sm:text-[36px]">
                  From request to arrival.
                </h2>
              </div>
              <Link to="/passenger" className={buttonStyles("secondary", "md")}>
                Try the passenger app
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {STEPS.map((step, index) => (
                <div key={step.title} className="rounded-2xl border border-line bg-canvas p-6">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-600 font-display text-sm font-bold text-white">
                    {index + 1}
                  </span>
                  <h3 className="mt-4 font-display text-[16px] font-bold text-ink">{step.title}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-ink-500">{step.copy}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="autocare" className="mx-auto w-full max-w-[1200px] scroll-mt-24 px-4 py-20 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 rounded-3xl bg-ink px-6 py-10 text-white sm:px-10 lg:grid-cols-2 lg:px-12">
            <div className="min-w-0">
              <Badge className="bg-white/10 text-brand-200 ring-white/15" dot>
                HUBER AutoCare
              </Badge>
              <h2 className="mt-4 font-display text-[30px] font-extrabold tracking-tight sm:text-[36px]">
                Your car, looked after by people we trust.
              </h2>
              <p className="mt-3 max-w-lg text-[14px] leading-relaxed text-white/70">
                Book a service in the app, follow the job in real time and collect a car that is ready for the road.
                Every AutoCare partner is vetted by HUBER.
              </p>
              <ul className="mt-6 space-y-2.5">
                {["Vetted technicians and genuine parts", "Upfront quotes before work starts", "Pickup and drop-off across Lagos"].map(
                  (item) => (
                    <li key={item} className="flex items-center gap-2.5 text-[13px] font-medium text-white/85">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-400" />
                      {item}
                    </li>
                  ),
                )}
              </ul>
              <Link to="/autocare" className={buttonStyles("primary", "md", "mt-7")}>
                Explore AutoCare
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="min-w-0 rounded-2xl bg-white p-5 text-ink shadow-lift">
              <div className="flex items-center justify-between">
                <p className="font-display text-[15px] font-bold">Today at the workshop</p>
                <Badge tone="success" dot>
                  3 bays active
                </Badge>
              </div>
              <div className="mt-4 space-y-3">
                {[
                  { vehicle: "Toyota Corolla · LAG-482-KJ", service: "Full service", status: "In bay", amount: 48000 },
                  { vehicle: "Honda CR-V · ABJ-119-XA", service: "Brake pads", status: "In bay", amount: 62500 },
                  { vehicle: "Lexus RX 350 · KJA-773-BC", service: "AC compressor", status: "Waiting parts", amount: 184000 },
                ].map((job) => (
                  <div key={job.vehicle} className="flex items-center justify-between gap-3 rounded-xl border border-line px-3.5 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-ink">{job.vehicle}</p>
                      <p className="text-[11px] text-ink-400">{job.service}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <StatusBadge status={job.status} />
                      <span className="hidden text-[12px] font-semibold text-ink-600 sm:block">{ngn(job.amount)}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between rounded-xl bg-brand-50 px-3.5 py-3 text-[12px] font-semibold text-brand-700">
                <span className="inline-flex items-center gap-1.5">
                  <Clock3 className="h-4 w-4" /> Average turnaround 3.2h
                </span>
                <span>Bay 4 free</span>
              </div>
            </div>
          </div>
        </section>

        <section id="captains" className="scroll-mt-24 border-y border-line bg-white">
          <div className="mx-auto grid w-full max-w-[1200px] items-center gap-10 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-700">Drive with HUBER</p>
              <h2 className="mt-2 font-display text-[30px] font-extrabold tracking-tight text-ink sm:text-[36px]">
                Earn on your own schedule.
              </h2>
              <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-ink-500">
                Keep more of every trip with transparent fees, weekly payouts and support that answers when you need it.
              </p>
              <div className="mt-7 grid max-w-md grid-cols-3 gap-4">
                {[
                  { value: ngn(186000, { compact: true }), label: "Avg. weekly" },
                  { value: "4.92", label: "Captain rating" },
                  { value: "Fri", label: "Payout day" },
                ].map((item) => (
                  <div key={item.label} className="rounded-xl border border-line bg-canvas px-3 py-3">
                    <p className="font-display text-[18px] font-extrabold tracking-tight text-ink">{item.value}</p>
                    <p className="mt-0.5 text-[11px] font-medium text-ink-400">{item.label}</p>
                  </div>
                ))}
              </div>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link to="/captain" className={buttonStyles("primary", "md")}>
                  Open captain hub
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/admin" className={buttonStyles("secondary", "md")}>
                  Platform operations
                </Link>
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-canvas p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-400">This week</p>
                  <p className="font-display text-xl font-extrabold text-ink">{ngn(179000)}</p>
                </div>
                <Badge tone="success" dot>
                  +9.4% vs last week
                </Badge>
              </div>
              <div className="mt-4">
                <TrendChart data={captainWeek} id="landing-captain" height={190} />
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] font-medium text-ink-400">
                <span>Mon</span>
                <span>Sun</span>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-[1200px] px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-700">Loved across the city</p>
            <h2 className="mt-2 font-display text-[30px] font-extrabold tracking-tight text-ink sm:text-[36px]">
              One standard, every ride.
            </h2>
          </div>
          <div className="mt-9 grid gap-4 md:grid-cols-3">
            {QUOTES.map((quote) => (
              <figure key={quote.name} className="flex flex-col rounded-2xl border border-line bg-white p-6 shadow-card">
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star key={index} className="h-4 w-4 fill-accent-400 text-accent-400" />
                  ))}
                </div>
                <blockquote className="mt-4 flex-1 text-[14px] leading-relaxed text-ink-600">“{quote.quote}”</blockquote>
                <figcaption className="mt-5 flex items-center gap-3 border-t border-line pt-4">
                  <Avatar name={quote.name} size="sm" />
                  <div>
                    <p className="text-[13px] font-semibold text-ink">{quote.name}</p>
                    <p className="text-[11px] text-ink-400">{quote.role}</p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section className="mx-auto w-full max-w-[1200px] px-4 pb-20 sm:px-6 lg:px-8">
          <div className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-brand-800 via-brand-700 to-brand-600 px-6 py-12 text-center text-white sm:px-10">
            <div aria-hidden className="pointer-events-none absolute -right-16 -top-24 -z-10 h-64 w-64 rounded-full bg-lime-400/25 blur-3xl" />
            <h2 className="font-display text-[30px] font-extrabold tracking-tight sm:text-[38px]">Ready to move?</h2>
            <p className="mx-auto mt-3 max-w-xl text-[14px] leading-relaxed text-white/80">
              Open the HUBER demo to explore the passenger, captain, AutoCare and admin experiences.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link to="/passenger" className={buttonStyles("primary", "lg")}>
                Book a ride
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/autocare" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-white/40 px-6 text-[15px] font-semibold text-white transition hover:bg-white/10">
                <Wrench className="h-4 w-4" />
                Book AutoCare
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-white">
        <div className="mx-auto grid w-full max-w-[1200px] gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr] lg:px-8">
          <div>
            <Logo size={30} />
            <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-ink-500">
              Rides, captains and AutoCare for African cities. Built in Lagos.
            </p>
            <p className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-medium text-ink-400">
              <MapPin className="h-3.5 w-3.5" /> Lagos · Abuja · Port Harcourt
            </p>
          </div>
          {[
            { title: "Product", links: ["Rides", "Captains", "AutoCare", "Business"] },
            { title: "Company", links: ["About", "Careers", "Press", "Contact"] },
            { title: "Support", links: ["Help centre", "Safety", "Terms", "Privacy"] },
          ].map((column) => (
            <div key={column.title}>
              <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-ink-400">{column.title}</p>
              <ul className="mt-3 space-y-2">
                {column.links.map((link) => (
                  <li key={link}>
                    <a href="#" className="text-[13px] font-medium text-ink-600 hover:text-brand-700">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-line">
          <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-2 px-4 py-5 text-[12px] text-ink-400 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <p>© 2026 HUBER Mobility Ltd. All rights reserved.</p>
            <p>Demo experience · sample data only</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
