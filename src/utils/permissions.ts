import type { Permission, Role } from "@/types";

/**
 * Frontend permission model. The Express API remains the source of truth for
 * authorization; this keeps navigation, routes and actions honest in the UI so
 * a staff member is never shown a screen their role cannot use.
 *
 * A membership can carry its own permission list (the owner tailors access per
 * person). When it does not, the role defaults below apply.
 */
export type { Permission };

const ALL_PERMISSIONS: Permission[] = [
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
  "payments:view",
  "reports:view",
  "staff:view",
  "staff:manage",
  "settings:manage",
];

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  // The owner runs the whole business, including settings and financial reports.
  OWNER: ALL_PERMISSIONS,
  // Administrators run day-to-day operations. Financial reports and business
  // settings are not granted automatically — the owner can add them per person.
  ADMIN: ALL_PERMISSIONS.filter(
    (permission) => permission !== "settings:manage" && permission !== "reports:view",
  ),
  // Accountants work on money: sales records, expenses, invoices, payments and reports.
  ACCOUNTANT: [
    "sales:view",
    "customers:view",
    "expenses:view",
    "expenses:write",
    "invoices:view",
    "invoices:write",
    "payments:view",
    "reports:view",
  ],
  // Staff see only what they need at the counter.
  STAFF: ["sales:view", "sales:write", "products:view", "inventory:view", "customers:view", "customers:write"],
};

export function permissionsForRole(role: Role): Permission[] {
  return [...ROLE_PERMISSIONS[role]];
}

/** The permissions that actually apply: the membership's own list, or the role defaults. */
export function effectivePermissions(role: Role | undefined | null, permissions?: Permission[]): Permission[] {
  if (permissions) return permissions;
  return role ? ROLE_PERMISSIONS[role] : [];
}

export function can(role: Role | undefined | null, permission: Permission, permissions?: Permission[]) {
  if (!role) return false;
  return effectivePermissions(role, permissions).includes(permission);
}

export interface PermissionOption {
  key: Permission;
  label: string;
}

export interface PermissionGroup {
  key: string;
  label: string;
  description: string;
  permissions: PermissionOption[];
}

/** Used by the staff invitation and member screens to explain and assign access. */
export const PERMISSION_GROUPS: PermissionGroup[] = [
  {
    key: "sales",
    label: "Sales",
    description: "Record sales and take payments at the counter.",
    permissions: [
      { key: "sales:view", label: "View sales and receipts" },
      { key: "sales:write", label: "Record sales and payments" },
    ],
  },
  {
    key: "products",
    label: "Products & stock",
    description: "The catalogue and what is on the shelves.",
    permissions: [
      { key: "products:view", label: "View products" },
      { key: "products:write", label: "Add and edit products" },
      { key: "inventory:view", label: "View stock levels" },
    ],
  },
  {
    key: "customers",
    label: "Customers",
    description: "Customer records and balances.",
    permissions: [
      { key: "customers:view", label: "View customers" },
      { key: "customers:write", label: "Add and edit customers" },
    ],
  },
  {
    key: "finance",
    label: "Money",
    description: "Expenses, invoices, payments and financial reports.",
    permissions: [
      { key: "expenses:view", label: "View expenses" },
      { key: "expenses:write", label: "Record expenses" },
      { key: "invoices:view", label: "View invoices" },
      { key: "invoices:write", label: "Create invoices and record payments" },
      { key: "payments:view", label: "View payments and customer balances" },
      { key: "reports:view", label: "View financial reports" },
    ],
  },
  {
    key: "team",
    label: "Team & settings",
    description: "Managing people and the business itself.",
    permissions: [
      { key: "staff:view", label: "View the team" },
      { key: "staff:manage", label: "Invite, edit and remove team members" },
      { key: "settings:manage", label: "Change business settings" },
    ],
  },
];

export function permissionLabel(permission: Permission): string {
  for (const group of PERMISSION_GROUPS) {
    const match = group.permissions.find((option) => option.key === permission);
    if (match) return match.label;
  }
  return permission;
}
