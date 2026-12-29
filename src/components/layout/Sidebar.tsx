import { NavLink, useNavigate } from "react-router-dom";
import { Building2, Check, ChevronsUpDown, LogOut, Settings, X } from "lucide-react";
import { Logo } from "./Logo";
import { navItemsFor, navLabel } from "./navItems";
import { useAuth } from "@/contexts/AuthContext";
import { useBusiness } from "@/contexts/BusinessContext";
import { usePermissions } from "@/hooks/usePermissions";
import { Avatar } from "@/components/ui/Avatar";
import { Dropdown, DropdownItem, DropdownLabel, DropdownSeparator } from "@/components/ui/Dropdown";
import { ROLE_LABELS } from "@/types";
import { cn } from "@/utils/format";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const { user, logout } = useAuth();
  const { businesses, currentBusiness, switchBusiness } = useBusiness();
  const { role, permissions, can } = usePermissions();
  const navigate = useNavigate();

  const items = navItemsFor(role, permissions);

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
          <NavLink to="/dashboard" onClick={onClose} aria-label="BizFlow overview">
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

        <div className="px-3 pt-3">
          <Dropdown
            className="w-full"
            panelClassName="w-[15.5rem]"
            trigger={
              <button
                type="button"
                className="flex w-full items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-left transition hover:bg-white/10"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
                  <Building2 className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-semibold text-white">
                    {currentBusiness?.name ?? "No business yet"}
                  </span>
                  <span className="block truncate text-[11px] text-ink-400">
                    {currentBusiness && role ? ROLE_LABELS[role] : "—"}
                  </span>
                </span>
                <ChevronsUpDown className="h-4 w-4 shrink-0 text-ink-400" />
              </button>
            }
          >
            <DropdownLabel>Switch business</DropdownLabel>
            {businesses.length ? (
              businesses.map((business) => (
                <DropdownItem
                  key={business.id}
                  active={business.id === currentBusiness?.id}
                  onClick={() => switchBusiness(business.id)}
                  icon={<Building2 className="h-4 w-4" />}
                >
                  <span className="block truncate">{business.name}</span>
                  <span className="block text-[11px] font-normal text-ink-400">{business.type}</span>
                </DropdownItem>
              ))
            ) : (
              <div className="px-3 py-2 text-[12px] text-ink-400">No businesses yet</div>
            )}
            {can("settings:manage") ? (
              <>
                <DropdownSeparator />
                <DropdownItem onClick={() => navigate("/business")} icon={<Settings className="h-4 w-4" />}>
                  Manage businesses
                </DropdownItem>
              </>
            ) : null}
          </Dropdown>

          {businesses.length > 1 ? (
            <p className="mt-2 flex items-center gap-1.5 px-1 text-[11px] text-ink-500">
              <Check className="h-3 w-3 text-accent-400" />
              You belong to {businesses.length} businesses
            </p>
          ) : null}
        </div>

        <nav className="mt-4 flex-1 space-y-1 overflow-y-auto px-3 pb-4" aria-label="Business sections">
          {items.map((item) => (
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
              {navLabel(item, role)}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto px-3 pb-4">
          <Dropdown
            className="w-full"
            panelClassName="w-[15.5rem]"
            trigger={
              <button
                type="button"
                className="flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left transition hover:bg-white/10"
              >
                <Avatar name={user?.name ?? "BizFlow"} size="sm" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-semibold text-white">
                    {user?.name ?? "Signed in"}
                  </span>
                  <span className="block truncate text-[11px] text-ink-400">
                    {role ? ROLE_LABELS[role] : "—"}
                  </span>
                </span>
                <ChevronsUpDown className="h-4 w-4 shrink-0 text-ink-400" />
              </button>
            }
          >
            <DropdownLabel>{user?.email}</DropdownLabel>
            <DropdownItem onClick={() => navigate("/settings/profile")} icon={<Settings className="h-4 w-4" />}>
              Profile settings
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
      </aside>
    </>
  );
}
