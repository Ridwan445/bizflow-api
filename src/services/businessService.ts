import type { Business } from "@/types";
import { USE_MOCK_API, api, mockLatency } from "./api";
import {
  type Account,
  type StoredBusiness,
  businessesForAccount,
  currentAccount,
  logActivity,
  makeId,
  mockDb,
  nowIso,
  persist,
  setActiveBusiness,
} from "./mockDb";

export interface NewBusinessInput {
  name: string;
  type: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  currency?: string;
}

/** Creates a business plus the owner's membership. Used by sign-up and by owners. */
export function createBusinessForAccount(account: Account, input: NewBusinessInput): StoredBusiness {
  const timestamp = nowIso();
  const business: StoredBusiness = {
    id: makeId("biz"),
    name: input.name.trim(),
    type: input.type.trim() || "General business",
    role: "OWNER",
    email: input.email?.trim() || account.email,
    phone: input.phone?.trim() || "",
    address: input.address?.trim() || "",
    city: input.city?.trim() || "",
    state: input.state?.trim() || "",
    country: input.country?.trim() || "Nigeria",
    currency: input.currency || "NGN",
    memberCount: 1,
    ownerName: account.name,
    ownerEmail: account.email,
    status: "TRIAL",
    plan: "Starter",
    createdAt: timestamp,
    lastActiveAt: timestamp,
  };

  mockDb.businesses.push(business);
  account.memberships.push({ businessId: business.id, role: "OWNER" });
  setActiveBusiness(business.id);
  logActivity({
    type: "BUSINESS",
    title: `${business.name} was created`,
    description: `${account.name} opened this workspace.`,
    actor: account.name,
    businessId: business.id,
  });
  persist();
  return business;
}

export const businessService = {
  async list(): Promise<Business[]> {
    if (USE_MOCK_API) {
      await mockLatency(200);
      return businessesForAccount(currentAccount());
    }
    // The API returns each business with the signed-in user's role in it.
    return api.get<Business[]>("/businesses/my-businesses");
  },

  async get(id: string): Promise<Business> {
    if (USE_MOCK_API) {
      await mockLatency(160);
      const business = businessesForAccount(currentAccount()).find((item) => item.id === id);
      if (!business) throw new Error("Business not found");
      return business;
    }
    return api.get<Business>(`/businesses/${id}`);
  },

  async update(id: string, patch: Partial<Business>): Promise<Business> {
    if (USE_MOCK_API) {
      await mockLatency(400);
      const business = mockDb.businesses.find((item) => item.id === id);
      if (!business) throw new Error("Business not found");
      Object.assign(business, patch, { lastActiveAt: nowIso() });
      logActivity({
        type: "BUSINESS",
        title: "Business details updated",
        description: business.name,
        businessId: business.id,
      });
      persist();
      return { ...business };
    }
    return api.patch<Business>(`/businesses/${id}`, patch);
  },

  async switchTo(id: string): Promise<Business> {
    if (USE_MOCK_API) {
      await mockLatency(220);
      const business = businessesForAccount(currentAccount()).find((item) => item.id === id);
      if (!business) throw new Error("Business not found");
      setActiveBusiness(id);
      return business;
    }
    return api.post<Business>(`/businesses/${id}/switch`);
  },

  async create(input: NewBusinessInput): Promise<Business> {
    if (USE_MOCK_API) {
      await mockLatency(500);
      const account = currentAccount();
      if (!account) throw new Error("Sign in again to create a business.");
      const business = createBusinessForAccount(account, input);
      return { ...business };
    }
    return api.post<Business>("/businesses", input);
  },
};
