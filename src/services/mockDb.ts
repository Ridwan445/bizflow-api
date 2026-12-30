import type {
  AccountStatus,
  ActivityEvent,
  ActivityType,
  Business,
  BusinessStatus,
  Customer,
  Expense,
  Invoice,
  PaymentStatus,
  Permission,
  PlanName,
  PlatformSettings,
  Product,
  Role,
  Sale,
  StaffMember,
} from "@/types";
import { SUPER_ADMIN_ACCOUNT } from "./platformData";

export type StoredProduct = Product & { businessId: string };
export type StoredCustomer = Customer & { businessId: string };
export type StoredSale = Sale & { businessId: string };
export type StoredExpense = Expense & { businessId: string };
export type StoredStaff = StaffMember & { businessId: string };
export type StoredInvoice = Invoice & { businessId: string };

/** The role an account holds inside one business. */
export interface Membership {
  businessId: string;
  role: Role;
  /** Permissions the owner tailored for this person; omitted means role defaults. */
  permissions?: Permission[];
}

/**
 * A person with a BizFlow account. `password` exists only because the Express
 * API is not connected yet — the real backend hashes and verifies credentials.
 */
export interface Account {
  id: string;
  name: string;
  email: string;
  phone?: string;
  password: string;
  memberships: Membership[];
  status: AccountStatus;
  isSuperAdmin: boolean;
  createdAt: string;
  lastActiveAt: string;
}

export interface StoredBusiness extends Business {
  ownerName: string;
  ownerEmail: string;
  status: BusinessStatus;
  plan: PlanName;
  createdAt: string;
  lastActiveAt: string;
}

interface MockDatabase {
  accounts: Account[];
  businesses: StoredBusiness[];
  products: StoredProduct[];
  customers: StoredCustomer[];
  sales: StoredSale[];
  expenses: StoredExpense[];
  staff: StoredStaff[];
  invoices: StoredInvoice[];
  activity: ActivityEvent[];
  settings: PlatformSettings;
  /** Empty string means the account has no active business yet. */
  activeBusinessId: string;
  currentAccountId: string | null;
}

const STORAGE_KEY = "bizflow.workspace.v2";

export const DEFAULT_PLATFORM_SETTINGS: PlatformSettings = {
  supportEmail: "support@bizflow.app",
  allowNewRegistrations: true,
  requireEmailVerification: false,
  trialLengthDays: 14,
  maintenanceMode: false,
};

/**
 * A workspace starts empty — every product, sale, customer and expense here was
 * created by someone using the app. Nothing is preloaded and nothing pretends
 * the Express API has answered.
 */
function emptyDatabase(): MockDatabase {
  return {
    accounts: [{ ...SUPER_ADMIN_ACCOUNT, memberships: [] }],
    businesses: [],
    products: [],
    customers: [],
    sales: [],
    expenses: [],
    staff: [],
    invoices: [],
    activity: [],
    settings: { ...DEFAULT_PLATFORM_SETTINGS },
    activeBusinessId: "",
    currentAccountId: null,
  };
}

function loadDatabase(): MockDatabase {
  if (typeof localStorage === "undefined") return emptyDatabase();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyDatabase();
    const parsed = JSON.parse(raw) as Partial<MockDatabase>;
    return {
      ...emptyDatabase(),
      ...parsed,
      settings: { ...DEFAULT_PLATFORM_SETTINGS, ...(parsed.settings ?? {}) },
    };
  } catch {
    return emptyDatabase();
  }
}

export const mockDb: MockDatabase = loadDatabase();

/** Writes the whole workspace back to the browser so a reload keeps its records. */
export function persist() {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mockDb));
  } catch {
    /* storage full or unavailable: the session keeps working in memory */
  }
}

/** The platform operator account always exists, even on a brand-new workspace. */
export function ensurePlatformAccount() {
  if (mockDb.accounts.some((account) => account.isSuperAdmin)) return;
  mockDb.accounts.unshift({ ...SUPER_ADMIN_ACCOUNT, memberships: [] });
  persist();
}

ensurePlatformAccount();

export function nowIso() {
  return new Date().toISOString();
}

/* ------------------------------------------------------------------ */
/* Session                                                             */
/* ------------------------------------------------------------------ */

export function setCurrentAccount(id: string | null) {
  mockDb.currentAccountId = id;
  persist();
}

export function currentAccount(): Account | null {
  if (!mockDb.currentAccountId) return null;
  return mockDb.accounts.find((account) => account.id === mockDb.currentAccountId) ?? null;
}

