import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  Bell,
  Building2,
  LogOut,
  Menu,
  Plus,
  Search,
  Settings,
  User,
  Wallet,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useBusiness } from "@/contexts/BusinessContext";
import { Avatar } from "@/components/ui/Avatar";
import { Dropdown, DropdownItem, DropdownLabel, DropdownSeparator } from "@/components/ui/Dropdown";
import { ROLE_LABELS } from "@/types";

const NOTIFICATIONS = [
  {
    icon: <AlertTriangle className="h-4 w-4 text-amber-500" />,
    title: "3 products are running low",
    description: "Ankara Peplum Top, Aso-Ebi Two Piece and 1 more",
    to: "/inventory",
  },
  {
    icon: <Wallet className="h-4 w-4 text-rose-500" />,
    title: "Outstanding customer balances",
    description: "Some customers still owe on unpaid sales",
    to: "/customers",
  },
  {
    icon: <Building2 className="h-4 w-4 text-brand-500" />,
    title: "Monthly report is ready",
    description: "Review revenue, expenses and profit",
    to: "/reports",
  },
];

export function Navbar({ onMenuClick }: { onMenuClick: () => void }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { currentBusiness } = useBusiness();
  const [term, setTerm] = useState("");

  return (
    <header className="sticky top-0 z-20 border-b border-ink-200/70 bg-white/85 backdrop-blur">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="rounded-lg p-2 text-ink-600 transition hover:bg-ink-100 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <form
          className="relative hidden max-w-md flex-1 sm:block"
          onSubmit={(event) => {
            event.preventDefault();
            navigate(term.trim() ? `/products?search=${encodeURIComponent(term.trim())}` : "/products");
          }}
        >
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Search products, sales or customers…"
            aria-label="Search products"
            className="h-9 w-full rounded-xl border border-ink-200 bg-ink-50/60 pl-9 pr-3 text-sm text-ink-800 outline-none transition placeholder:text-ink-400 focus:border-brand-400 focus:bg-white focus:ring-2 focus:ring-brand-500/15"
          />
        </form>

        <div className="ml-auto flex items-center gap-1.5">
          <span className="mr-1 hidden rounded-full bg-ink-100 px-2.5 py-1 text-[11px] font-medium text-ink-500 xl:inline-flex">
            {currentBusiness?.name}
          </span>

          <button
            type="button"
            onClick={() => navigate("/sales/new")}
            className="hidden h-9 items-center gap-1.5 rounded-xl bg-brand-600 px-3 text-[13px] font-semibold text-white shadow-sm transition hover:bg-brand-700 sm:inline-flex"
          >
            <Plus className="h-4 w-4" />
            New sale
          </button>

          <Dropdown
            panelClassName="w-80"
            trigger={
              <button
                type="button"
                aria-label="Notifications"
                className="relative rounded-lg p-2 text-ink-600 transition hover:bg-ink-100"
              >
                <Bell className="h-5 w-5" />
                <span className="absolute right-1.5 top-1.5 flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-500" />
                </span>
              </button>
            }
          >
            <DropdownLabel>Notifications</DropdownLabel>
            {NOTIFICATIONS.map((notification) => (
              <DropdownItem
                key={notification.title}
                onClick={() => navigate(notification.to)}
                icon={notification.icon}
              >
                <span className="block text-[13px] font-medium text-ink-800">{notification.title}</span>
                <span className="mt-0.5 block text-[11px] font-normal text-ink-500">
                  {notification.description}
                </span>
              </DropdownItem>
            ))}
          </Dropdown>

          <Dropdown
            trigger={
              <button
                type="button"
                aria-label="Account menu"
                className="flex items-center gap-2 rounded-xl p-1 pr-2 transition hover:bg-ink-100"
              >
                <Avatar name={user?.name ?? "BizFlow"} size="sm" />
                <span className="hidden text-left sm:block">
                  <span className="block max-w-[9rem] truncate text-[13px] font-semibold text-ink-800">
                    {user?.name}
                  </span>
                  <span className="block text-[11px] text-ink-400">
                    {ROLE_LABELS[currentBusiness?.role ?? user?.role ?? "OWNER"]}
                  </span>
                </span>
              </button>
            }
          >
            <DropdownLabel>{user?.email}</DropdownLabel>
            <DropdownItem onClick={() => navigate("/settings/profile")} icon={<User className="h-4 w-4" />}>
              My profile
            </DropdownItem>
            <DropdownItem onClick={() => navigate("/settings")} icon={<Settings className="h-4 w-4" />}>
              Account settings
            </DropdownItem>
            <DropdownItem onClick={() => navigate("/business")} icon={<Building2 className="h-4 w-4" />}>
              Business settings
            </DropdownItem>
            <DropdownSeparator />
            <DropdownItem
              danger
              icon={<LogOut className="h-4 w-4" />}
              onClick={() => {
                logout();
                navigate("/login");
              }}
            >
              Sign out
            </DropdownItem>
          </Dropdown>
        </div>
      </div>
    </header>
  );
}
