import { Link, NavLink } from "react-router-dom";
import { ArrowUpRight, X } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Avatar } from "@/components/ui/Avatar";
import { cn } from "@/lib/cn";
import { NAV, ROLES, ROLE_ORDER, type Role } from "./roleConfig";

interface SidebarProps {
  role: Role;
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ role, open, onClose }: SidebarProps) {
  const meta = ROLES[role];

  return (
    <>
      <div
        aria-hidden
        onClick={onClose}
        className={cn(
          "fixed inset-0 z-40 bg-ink/40 backdrop-blur-sm transition-opacity lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[272px] flex-col border-r border-line bg-white transition-transform duration-200 lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 items-center justify-between px-5">
          <Link to="/" aria-label="HUBER home">
            <Logo size={30} />
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-lg text-ink-400 hover:bg-canvas hover:text-ink lg:hidden"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-4">
          <div className="flex items-center gap-3 rounded-xl border border-line bg-canvas px-3 py-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600 text-white">
              <meta.icon className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-ink">HUBER Lagos</p>
              <p className="truncate text-[11px] text-ink-400">Demo workspace</p>
            </div>
          </div>
        </div>

        <nav className="mt-6 flex-1 overflow-y-auto px-3 pb-4">
          <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-300">{meta.label}</p>
          <ul className="mt-2 space-y-1">
            {NAV[role].map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={onClose}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
                      isActive
                        ? "bg-brand-50 text-brand-700"
                        : "text-ink-500 hover:bg-canvas hover:text-ink",
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <item.icon className={cn("h-[18px] w-[18px]", isActive ? "text-brand-600" : "text-ink-400")} />
                      {item.label}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>

          <p className="mt-7 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-300">HUBER suite</p>
          <ul className="mt-2 space-y-1">
            {ROLE_ORDER.map((key) => {
              const item = ROLES[key];
              const current = key === role;
              return (
                <li key={key}>
                  <Link
                    to={item.home}
                    onClick={onClose}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                      current ? "bg-canvas font-semibold text-ink" : "text-ink-500 hover:bg-canvas hover:text-ink",
                    )}
                  >
                    <span
                      className={cn(
                        "grid h-7 w-7 place-items-center rounded-lg",
                        current ? "bg-brand-600 text-white" : "bg-ink-200/30 text-ink-500",
                      )}
                    >
                      <item.icon className="h-4 w-4" />
                    </span>
                    <span className="flex-1">{item.label}</span>
                    {current ? <span className="h-1.5 w-1.5 rounded-full bg-brand-500" /> : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="border-t border-line p-3">
          <Link
            to="/"
            onClick={onClose}
            className="flex items-center justify-between rounded-xl px-3 py-2.5 text-[13px] font-semibold text-ink-500 hover:bg-canvas hover:text-ink"
          >
            Back to huber.ng
            <ArrowUpRight className="h-4 w-4" />
          </Link>
          <div className="mt-2 flex items-center gap-3 rounded-xl px-2 py-2">
            <Avatar name={meta.person} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-ink">{meta.person}</p>
              <p className="truncate text-[11px] text-ink-400">{meta.personRole}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
