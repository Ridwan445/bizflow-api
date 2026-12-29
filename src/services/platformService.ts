import type {
  BusinessStatus,
  PlatformBusiness,
  PlatformOverview,
  PlatformTotals,
  RecentTransaction,
} from "@/types";
import { USE_MOCK_API, api, mockLatency } from "./api";
import { mockDb } from "./mockDb";
import { platformBusinessSeeds } from "./platformData";

const DAY = 24 * 60 * 60 * 1000;

/** Session copy so status changes made in the console stick until reload. */
const platformBusinesses: PlatformBusiness[] = platformBusinessSeeds.map((row) => ({ ...row }));

/** Businesses that also exist in the mock workspace report live figures. */
function withWorkspaceMetrics(row: PlatformBusiness): PlatformBusiness {
  if (!mockDb.businesses.some((business) => business.id === row.id)) return row;

  const since = Date.now() - DAY * 30;
  const isRecent = (iso: string) => new Date(iso).getTime() >= since;
  const sales = mockDb.sales.filter((sale) => sale.businessId === row.id && isRecent(sale.createdAt));

  return {
    ...row,
    revenue: sales.reduce((sum, sale) => sum + sale.total, 0),
    orderCount: sales.length,
    expenses: mockDb.expenses
      .filter((expense) => expense.businessId === row.id && isRecent(expense.date))
      .reduce((sum, expense) => sum + expense.amount, 0),
    customerCount: mockDb.customers.filter((customer) => customer.businessId === row.id).length,
    productCount: mockDb.products.filter((product) => product.businessId === row.id).length,
    memberCount: mockDb.staff.filter((member) => member.businessId === row.id).length,
    lastActiveAt: new Date().toISOString(),
  };
}

function allRows() {
  return platformBusinesses.map(withWorkspaceMetrics);
}

function totalsFor(rows: PlatformBusiness[]): PlatformTotals {
  const since = Date.now() - DAY * 30;
  const count = (status: BusinessStatus) => rows.filter((row) => row.status === status).length;

  return {
    businesses: rows.length,
    active: count("ACTIVE"),
    trial: count("TRIAL"),
    suspended: count("SUSPENDED"),
    revenue: rows.reduce((sum, row) => sum + row.revenue, 0),
    expenses: rows.reduce((sum, row) => sum + row.expenses, 0),
    orders: rows.reduce((sum, row) => sum + row.orderCount, 0),
    customers: rows.reduce((sum, row) => sum + row.customerCount, 0),
    members: rows.reduce((sum, row) => sum + row.memberCount, 0),
    newThisMonth: rows.filter((row) => new Date(row.createdAt).getTime() >= since).length,
  };
}

export interface PlatformBusinessDetail {
  business: PlatformBusiness;
  recentSales: RecentTransaction[];
}

/**
 * Read model for the super admin console. It mirrors the endpoints the Express
 * API will expose under /admin, so the console only needs its base URL.
 */
export const platformService = {
  async overview(): Promise<PlatformOverview> {
    if (!USE_MOCK_API) return api.get<PlatformOverview>("/admin/overview");
    await mockLatency(340);

    const rows = allRows();
    const byRevenue = [...rows].sort((a, b) => b.revenue - a.revenue);
    return {
      totals: totalsFor(rows),
      businesses: byRevenue,
      recentSignups: [...rows]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 4),
    };
  },

  async list(): Promise<PlatformBusiness[]> {
    if (!USE_MOCK_API) return api.get<PlatformBusiness[]>("/admin/businesses");
    await mockLatency(280);
    return allRows().sort((a, b) => b.revenue - a.revenue);
  },

  async get(id: string): Promise<PlatformBusinessDetail> {
    if (!USE_MOCK_API) return api.get<PlatformBusinessDetail>(`/admin/businesses/${id}`);
    await mockLatency(260);

    const business = allRows().find((row) => row.id === id);
    if (!business) throw new Error("This business could not be found on the platform.");

    const recentSales: RecentTransaction[] = mockDb.sales
      .filter((sale) => sale.businessId === id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5)
      .map((sale) => ({
        id: sale.id,
        reference: sale.reference,
        customerName: sale.customerName,
        amount: sale.total,
        status: sale.status,
        date: sale.createdAt,
      }));

    return { business, recentSales };
  },

  async setStatus(id: string, status: BusinessStatus): Promise<PlatformBusiness> {
    if (!USE_MOCK_API) return api.patch<PlatformBusiness>(`/admin/businesses/${id}/status`, { status });
    await mockLatency(420);

    const row = platformBusinesses.find((business) => business.id === id);
    if (!row) throw new Error("This business could not be found on the platform.");
    row.status = status;
    return withWorkspaceMetrics(row);
  },
};
