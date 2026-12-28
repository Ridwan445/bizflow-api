import { useNavigate } from "react-router-dom";
import { Bell, Menu, Search } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { ROLES, ROLE_ORDER, type Role } from "./roleConfig";

interface TopbarProps {
  role: Role;
  onMenu: () => void;
}

export function Topbar({ role, onMenu }: TopbarProps) {
  const navigate = useNavigate();
  const meta = ROLES[role];

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/90 backdrop-blur">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onMenu}
          className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-white text-ink-600 hover:border-brand-300 hover:text-brand-700 lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="hidden items-center gap-2 rounded-xl border border-line bg-white px-3 md:flex md:w-72">
          <Search className="h-4 w-4 text-ink-300" />
          <input
            type="search"
            placeholder="Search trips, captains, jobs…"
            className="h-10 w-full bg-transparent text-sm text-ink placeholder:text-ink-300 focus:outline-none"
            aria-label="Search"
          />
        </div>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <span className="hidden rounded-full border border-line bg-white px-3 py-1.5 text-[11px] font-semibold text-ink-500 sm:inline">
            Demo data
          </span>

          <label className="flex items-center gap-2 rounded-xl border border-line bg-white pl-3 pr-1">
            <span className="hidden text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-400 xl:inline">
              View
            </span>
            <select
              value={role}
              onChange={(event) => navigate(ROLES[event.target.value as Role].home)}
              aria-label="Switch dashboard"
              className="h-10 cursor-pointer appearance-none bg-transparent pr-3 text-[13px] font-semibold text-ink focus:outline-none"
            >
              {ROLE_ORDER.map((key) => (
                <option key={key} value={key}>
                  {ROLES[key].label}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            className="relative grid h-10 w-10 place-items-center rounded-xl border border-line bg-white text-ink-500 hover:border-brand-300 hover:text-brand-700"
            aria-label="Notifications"
          >
            <Bell className="h-[18px] w-[18px]" />
            <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-accent-400 ring-2 ring-white" />
          </button>

          <div className="flex items-center gap-2.5 rounded-xl border border-line bg-white py-1 pl-1 pr-1 sm:pr-3">
            <Avatar name={meta.person} size="sm" />
            <div className="hidden min-w-0 sm:block">
              <p className="truncate text-[12px] font-semibold leading-tight text-ink">{meta.person}</p>
              <p className="truncate text-[10px] leading-tight text-ink-400">{meta.label}</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
