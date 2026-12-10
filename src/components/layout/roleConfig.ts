import {
  Activity,
  Car,
  ClipboardList,
  LayoutDashboard,
  Route,
  ShieldCheck,
  Wallet,
  Wrench,
  type LucideIcon,
} from "lucide-react";

export type Role = "passenger" | "captain" | "autocare" | "admin";

export interface RoleMeta {
  label: string;
  home: string;
  caption: string;
  icon: LucideIcon;
  person: string;
  personRole: string;
}

export const ROLES: Record<Role, RoleMeta> = {
  passenger: {
    label: "Passenger",
    home: "/passenger",
    caption: "Ride & travel",
    icon: Car,
    person: "Amaka Obi",
    personRole: "HUBER passenger",
  },
  captain: {
    label: "Captain",
    home: "/captain",
    caption: "Drive & earn",
    icon: Route,
    person: "Emeka Okafor",
    personRole: "HUBER captain",
  },
  autocare: {
    label: "AutoCare",
    home: "/autocare",
    caption: "Service workshop",
    icon: Wrench,
    person: "Tunde Bakare",
    personRole: "AutoCare lead",
  },
  admin: {
    label: "Admin",
    home: "/admin",
    caption: "Platform operations",
    icon: ShieldCheck,
    person: "Zainab Yusuf",
    personRole: "Operations admin",
  },
};

export const ROLE_ORDER: Role[] = ["passenger", "captain", "autocare", "admin"];

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

export const NAV: Record<Role, NavItem[]> = {
  passenger: [
    { to: "/passenger", label: "Overview", icon: LayoutDashboard, end: true },
    { to: "/passenger/trips", label: "My trips", icon: ClipboardList },
  ],
  captain: [
    { to: "/captain", label: "Overview", icon: LayoutDashboard, end: true },
    { to: "/captain/earnings", label: "Earnings", icon: Wallet },
  ],
  autocare: [
    { to: "/autocare", label: "Workshop", icon: LayoutDashboard, end: true },
    { to: "/autocare/jobs", label: "Job board", icon: ClipboardList },
  ],
  admin: [
    { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
    { to: "/admin/operations", label: "Operations", icon: Activity },
  ],
};
