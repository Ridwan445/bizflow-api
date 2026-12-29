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
}

/**
 * One list of sections for every role. The role decides which ones appear, what
 * they are called and in which order — the product itself is shared.
 */
export const NAV_ITEMS: NavItem[] = [
  {
    to: "/dashboard",
    label: "Overview",
    icon: <LayoutDashboard className="h-[18px] w-[18px]" />,
    permission: "sales:view",
    end: true,
    labels: { STAFF: "My dashboard" },
  },
  {
    to: "/sales",
    label: "Sales",
    icon: <ShoppingCart className="h-[18px] w-[18px]" />,
    permission: "sales:view",
    labels: { STAFF: "Sales / POS", ACCOUNTANT: "Sales records" },
  },
  { to: "/products", label: "Products", icon: <Package className="h-[18px] w-[18px]" />, permission: "products:view" },
  { to: "/inventory", label: "Inventory", icon: <Boxes className="h-[18px] w-[18px]" />, permission: "inventory:view" },
  {
    to: "/customers",
    label: "Customers",
    icon: <Users className="h-[18px] w-[18px]" />,
    permission: "customers:view",
    /* Accountants work from Customer balances instead of the full customer book. */
    roles: ["OWNER", "ADMIN", "STAFF"],
  },
  { to: "/expenses", label: "Expenses", icon: <Receipt className="h-[18px] w-[18px]" />, permission: "expenses:view" },
  { to: "/invoices", label: "Invoices", icon: <FileText className="h-[18px] w-[18px]" />, permission: "invoices:view" },
  {
    to: "/payments",
    label: "Payments",
    icon: <CreditCard className="h-[18px] w-[18px]" />,
    permission: "payments:view",
    roles: ["ACCOUNTANT"],
  },
  {
    to: "/balances",
    label: "Customer balances",
    icon: <Wallet className="h-[18px] w-[18px]" />,
    permission: "customers:view",
    roles: ["ACCOUNTANT"],
  },
  {
    to: "/reports",
    label: "Reports",
    icon: <BarChart3 className="h-[18px] w-[18px]" />,
    permission: "reports:view",
    labels: { ACCOUNTANT: "Financial reports" },
  },
  { to: "/staff", label: "Staff management", icon: <UserCog className="h-[18px] w-[18px]" />, permission: "staff:view" },
  { to: "/business", label: "Business settings", icon: <Building2 className="h-[18px] w-[18px]" />, permission: "settings:manage" },
  {
    to: "/settings/profile",
    label: "My profile",
    icon: <UserRound className="h-[18px] w-[18px]" />,
    roles: ["STAFF"],
  },
];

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

export function navLabel(item: NavItem, role: Role | undefined | null) {
  return (role ? item.labels?.[role] : undefined) ?? item.label;
}
