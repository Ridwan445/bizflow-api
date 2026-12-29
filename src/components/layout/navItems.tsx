import type { ReactNode } from "react";
import {
  BarChart3,
  Boxes,
  LayoutDashboard,
  Package,
  Receipt,
  Settings,
  ShoppingCart,
  UserCog,
  Users,
  Wallet,
} from "lucide-react";
import type { Role } from "@/types";

export interface NavItem {
  to: string;
  label: string;
  icon: ReactNode;
  roles: Role[];
  end?: boolean;
}

const ALL: Role[] = ["OWNER", "ADMIN", "ACCOUNTANT", "STAFF"];

export const NAV_ITEMS: NavItem[] = [
  { to: "/dashboard", label: "Dashboard", icon: <LayoutDashboard className="h-[18px] w-[18px]" />, roles: ALL, end: true },
  { to: "/sales", label: "Sales", icon: <ShoppingCart className="h-[18px] w-[18px]" />, roles: ALL },
  { to: "/products", label: "Products", icon: <Package className="h-[18px] w-[18px]" />, roles: ["OWNER", "ADMIN", "STAFF"] },
  { to: "/inventory", label: "Inventory", icon: <Boxes className="h-[18px] w-[18px]" />, roles: ["OWNER", "ADMIN", "STAFF"] },
  { to: "/customers", label: "Customers", icon: <Users className="h-[18px] w-[18px]" />, roles: ["OWNER", "ADMIN", "STAFF"] },
  { to: "/expenses", label: "Expenses", icon: <Wallet className="h-[18px] w-[18px]" />, roles: ["OWNER", "ADMIN", "ACCOUNTANT"] },
  { to: "/staff", label: "Staff", icon: <UserCog className="h-[18px] w-[18px]" />, roles: ["OWNER", "ADMIN"] },
  { to: "/reports", label: "Reports", icon: <BarChart3 className="h-[18px] w-[18px]" />, roles: ["OWNER", "ADMIN", "ACCOUNTANT"] },
  { to: "/settings", label: "Settings", icon: <Settings className="h-[18px] w-[18px]" />, roles: ALL },
];

export const QUICK_LINKS = [
  { to: "/sales/new", label: "New sale", icon: <Receipt className="h-4 w-4" /> },
  { to: "/products/new", label: "Add product", icon: <Package className="h-4 w-4" /> },
  { to: "/customers/new", label: "Add customer", icon: <Users className="h-4 w-4" /> },
];
