import type { ReactNode } from "react";
import {
  BarChart3,
  Boxes,
  Building2,
  FileText,
  LayoutDashboard,
  Package,
  Receipt,
  Settings,
  ShoppingCart,
  UserCog,
  Users,
  Wallet,
} from "lucide-react";
import type { Permission } from "@/utils/permissions";

export interface NavItem {
  to: string;
  label: string;
  icon: ReactNode;
  permission: Permission;
  end?: boolean;
}

/** One place decides what each role sees; the API enforces the same rules. */
export const NAV_ITEMS: NavItem[] = [
  { to: "/dashboard", label: "Overview", icon: <LayoutDashboard className="h-[18px] w-[18px]" />, permission: "sales:view", end: true },
  { to: "/sales", label: "Sales", icon: <ShoppingCart className="h-[18px] w-[18px]" />, permission: "sales:view" },
  { to: "/products", label: "Products", icon: <Package className="h-[18px] w-[18px]" />, permission: "products:view" },
  { to: "/inventory", label: "Inventory", icon: <Boxes className="h-[18px] w-[18px]" />, permission: "inventory:view" },
  { to: "/customers", label: "Customers", icon: <Users className="h-[18px] w-[18px]" />, permission: "customers:view" },
  { to: "/expenses", label: "Expenses", icon: <Wallet className="h-[18px] w-[18px]" />, permission: "expenses:view" },
  { to: "/invoices", label: "Invoices", icon: <FileText className="h-[18px] w-[18px]" />, permission: "invoices:view" },
  { to: "/reports", label: "Reports", icon: <BarChart3 className="h-[18px] w-[18px]" />, permission: "reports:view" },
  { to: "/staff", label: "Staff", icon: <UserCog className="h-[18px] w-[18px]" />, permission: "staff:view" },
  { to: "/business", label: "Business settings", icon: <Building2 className="h-[18px] w-[18px]" />, permission: "settings:manage" },
];

export const ACCOUNT_ITEM = {
  to: "/settings",
  label: "Account settings",
  icon: <Settings className="h-[18px] w-[18px]" />,
};

export const QUICK_LINKS = [
  { to: "/sales/new", label: "New sale", icon: <Receipt className="h-4 w-4" /> },
  { to: "/products/new", label: "Add product", icon: <Package className="h-4 w-4" /> },
  { to: "/customers/new", label: "Add customer", icon: <Users className="h-4 w-4" /> },
];
