import type {
  AccountStatus,
  ActivityEvent,
  BusinessStatus,
  PlatformBusiness,
  PlatformOverview,
  PlatformSettings,
  PlatformTotals,
  PlatformUser,
  RecentTransaction,
} from "@/types";
import { USE_MOCK_API, api, mockLatency } from "./api";
import { type Account, type StoredBusiness, logActivity, mockDb, persist } from "./mockDb";

const DAY = 24 * 60 * 60 * 1000;

function since(days: number) {
  return Date.now() - DAY * days;
}

function toPlatformBusiness(business: StoredBusiness): PlatformBusiness {
  const recent = since(30);
  const isRecent = (iso: string) => new Date(iso).getTime() >= recent;
  const sales = mockDb.sales.filter((sale) => sale.businessId === business.id && isRecent(sale.createdAt));

  return {
    id: business.id,
    name: business.name,
    type: business.type,
    ownerName: business.ownerName,
    ownerEmail: business.ownerEmail,
    email: business.email,
    phone: business.phone,
    city: business.city,
    state: business.state,
    country: business.country,
    currency: business.currency,
    status: business.status,
    plan: business.plan,
    memberCount: mockDb.staff.filter((member) => member.businessId === business.id).length + 1,
    productCount: mockDb.products.filter((product) => product.businessId === business.id).length,
    customerCount: mockDb.customers.filter((customer) => customer.businessId === business.id).length,
    orderCount: sales.length,
    revenue: sales.reduce((sum, sale) => sum + sale.total, 0),
    expenses: mockDb.expenses
      .filter((expense) => expense.businessId === business.id && isRecent(expense.date))
      .reduce((sum, expense) => sum + expense.amount, 0),
    createdAt: business.createdAt,
    lastActiveAt: business.lastActiveAt,
  };
}

function toPlatformUser(account: Account): PlatformUser {
  return {
    id: account.id,
    name: account.name,
    email: account.email,
    phone: account.phone,
    status: account.status,
    isSuperAdmin: account.isSuperAdmin,
    businesses: account.memberships
      .map((membership) => {
        const business = mockDb.businesses.find((row) => row.id === membership.businessId);
        return business ? { id: business.id, name: business.name, role: membership.role } : null;
      })
      .filter((row): row is { id: string; name: string; role: PlatformUser["businesses"][number]["role"] } => row !== null),
    createdAt: account.createdAt,
    lastActiveAt: account.lastActiveAt,
  };
}

function allBusinesses() {
  return mockDb.businesses.map(toPlatformBusiness).sort((a, b) => b.revenue - a.revenue);
}

function totalsFor(rows: PlatformBusiness[]): PlatformTotals {
  const count = (status: BusinessStatus) => rows.filter((row) => row.status === status).length;
  const monthStart = since(30);

  return {
    users: mockDb.accounts.length,
    businesses: rows.length,
    active: count("ACTIVE"),
    trial: count("TRIAL"),
    suspended: count("SUSPENDED"),
    revenue: rows.reduce((sum, row) => sum + row.revenue, 0),
    expenses: rows.reduce((sum, row) => sum + row.expenses, 0),
    orders: rows.reduce((sum, row) => sum + row.orderCount, 0),
    customers: rows.reduce((sum, row) => sum + row.customerCount, 0),
    members: mockDb.accounts.length,
    newThisMonth: rows.filter((row) => new Date(row.createdAt).getTime() >= monthStart).length,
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
    await mockLatency(320);

    const rows = allBusinesses();
    return {
      totals: totalsFor(rows),
      businesses: rows,
      recentSignups: [...rows]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5),
      recentActivity: mockDb.activity.slice(0, 8),
    };
  },

  async list(): Promise<PlatformBusiness[]> {
    if (!USE_MOCK_API) return api.get<PlatformBusiness[]>("/admin/businesses");
    await mockLatency(260);
    return allBusinesses();
  },

  async get(id: string): Promise<PlatformBusinessDetail> {
    if (!USE_MOCK_API) return api.get<PlatformBusinessDetail>(`/admin/businesses/${id}`);
    await mockLatency(240);

    const business = allBusinesses().find((row) => row.id === id);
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
    await mockLatency(400);

    const business = mockDb.businesses.find((row) => row.id === id);
    if (!business) throw new Error("This business could not be found on the platform.");
    business.status = status;
    logActivity({
      type: "PLATFORM",
      title:
        status === "SUSPENDED"
          ? `${business.name} was suspended`
          : `${business.name} was set to ${status.toLowerCase()}`,
      description: `Platform access changed by the super admin.`,
      businessId: business.id,
    });
    persist();
    return toPlatformBusiness(business);
  },

  async users(): Promise<PlatformUser[]> {
    if (!USE_MOCK_API) return api.get<PlatformUser[]>("/admin/users");
    await mockLatency(240);
    return mockDb.accounts
      .map(toPlatformUser)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  async user(id: string): Promise<PlatformUser> {
    if (!USE_MOCK_API) return api.get<PlatformUser>(`/admin/users/${id}`);
    await mockLatency(200);
    const account = mockDb.accounts.find((row) => row.id === id);
    if (!account) throw new Error("This account could not be found on the platform.");
    return toPlatformUser(account);
  },

  async setUserStatus(id: string, status: AccountStatus): Promise<PlatformUser> {
    if (!USE_MOCK_API) return api.patch<PlatformUser>(`/admin/users/${id}/status`, { status });
    await mockLatency(380);

    const account = mockDb.accounts.find((row) => row.id === id);
    if (!account) throw new Error("This account could not be found on the platform.");
    if (account.isSuperAdmin) throw new Error("A platform administrator cannot be suspended here.");
    account.status = status;
    logActivity({
      type: "PLATFORM",
      title: status === "SUSPENDED" ? `${account.name}'s account was suspended` : `${account.name}'s account was restored`,
      description: account.email,
      businessId: account.memberships[0]?.businessId ?? null,
    });
    persist();
    return toPlatformUser(account);
  },

  async activity(limit = 50): Promise<ActivityEvent[]> {
    if (!USE_MOCK_API) return api.get<ActivityEvent[]>("/admin/activity", { limit });
    await mockLatency(200);
    return mockDb.activity.slice(0, limit);
  },

  async settings(): Promise<PlatformSettings> {
    if (!USE_MOCK_API) return api.get<PlatformSettings>("/admin/settings");
    await mockLatency(180);
    return { ...mockDb.settings };
  },

  async updateSettings(patch: Partial<PlatformSettings>): Promise<PlatformSettings> {
    if (!USE_MOCK_API) return api.patch<PlatformSettings>("/admin/settings", patch);
    await mockLatency(400);
    mockDb.settings = { ...mockDb.settings, ...patch };
    logActivity({
      type: "PLATFORM",
      title: "Platform settings updated",
      description: Object.keys(patch).join(", "),
      businessId: null,
    });
    persist();
    return { ...mockDb.settings };
  },
};
