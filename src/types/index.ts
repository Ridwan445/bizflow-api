/** Shared domain types. These mirror the shapes the Express/Sequelize API is expected to return. */

export type Role = "OWNER" | "ADMIN" | "ACCOUNTANT" | "STAFF";

export const ROLE_LABELS: Record<Role, string> = {
  OWNER: "Owner",
  ADMIN: "Admin",
  ACCOUNTANT: "Accountant",
  STAFF: "Staff",
};

/**
 * A frontend capability. Role defaults live in `utils/permissions.ts`, and a
 * membership may carry its own list when the owner tailors access. The Express
 * API stays the real authorization boundary.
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
  | "payments:view"
  | "reports:view"
  | "staff:view"
  | "staff:manage"
  | "settings:manage";

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  businessId: string;
  avatarUrl?: string;
  createdAt: string;
  /** Platform operator: oversees every business in the super admin console. */
  isSuperAdmin?: boolean;
}

export interface AuthSession {
  token: string;
  user: User;
}

export interface Business {
  id: string;
  name: string;
  type: string;
  /** The signed-in user's role in this business (their membership). */
  role: Role;
  /** Explicit permissions for this membership; omitted means the role defaults. */
  permissions?: Permission[];
  email: string;
  phone: string;
  website?: string;
  address: string;
  city: string;
  state: string;
  country: string;
  currency: string;
  taxId?: string;
  memberCount: number;
}

export type StockStatus = "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  description: string;
  costPrice: number;
  sellingPrice: number;
  quantity: number;
  reorderLevel: number;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  notes?: string;
  createdAt: string;
  totalSpent: number;
  outstanding: number;
  orders: number;
  lastPurchaseAt?: string;
}

export type PaymentStatus = "PAID" | "PARTIAL" | "UNPAID";
export type PaymentMethod = "Cash" | "Transfer" | "Card" | "POS";

export interface SaleItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface Sale {
  id: string;
  reference: string;
  customerId: string;
  customerName: string;
  items: SaleItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  amountPaid: number;
  paymentMethod: PaymentMethod;
  status: PaymentStatus;
  createdAt: string;
  createdBy: string;
  note?: string;
}

export interface Expense {
  id: string;
  reference: string;
  title: string;
  category: string;
  amount: number;
  date: string;
  paymentMethod: PaymentMethod;
  vendor: string;
  description?: string;
  recordedBy: string;
}

export type StaffStatus = "ACTIVE" | "INVITED" | "SUSPENDED";

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  /** Permissions the owner assigned; omitted means the role defaults apply. */
  permissions?: Permission[];
  status: StaffStatus;
  joinedAt: string;
  lastActive?: string;
  /** Only present while an invitation is still waiting to be accepted. */
  inviteToken?: string;
}

/* ------------------------------------------------------------------ */
/* Invoices                                                            */
/* ------------------------------------------------------------------ */

export type InvoiceStatus = "DRAFT" | "SENT" | "PARTIAL" | "PAID" | "OVERDUE" | "CANCELLED";

export const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = {
  DRAFT: "Draft",
  SENT: "Sent",
  PARTIAL: "Part paid",
  PAID: "Paid",
  OVERDUE: "Overdue",
  CANCELLED: "Cancelled",
};

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface Invoice {
  id: string;
  number: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerAddress: string;
  issueDate: string;
  dueDate: string;
  items: InvoiceItem[];
  subtotal: number;
  discount: number;
  taxRate: number;
  tax: number;
  total: number;
  amountPaid: number;
  status: InvoiceStatus;
  notes?: string;
  createdAt: string;
  createdBy: string;
}

/* ------------------------------------------------------------------ */
/* Shared list + dashboard shapes                                      */
/* ------------------------------------------------------------------ */

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface DashboardStats {
  /** Number of sales in the selected period. */
  sales: number;
  revenue: number;
  expenses: number;
  profit: number;
  products: number;
  lowStock: number;
  outstanding: number;
  customers: number;
}

export interface SeriesPoint {
  label: string;
  revenue: number;
  orders: number;
  expenses: number;
}

export interface RecentTransaction {
  id: string;
  reference: string;
  customerName: string;
  amount: number;
  status: PaymentStatus;
  date: string;
}

/* ------------------------------------------------------------------ */
/* Activity trail (business workspace and platform)                    */
/* ------------------------------------------------------------------ */

export type ActivityType =
  | "SALE"
  | "PAYMENT"
  | "PRODUCT"
  | "STOCK"
  | "CUSTOMER"
  | "EXPENSE"
  | "INVOICE"
  | "STAFF"
  | "BUSINESS"
  | "PLATFORM";

export interface ActivityEvent {
  id: string;
  /** The business the event belongs to, or null for a platform-wide event. */
  businessId: string | null;
  businessName?: string;
  type: ActivityType;
  title: string;
  description?: string;
  actor: string;
  at: string;
}

/* ------------------------------------------------------------------ */
/* Platform (super admin)                                              */
/* ------------------------------------------------------------------ */

export type BusinessStatus = "ACTIVE" | "TRIAL" | "SUSPENDED";
export type AccountStatus = "ACTIVE" | "SUSPENDED";
export type PlanName = "Starter" | "Growth" | "Scale";

/** A tenant as the super admin sees it — every business on the platform. */
export interface PlatformBusiness {
  id: string;
  name: string;
  type: string;
  ownerName: string;
  ownerEmail: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  country: string;
  currency: string;
  status: BusinessStatus;
  plan: PlanName;
  memberCount: number;
  productCount: number;
  customerCount: number;
  orderCount: number;
  /** Revenue recorded in the last 30 days. */
  revenue: number;
  /** Expenses recorded in the last 30 days. */
  expenses: number;
  createdAt: string;
  lastActiveAt: string;
}

/** A person with a BizFlow account, as the super admin sees them. */
export interface PlatformUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  status: AccountStatus;
  isSuperAdmin: boolean;
  businesses: { id: string; name: string; role: Role }[];
  createdAt: string;
  lastActiveAt: string;
}

export interface PlatformTotals {
  users: number;
  businesses: number;
  active: number;
  trial: number;
  suspended: number;
  revenue: number;
  expenses: number;
  orders: number;
  customers: number;
  members: number;
  newThisMonth: number;
}

export interface PlatformOverview {
  totals: PlatformTotals;
  businesses: PlatformBusiness[];
  recentSignups: PlatformBusiness[];
  recentActivity: ActivityEvent[];
}

export interface PlatformSettings {
  supportEmail: string;
  allowNewRegistrations: boolean;
  requireEmailVerification: boolean;
  trialLengthDays: number;
  maintenanceMode: boolean;
}
