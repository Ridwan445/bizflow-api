import { NavLink, useNavigate } from "react-router-dom";
import { ChevronsUpDown, LogOut, Settings, X } from "lucide-react";
import { Logo } from "./Logo";
import { navGroupsFor, navLabel } from "./navItems";
import { useAuth } from "@/contexts/AuthContext";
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
  const { role, permissions } = usePermissions();
  const navigate = useNavigate();

  const groups = navGroupsFor(role, permissions);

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
        <div className="flex h-14 items-center justify-between border-b border-line px-4">
          <NavLink to="/dashboard" onClick={onClose} aria-label="BizFlow overview">
            <Logo variant="dark" height={22} />
          </NavLink>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="-mr-1 rounded-md p-1.5 text-ink-500 transition-colors hover:bg-ink-100 hover:text-ink-900 lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-2.5 pb-4 pt-1" aria-label="Business sections">
          {groups.map((group) => (
            <div key={group.key} className="pt-4">
              <p className="px-2 pb-1 text-2xs font-medium uppercase tracking-[0.1em] text-ink-400">
                {group.label}
              </p>
              <div className="space-y-px">
                {group.items.map((item) => (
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
                        <span className="truncate">{navLabel(item, role)}</span>
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-line p-2.5">
          <Dropdown
            className="w-full"
            side="top"
            align="left"
            panelClassName="w-[13.5rem]"
            trigger={
              <button
                type="button"
                className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-ink-50"
              >
                <Avatar name={user?.name ?? "BizFlow"} size="sm" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-medium text-ink-900">
                    {user?.name ?? "Signed in"}
                  </span>
                  <span className="block truncate text-2xs text-ink-400">
                    {role ? ROLE_LABELS[role] : "—"}
                  </span>
                </span>
                <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-ink-400" />
              </button>
            }
          >
            <DropdownLabel>{user?.email}</DropdownLabel>
            <DropdownItem onClick={() => navigate("/settings/profile")} icon={<Settings className="h-4 w-4" />}>
              My profile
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
      </aside>
    </>
  );
}
