/** Shared domain types. These mirror the shapes the Express/Sequelize API is expected to return. */

export type Role = "OWNER" | "ADMIN" | "ACCOUNTANT" | "STAFF";

export const ROLE_LABELS: Record<Role, string> = {
  OWNER: "Owner",
  ADMIN: "Admin",
  ACCOUNTANT: "Accountant",
  STAFF: "Staff",
};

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
  role: Role;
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

export type ExpenseStatus = "PAID" | "PENDING";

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
  status: StaffStatus;
  joinedAt: string;
  lastActive?: string;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface DashboardStats {
  revenue: number;
  revenueChange: number;
  orders: number;
  ordersChange: number;
  expenses: number;
  expensesChange: number;
  products: number;
  lowStock: number;
  outstandingDebt: number;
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
/* Platform (super admin)                                              */
/* ------------------------------------------------------------------ */

export type BusinessStatus = "ACTIVE" | "TRIAL" | "SUSPENDED";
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

export interface PlatformTotals {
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
}
