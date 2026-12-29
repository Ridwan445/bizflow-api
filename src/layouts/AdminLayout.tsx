import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Activity,
  Building2,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { Avatar } from "@/components/ui/Avatar";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/utils/format";

const ADMIN_NAV = [
  { to: "/admin", label: "Overview", icon: <LayoutDashboard className="h-[18px] w-[18px]" />, end: true },
  { to: "/admin/businesses", label: "Businesses", icon: <Building2 className="h-[18px] w-[18px]" /> },
  { to: "/admin/users", label: "Users", icon: <Users className="h-[18px] w-[18px]" /> },
  { to: "/admin/activity", label: "Activity", icon: <Activity className="h-[18px] w-[18px]" /> },
  { to: "/admin/settings", label: "Settings", icon: <Settings className="h-[18px] w-[18px]" /> },
];

function ConsoleSidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <>
      {open ? (
        <div
          className="fixed inset-0 z-30 bg-ink-950/50 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      ) : null}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-ink-950 text-ink-200 transition-transform duration-200 lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex items-center justify-between px-5 pb-2 pt-5">
          <NavLink to="/admin" onClick={onClose} aria-label="BizFlow platform console">
            <Logo height={28} />
          </NavLink>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="rounded-lg p-1.5 text-ink-400 transition hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-5 pt-1">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-accent-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Platform console
          </p>
        </div>

        <nav className="mt-5 flex-1 space-y-1 overflow-y-auto px-3 pb-2">
          {ADMIN_NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition",
                  isActive
                    ? "bg-brand-600 text-white shadow-sm"
                    : "text-ink-300 hover:bg-white/10 hover:text-white",
                )
              }
            >
              {item.icon}
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="px-3 pb-4">
          <div className="mb-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5">
            <p className="text-[11px] font-semibold text-white">Platform administrators only</p>
            <p className="mt-1 text-[11px] leading-relaxed text-ink-400">
              This console runs the whole platform — every business and every account. It is not part
              of a business workspace.
            </p>
          </div>

          <div className="flex items-center gap-2.5 rounded-xl px-2 py-2">
            <Avatar name={user?.name ?? "Super admin"} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-white">
                {user?.name ?? "Super admin"}
              </p>
              <p className="truncate text-[11px] text-ink-400">{user?.email}</p>
            </div>
            <button
              type="button"
              aria-label="Sign out"
              onClick={() => {
                logout();
                navigate("/login");
              }}
              className="rounded-lg p-1.5 text-ink-400 transition hover:bg-white/10 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-ink-50/70">
      <ConsoleSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-ink-200/70 bg-white/85 backdrop-blur">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              className="rounded-lg p-2 text-ink-600 transition hover:bg-ink-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <p className="flex items-center gap-2 text-[13px] font-semibold text-ink-800">
              <ShieldCheck className="h-4 w-4 text-brand-600" />
              BizFlow super admin
            </p>
            <span className="ml-auto hidden rounded-full bg-ink-100 px-2.5 py-1 text-[11px] font-medium text-ink-500 sm:inline-flex">
              Platform-wide access
            </span>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>

        <footer className="border-t border-ink-200/60 px-4 py-4 text-center text-[11px] text-ink-400 sm:px-6 lg:px-8">
          BizFlow platform console · for platform administrators only · Express API not connected
        </footer>
      </div>
    </div>
  );
}