export function currentAccountName() {
  return currentAccount()?.name ?? "Team member";
}

export function findAccountByEmail(email: string) {
  const needle = email.trim().toLowerCase();
  return mockDb.accounts.find((account) => account.email.toLowerCase() === needle) ?? null;
}

/* ------------------------------------------------------------------ */
/* Active business                                                     */
/* ------------------------------------------------------------------ */

export function activeBusinessId(): string {
  return mockDb.activeBusinessId;
}

export function setActiveBusiness(id: string) {
  mockDb.activeBusinessId = id;
  persist();
}

export function activeBusiness(): StoredBusiness | null {
  const id = activeBusinessId();
  if (!id) return null;
  return mockDb.businesses.find((business) => business.id === id) ?? null;
}

/** Businesses the signed-in account belongs to, with their role in each. */
export function businessesForAccount(account: Account | null): Business[] {
  if (!account) return [];
  return account.memberships
    .map((membership): Business | null => {
      const business = mockDb.businesses.find((row) => row.id === membership.businessId);
      if (!business) return null;
      return { ...business, role: membership.role, permissions: membership.permissions };
    })
    .filter((business): business is Business => business !== null);
}

function scoped<T extends { businessId: string }>(rows: T[]): T[] {
  const id = activeBusinessId();
  if (!id) return [];
  return rows.filter((row) => row.businessId === id);
}

export const scopedProducts = () => scoped(mockDb.products);
export const scopedCustomers = () => scoped(mockDb.customers);
export const scopedSales = () => scoped(mockDb.sales);
export const scopedExpenses = () => scoped(mockDb.expenses);
export const scopedStaff = () => scoped(mockDb.staff);
export const scopedInvoices = () => scoped(mockDb.invoices);

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

export function paginate<T>(items: T[], page = 1, pageSize = 10) {
  const safePage = Math.max(1, page);
  const start = (safePage - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    total: items.length,
    page: safePage,
    pageSize,
  };
}

export function matches(value: string | undefined, query?: string) {
  if (!query) return true;
  return (value ?? "").toLowerCase().includes(query.trim().toLowerCase());
}

export function makeId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

export function withinRange(iso: string, from?: string, to?: string) {
  const date = new Date(iso).getTime();
  if (from && date < new Date(from).setHours(0, 0, 0, 0)) return false;
  if (to && date > new Date(to).setHours(23, 59, 59, 999)) return false;
  return true;
}

/** Customer totals are always derived from their sales, never stored twice. */
export function refreshCustomerTotals() {
  for (const customer of mockDb.customers) {
    const mine = mockDb.sales.filter((sale) => sale.customerId === customer.id);
    customer.orders = mine.length;
    customer.totalSpent = mine.reduce((sum, sale) => sum + sale.total, 0);
    customer.outstanding = mine.reduce(
      (sum, sale) => sum + Math.max(sale.total - sale.amountPaid, 0),
      0,
    );
    customer.lastPurchaseAt = mine
      .map((sale) => sale.createdAt)
      .sort()
      .at(-1);
  }
  persist();
}

export function saleStatus(total: number, amountPaid: number): PaymentStatus {
  if (amountPaid >= total) return "PAID";
  return amountPaid > 0 ? "PARTIAL" : "UNPAID";
}

/* ------------------------------------------------------------------ */
/* Activity trail                                                      */
/* ------------------------------------------------------------------ */

interface ActivityInput {
  type: ActivityType;
  title: string;
  description?: string;
  actor?: string;
  /** Defaults to the active business; pass null for a platform-wide event. */
  businessId?: string | null;
}

export function logActivity({ type, title, description, actor, businessId }: ActivityInput) {
  const targetId = businessId === undefined ? activeBusinessId() : businessId;
  const business = targetId ? mockDb.businesses.find((row) => row.id === targetId) : null;

  mockDb.activity.unshift({
    id: makeId("act"),
    businessId: targetId ?? null,
    businessName: business?.name,
    type,
    title,
    description,
    actor: actor ?? currentAccountName(),
    at: nowIso(),
  });
  mockDb.activity = mockDb.activity.slice(0, 400);
  persist();
}

export function businessActivity(limit = 8) {
  const id = activeBusinessId();
  if (!id) return [];
  return mockDb.activity.filter((event) => event.businessId === id).slice(0, limit);
}

export function platformActivity(limit = 40) {
  return mockDb.activity.slice(0, limit);
}
