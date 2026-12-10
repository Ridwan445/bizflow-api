import type { Business } from "@/types";
import { USE_MOCK_API, api, mockLatency } from "./api";
import { mockDb, setActiveBusiness } from "./mockDb";

export const businessService = {
  async list() {
    if (USE_MOCK_API) {
      await mockLatency(250);
      return [...mockDb.businesses];
    }
    return api.get<Business[]>("/businesses");
  },

  async get(id: string) {
    if (USE_MOCK_API) {
      await mockLatency(180);
      const business = mockDb.businesses.find((item) => item.id === id);
      if (!business) throw new Error("Business not found");
      return business;
    }
    return api.get<Business>(`/businesses/${id}`);
  },

  async update(id: string, patch: Partial<Business>) {
    if (USE_MOCK_API) {
      await mockLatency(420);
      const business = mockDb.businesses.find((item) => item.id === id);
      if (!business) throw new Error("Business not found");
      Object.assign(business, patch);
      return business;
    }
    return api.patch<Business>(`/businesses/${id}`, patch);
  },

  async switchTo(id: string) {
    if (USE_MOCK_API) {
      await mockLatency(350);
      const business = mockDb.businesses.find((item) => item.id === id);
      if (!business) throw new Error("Business not found");
      setActiveBusiness(id);
      return business;
    }
    return api.post<Business>(`/businesses/${id}/switch`);
  },
};
