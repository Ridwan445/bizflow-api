import type { Role } from "@/types";

/**
 * Frontend permission model. The Express API remains the source of truth for
 * authorization; this keeps navigation, routes and actions honest in the UI so
 * a staff member is never shown a screen their role cannot use.
 */
export type Permission =
  | "sales:view"
  | "sales:write"
  | "products:view"
  | "products:write"
  | "inventory:view"
  | "customers:view"
  | "customers:write"
  | "expenses:view"
  | "expenses:write"
  | "invoices:view"
  | "invoices:write"
  | "reports:view"
  | "staff:view"
  | "staff:manage"
  | "settings:manage";

const OWNER_PERMISSIONS: Permission[] = [
  "sales:view",
  "sales:write",
  "products:view",
  "products:write",
  "inventory:view",
  "customers:view",
  "customers:write",
  "expenses:view",
  "expenses:write",
  "invoices:view",
  "invoices:write",
  "reports:view",
  "staff:view",
  "staff:manage",
  "settings:manage",
];

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  OWNER: OWNER_PERMISSIONS,
  // Administrators run day-to-day operations; the owner keeps business settings.
  ADMIN: OWNER_PERMISSIONS.filter((permission) => permission !== "settings:manage"),
  // Accountants work on money: sales records, expenses, invoices and reports.
  ACCOUNTANT: [
    "sales:view",
    "sales:write",
    "customers:view",
    "customers:write",
    "expenses:view",
    "expenses:write",
    "invoices:view",
    "invoices:write",
    "reports:view",
    "products:view",
    "inventory:view",
  ],
  // Staff see only what they need at the counter.
  STAFF: ["sales:view", "sales:write", "products:view", "inventory:view", "customers:view", "customers:write"],
};

export function can(role: Role | undefined | null, permission: Permission) {
  if (!role) return false;
  return ROLE_PERMISSIONS[role].includes(permission);
}

/** The first page a role is allowed to open, used after sign-in and on redirects. */
export function roleHomePath(role: Role | undefined | null) {
  if (can(role, "sales:view")) return "/dashboard";
  if (can(role, "products:view")) return "/products";
  return "/settings";
}
