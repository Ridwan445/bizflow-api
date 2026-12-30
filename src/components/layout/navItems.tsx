import type { ReactNode } from "react";
import {
  BarChart3,
  Boxes,
  Building2,
  CreditCard,
  FileText,
  LayoutDashboard,
  Package,
  Receipt,
  ShoppingCart,
  UserCog,
  UserRound,
  Users,
  Wallet,
} from "lucide-react";
import type { Permission, Role } from "@/types";
import { can } from "@/utils/permissions";

export type NavGroupKey = "workspace" | "money" | "manage" | "account";

export interface NavItem {
  to: string;
  label: string;
  icon: ReactNode;
  /** Hidden when the role (or the member's tailored permissions) lacks this. */
  permission?: Permission;
  end?: boolean;
  /** Roles that know this area by a different name. */
  labels?: Partial<Record<Role, string>>;
  /** When present, only these roles see the item at all. */
  roles?: Role[];
  group: NavGroupKey;
}

export interface NavGroup {
  key: NavGroupKey;
  label: string;
  items: NavItem[];
}

const icon = (node: ReactNode) => node;

/**
 * One list of sections for every role. The role decides which ones appear, what
 * they are called and in which order — the product itself is shared.
 */
export const NAV_ITEMS: NavItem[] = [
  {
    to: "/dashboard",
    label: "Overview",
    icon: icon(<LayoutDashboard className="h-4 w-4" strokeWidth={1.75} />),
    permission: "sales:view",
    end: true,
    labels: { STAFF: "My dashboard" },
    group: "workspace",
  },
  {
    to: "/sales",
    label: "Sales",
    icon: icon(<ShoppingCart className="h-4 w-4" strokeWidth={1.75} />),
    permission: "sales:view",
    labels: { STAFF: "Sales / POS", ACCOUNTANT: "Sales records" },
    group: "workspace",
  },
  {
    to: "/products",
    label: "Products",
    icon: icon(<Package className="h-4 w-4" strokeWidth={1.75} />),
    permission: "products:view",
    group: "workspace",
  },
  {
    to: "/inventory",
    label: "Inventory",
    icon: icon(<Boxes className="h-4 w-4" strokeWidth={1.75} />),
    permission: "inventory:view",
    group: "workspace",
  },
  {
    to: "/customers",
    label: "Customers",
    icon: icon(<Users className="h-4 w-4" strokeWidth={1.75} />),
    permission: "customers:view",
    /* Accountants work from Customer balances instead of the full customer book. */
    roles: ["OWNER", "ADMIN", "STAFF"],
    group: "workspace",
  },
  {
    to: "/expenses",
    label: "Expenses",
    icon: icon(<Receipt className="h-4 w-4" strokeWidth={1.75} />),
    permission: "expenses:view",
    group: "money",
  },
  {
    to: "/invoices",
    label: "Invoices",
    icon: icon(<FileText className="h-4 w-4" strokeWidth={1.75} />),
    permission: "invoices:view",
    group: "money",
  },
  {
    to: "/payments",
    label: "Payments",
    icon: icon(<CreditCard className="h-4 w-4" strokeWidth={1.75} />),
    permission: "payments:view",
    roles: ["ACCOUNTANT"],
    group: "money",
  },
  {
    to: "/balances",
    label: "Customer balances",
    icon: icon(<Wallet className="h-4 w-4" strokeWidth={1.75} />),
    permission: "customers:view",
    roles: ["ACCOUNTANT"],
    group: "money",
  },
  {
    to: "/reports",
    label: "Reports",
    icon: icon(<BarChart3 className="h-4 w-4" strokeWidth={1.75} />),
    permission: "reports:view",
    labels: { ACCOUNTANT: "Financial reports" },
    group: "money",
  },
  {
    to: "/staff",
    label: "Staff",
    icon: icon(<UserCog className="h-4 w-4" strokeWidth={1.75} />),
    permission: "staff:view",
    labels: { OWNER: "Staff & permissions", ADMIN: "Staff & permissions" },
    group: "manage",
  },
  {
    to: "/business",
    label: "Business settings",
    icon: icon(<Building2 className="h-4 w-4" strokeWidth={1.75} />),
    permission: "settings:manage",
    group: "manage",
  },
  {
    to: "/settings/profile",
    label: "My profile",
    icon: icon(<UserRound className="h-4 w-4" strokeWidth={1.75} />),
    roles: ["STAFF"],
    group: "account",
  },
];

const GROUP_LABELS: Record<NavGroupKey, string> = {
  workspace: "Workspace",
  money: "Money",
  manage: "Manage",
  account: "Account",
};

const GROUP_ORDER: NavGroupKey[] = ["workspace", "money", "manage", "account"];

/** The order each role expects to work in. */
const ROLE_NAV_ORDER: Record<Role, string[]> = {
  OWNER: ["/dashboard", "/sales", "/products", "/inventory", "/customers", "/expenses", "/invoices", "/reports", "/staff", "/business"],
  ADMIN: ["/dashboard", "/sales", "/products", "/inventory", "/customers", "/expenses", "/invoices", "/reports", "/staff", "/business"],
  ACCOUNTANT: ["/dashboard", "/sales", "/expenses", "/invoices", "/payments", "/balances", "/reports"],
  STAFF: ["/dashboard", "/sales", "/products", "/inventory", "/customers", "/settings/profile"],
};

export function navItemsFor(role: Role | undefined | null, permissions?: Permission[]): NavItem[] {
  if (!role) return [];
  const order = ROLE_NAV_ORDER[role] ?? [];
  const rank = (to: string) => {
    const index = order.indexOf(to);
    return index === -1 ? order.length : index;
  };
  return NAV_ITEMS.filter(
    (item) =>
      (!item.roles || item.roles.includes(role)) &&
      (!item.permission || can(role, item.permission, permissions)),
  ).sort((a, b) => rank(a.to) - rank(b.to));
}

/**
 * The same permitted sections, grouped for the sidebar. Empty groups disappear,
 * so a staff member with two permissions sees two short groups, nothing more.
 */
export function navGroupsFor(role: Role | undefined | null, permissions?: Permission[]): NavGroup[] {
  const items = navItemsFor(role, permissions);
  return GROUP_ORDER.map((key) => ({
    key,
    label: GROUP_LABELS[key],
    items: items.filter((item) => item.group === key),
  })).filter((group) => group.items.length > 0);
}

export function navLabel(item: NavItem, role: Role | undefined | null) {
  return (role ? item.labels?.[role] : undefined) ?? item.label;
}
