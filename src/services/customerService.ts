import type { Customer, Paginated, Sale } from "@/types";
import { USE_MOCK_API, api, mockLatency } from "./api";
import {
  activeBusinessId,
  logActivity,
  matches,
  makeId,
  mockDb,
  paginate,
  persist,
  refreshCustomerTotals,
  scopedCustomers,
  scopedSales,
} from "./mockDb";

export type CustomerFilter = "all" | "outstanding" | "cleared";

export interface CustomerListParams {
  search?: string;
  filter?: CustomerFilter;
  page?: number;
  pageSize?: number;
}

export type NewCustomer = Omit<
  Customer,
  "id" | "createdAt" | "totalSpent" | "outstanding" | "orders" | "lastPurchaseAt"
>;

export interface CustomerDetail {
  customer: Customer;
  sales: Sale[];
}

export const customerService = {
  async list({ search = "", filter = "all", page = 1, pageSize = 8 }: CustomerListParams = {}) {
    if (USE_MOCK_API) {
      await mockLatency(280);
      const rows = scopedCustomers()
        .filter(
          (customer) =>
            matches(customer.name, search) ||
            matches(customer.email, search) ||
            matches(customer.phone, search),
        )
        .filter((customer) => {
          if (filter === "outstanding") return customer.outstanding > 0;
          if (filter === "cleared") return customer.outstanding === 0;
          return true;
        })
        .sort((a, b) => b.totalSpent - a.totalSpent);
      return paginate(rows, page, pageSize) as Paginated<Customer>;
    }
    return api.get<Paginated<Customer>>("/customers", { search, filter, page, pageSize });
  },

  async options() {
    if (USE_MOCK_API) {
      await mockLatency(120);
      return scopedCustomers().map((customer) => ({
        id: customer.id,
        name: customer.name,
        outstanding: customer.outstanding,
      }));
    }
    return api.get<{ id: string; name: string; outstanding: number }[]>("/customers/options");
  },

  async get(id: string): Promise<CustomerDetail> {
    if (USE_MOCK_API) {
      await mockLatency(260);
      const customer = mockDb.customers.find((item) => item.id === id);
      if (!customer) throw new Error("Customer not found");
      const sales = scopedSales()
        .filter((sale) => sale.customerId === id)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      return { customer, sales };
    }
    return api.get<CustomerDetail>(`/customers/${id}`);
  },

  async create(input: NewCustomer) {
    if (USE_MOCK_API) {
      await mockLatency(450);
      const customer = {
        ...input,
        id: makeId("cus"),
        businessId: activeBusinessId(),
        createdAt: new Date().toISOString(),
        totalSpent: 0,
        outstanding: 0,
        orders: 0,
      };
      mockDb.customers.unshift(customer);
      logActivity({ type: "CUSTOMER", title: `Customer added: ${customer.name}` });
      persist();
      return customer as Customer;
    }
    return api.post<Customer>("/customers", input);
  },

  async update(id: string, patch: Partial<Customer>) {
    if (USE_MOCK_API) {
      await mockLatency(420);
      const customer = mockDb.customers.find((item) => item.id === id);
      if (!customer) throw new Error("Customer not found");
      Object.assign(customer, patch);
      persist();
      return customer as Customer;
    }
    return api.put<Customer>(`/customers/${id}`, patch);
  },

  async remove(id: string) {
    if (USE_MOCK_API) {
      await mockLatency(350);
      mockDb.customers = mockDb.customers.filter((item) => item.id !== id);
      persist();
      return { success: true };
    }
    return api.delete<{ success: boolean }>(`/customers/${id}`);
  },

  /** Applies a payment to the customer's oldest unpaid sales. */
  async recordPayment(id: string, amount: number) {
    if (USE_MOCK_API) {
      await mockLatency(400);
      let remaining = amount;
      const unpaid = scopedSales()
        .filter((sale) => sale.customerId === id && sale.amountPaid < sale.total)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
      for (const sale of unpaid) {
        if (remaining <= 0) break;
        const due = sale.total - sale.amountPaid;
        const applied = Math.min(remaining, due);
        sale.amountPaid += applied;
        remaining -= applied;
        sale.status = sale.amountPaid >= sale.total ? "PAID" : "PARTIAL";
      }
      logActivity({
        type: "PAYMENT",
        title: "Customer payment recorded",
        description: `${amount - remaining} applied to unpaid sales`,
      });
      refreshCustomerTotals();
      return { applied: amount - remaining };
    }
    return api.post<{ applied: number }>(`/customers/${id}/payments`, { amount });
  },
};
