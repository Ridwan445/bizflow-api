import {
  mockBusinesses,
  mockCustomers,
  mockExpenses,
  mockProducts,
  mockSales,
  mockStaff,
  syncCustomerTotals,
  type StoredCustomer,
  type StoredExpense,
  type StoredProduct,
  type StoredSale,
  type StoredStaff,
} from "./mockData";

/**
 * In-memory store for the prototype. Every mock service reads and writes here,
 * so creating a sale, adjusting stock or inviting a staff member behaves like a
 * real API call for the length of the session. Nothing is persisted to disk.
 */
export const mockDb = {
  businesses: [...mockBusinesses],
  products: [...mockProducts],
  customers: [...mockCustomers],
  sales: [...mockSales],
  expenses: [...mockExpenses],
  staff: [...mockStaff],
  activeBusinessId: mockBusinesses[0].id,
};

export function activeBusinessId() {
  return mockDb.activeBusinessId;
}

export function setActiveBusiness(id: string) {
  mockDb.activeBusinessId = id;
}

export function activeBusiness() {
  return mockDb.businesses.find((business) => business.id === activeBusinessId()) ?? mockDb.businesses[0];
}

export function scopedProducts(): StoredProduct[] {
  return mockDb.products.filter((product) => product.businessId === activeBusinessId());
}

export function scopedCustomers(): StoredCustomer[] {
  return mockDb.customers.filter((customer) => customer.businessId === activeBusinessId());
}

export function scopedSales(): StoredSale[] {
  return mockDb.sales.filter((sale) => sale.businessId === activeBusinessId());
}

export function scopedExpenses(): StoredExpense[] {
  return mockDb.expenses.filter((expense) => expense.businessId === activeBusinessId());
}

export function scopedStaff(): StoredStaff[] {
  return mockDb.staff.filter((member) => member.businessId === activeBusinessId());
}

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

export function matches(value: string, query?: string) {
  if (!query) return true;
  return value.toLowerCase().includes(query.trim().toLowerCase());
}

export function makeId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

export function refreshCustomerTotals() {
  syncCustomerTotals(mockDb.sales, mockDb.customers);
}

export function withinRange(iso: string, from?: string, to?: string) {
  const date = new Date(iso).getTime();
  if (from && date < new Date(from).setHours(0, 0, 0, 0)) return false;
  if (to && date > new Date(to).setHours(23, 59, 59, 999)) return false;
  return true;
}
