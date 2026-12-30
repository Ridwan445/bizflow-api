import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  Bell,
  Building2,
  Check,
  ChevronsUpDown,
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
import { useFetch } from "@/hooks/useFetch";
import { dashboardNotifications } from "@/services/dashboardService";
import { usePermissions } from "@/hooks/usePermissions";
import { ROLE_LABELS } from "@/types";

const TONE_ICONS = {
  warning: <AlertTriangle className="h-4 w-4 text-amber-500" />,
  danger: <Wallet className="h-4 w-4 text-rose-500" />,
  info: <Building2 className="h-4 w-4 text-ink-400" />,
};

export function Navbar({ onMenuClick }: { onMenuClick: () => void }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { businesses, currentBusiness, switchBusiness } = useBusiness();
  const { role, can } = usePermissions();
  const [term, setTerm] = useState("");

  const { data } = useFetch(() => dashboardNotifications(), [currentBusiness?.id]);
  const notifications = data ?? [];

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-white/95 backdrop-blur">
      <div className="flex h-14 items-center gap-2 px-3 sm:gap-3 sm:px-5 lg:px-8">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="-ml-1 rounded-md p-2 text-ink-600 transition-colors hover:bg-ink-100 hover:text-ink-900 lg:hidden"
        >
          <Menu className="h-5 w-5" strokeWidth={1.75} />
        </button>

        <Dropdown
          align="left"
          panelClassName="w-64"
          trigger={
            <button
              type="button"
              className="flex min-w-0 items-center gap-2 rounded-md px-1.5 py-1.5 text-left transition-colors hover:bg-ink-50"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-ink-900 text-white">
                <Building2 className="h-3.5 w-3.5" />
              </span>
              <span className="min-w-0">
                <span className="block max-w-[9rem] truncate text-sm font-medium leading-tight text-ink-900 sm:max-w-[13rem]">
                  {currentBusiness?.name ?? "No business yet"}
                </span>
                <span className="block truncate text-2xs leading-tight text-ink-400">
                  {role ? ROLE_LABELS[role] : "Business workspace"}
                </span>
              </span>
              <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-ink-400" />
            </button>
          }
        >
          <DropdownLabel>Switch business</DropdownLabel>
          <DropdownItem
            onClick={() => navigate("/business")}
            icon={<Settings className="h-4 w-4" />}
          >
            Manage businesses
          </DropdownItem>
          <DropdownSeparator />
          {businesses.length ? (
            businesses.map((business) => (
              <DropdownItem
                key={business.id}
                active={business.id === currentBusiness?.id}
                onClick={() => switchBusiness(business.id)}
                icon={<Building2 className="h-4 w-4" />}
              >
                <span className="flex items-center gap-2">
                  <span className="truncate">{business.name}</span>
                  {business.id === currentBusiness?.id ? (
                    <Check className="h-3.5 w-3.5 shrink-0 text-brand-700" />
                  ) : null}
                </span>
                <span className="block text-2xs font-normal text-ink-400">{business.type}</span>
              </DropdownItem>
            ))
          ) : (
            <p className="px-2.5 py-2 text-xs text-ink-500">No businesses yet</p>
          )}
        </Dropdown>

        <form
          className="relative ml-1 hidden flex-1 sm:block sm:max-w-xs lg:max-w-sm"
          onSubmit={(event) => {
            event.preventDefault();
            const query = term.trim();
            navigate(query ? `/products?search=${encodeURIComponent(query)}` : "/products");
          }}
        >
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Search products…"
            aria-label="Search products"
            className="h-8 w-full rounded-md border border-line bg-ink-50/60 pl-8 pr-3 text-sm text-ink-800 outline-none transition placeholder:text-ink-400 focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-500/15"
          />
        </form>

        <div className="ml-auto flex items-center gap-0.5 sm:gap-1">
          <button
            type="button"
            aria-label="Search products"
            onClick={() => navigate("/products")}
            className="rounded-md p-2 text-ink-600 transition-colors hover:bg-ink-100 hover:text-ink-900 sm:hidden"
          >
            <Search className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </button>

          {can("sales:write") ? (
            <button
              type="button"
              onClick={() => navigate("/sales/new")}
              className="hidden h-8 items-center gap-1.5 rounded-md bg-brand-700 px-2.5 text-xs font-medium text-white transition-colors hover:bg-brand-800 sm:inline-flex"
            >
              <Plus className="h-3.5 w-3.5" />
              New sale
            </button>
          ) : null}

          <Dropdown
            panelClassName="w-80"
            trigger={
              <button
                type="button"
                aria-label="Notifications"
                className="relative rounded-md p-2 text-ink-600 transition-colors hover:bg-ink-100 hover:text-ink-900"
              >
                <Bell className="h-[18px] w-[18px]" strokeWidth={1.75} />
                {notifications.length ? (
                  <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-brand-600 ring-2 ring-white" />
                ) : null}
              </button>
            }
          >
            <DropdownLabel>Notifications</DropdownLabel>
            {notifications.length ? (
              notifications.map((notification) => (
                <DropdownItem
                  key={notification.title}
                  onClick={() => navigate(notification.to)}
                  icon={TONE_ICONS[notification.tone]}
                >
                  <span className="block text-sm font-medium text-ink-800">{notification.title}</span>
                  <span className="mt-0.5 block text-xs font-normal text-ink-500">
                    {notification.description}
                  </span>
                </DropdownItem>
              ))
            ) : (
              <p className="px-2.5 py-3 text-xs leading-relaxed text-ink-500">
                You are all caught up. Alerts appear here when stock runs low, customers owe money
                or an invoice is still a draft.
              </p>
            )}
          </Dropdown>

          <Dropdown
            panelClassName="w-60"
            trigger={
              <button
                type="button"
                aria-label="Account menu"
                className="ml-0.5 flex items-center gap-1.5 rounded-md p-1 transition-colors hover:bg-ink-100"
              >
                <Avatar name={user?.name ?? "BizFlow"} size="sm" />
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
            {can("settings:manage") ? (
              <DropdownItem onClick={() => navigate("/business")} icon={<Building2 className="h-4 w-4" />}>
                Business settings
              </DropdownItem>
            ) : null}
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
