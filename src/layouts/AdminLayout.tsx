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
  { to: "/admin", label: "Overview", icon: <LayoutDashboard className="h-4 w-4" strokeWidth={1.75} />, end: true },
  { to: "/admin/businesses", label: "Businesses", icon: <Building2 className="h-4 w-4" strokeWidth={1.75} /> },
  { to: "/admin/users", label: "Users", icon: <Users className="h-4 w-4" strokeWidth={1.75} /> },
  { to: "/admin/activity", label: "Activity", icon: <Activity className="h-4 w-4" strokeWidth={1.75} /> },
  { to: "/admin/settings", label: "Settings", icon: <Settings className="h-4 w-4" strokeWidth={1.75} /> },
];

function ConsoleSidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <>
      {open ? (
        <div
          className="fixed inset-0 z-30 animate-fade-in-fast bg-ink-950/30 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      ) : null}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-[248px] flex-col border-r border-line bg-white transition-transform duration-200 lg:w-[236px] lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-14 items-center justify-between border-b border-line bg-ink-950 px-4">
          <NavLink to="/admin" onClick={onClose} aria-label="BizFlow platform console">
            <Logo height={22} />
          </NavLink>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="-mr-1 rounded-md p-1.5 text-ink-400 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-4 pt-4">
          <p className="flex items-center gap-1.5 text-2xs font-medium uppercase tracking-[0.1em] text-brand-700">
            <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
            Platform console
          </p>
        </div>

        <nav className="mt-3 flex-1 space-y-px overflow-y-auto px-2.5 pb-4" aria-label="Platform sections">
          {ADMIN_NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  "flex h-8 items-center gap-2.5 rounded-md px-2 text-sm transition-colors",
                  isActive
                    ? "bg-brand-50 font-medium text-brand-900"
                    : "text-ink-600 hover:bg-ink-50 hover:text-ink-900",
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span className={isActive ? "text-brand-700" : "text-ink-400"}>{item.icon}</span>
                  <span className="truncate">{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-line p-2.5">
          <div className="rounded-md bg-ink-50 px-2.5 py-2">
            <p className="text-2xs font-medium text-ink-700">Platform administrators only</p>
            <p className="mt-1 text-2xs leading-relaxed text-ink-500">
              This console runs every business and account on BizFlow. It is not part of a business
              workspace.
            </p>
          </div>
          <div className="mt-2 flex items-center gap-2.5 px-2 py-1.5">
            <Avatar name={user?.name ?? "Super admin"} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-ink-900">{user?.name ?? "Super admin"}</p>
              <p className="truncate text-2xs text-ink-400">{user?.email}</p>
            </div>
            <button
              type="button"
              aria-label="Sign out"
              onClick={() => {
                logout();
                navigate("/login");
              }}
              className="rounded-md p-1.5 text-ink-400 transition-colors hover:bg-ink-100 hover:text-ink-900"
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
    <div className="min-h-screen bg-canvas">
      <ConsoleSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex min-h-screen flex-col lg:pl-[236px]">
        <header className="sticky top-0 z-20 border-b border-line bg-white/95 backdrop-blur">
          <div className="flex h-14 items-center gap-3 px-3 sm:px-5 lg:px-8">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              className="-ml-1 rounded-md p-2 text-ink-600 transition-colors hover:bg-ink-100 hover:text-ink-900 lg:hidden"
            >
              <Menu className="h-5 w-5" strokeWidth={1.75} />
            </button>
            <p className="flex items-center gap-2 text-sm font-medium text-ink-900">
              <ShieldCheck className="h-4 w-4 text-brand-700" strokeWidth={1.75} />
              BizFlow super admin
            </p>
            <span className="ml-auto hidden rounded bg-ink-100 px-1.5 py-0.5 text-2xs font-medium text-ink-600 sm:inline-flex">
              Platform-wide access
            </span>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
          <Outlet />
        </main>

        <footer className="border-t border-line px-4 py-4 text-center text-2xs text-ink-400 sm:px-6 lg:px-8">
          BizFlow platform console · for platform administrators only · Express API not connected
        </footer>
      </div>
    </div>
  );
}
