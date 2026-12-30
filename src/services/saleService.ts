import type { Paginated, Sale } from "@/types";
import { USE_MOCK_API, api, mockLatency } from "./api";
import {
  currentAccountName,
  logActivity,
  mockDb,
  paginate,
  refreshCustomerTotals,
  scopedProducts,
  scopedSales,
  withinRange,
} from "./mockDb";

export interface SaleListParams {
  search?: string;
  status?: "ALL" | "PAID" | "PARTIAL" | "UNPAID";
  from?: string;
  to?: string;
  page?: number;
  pageSize?: number;
}

export interface NewSaleInput {
  customerId: string;
  items: { productId: string; quantity: number }[];
  discount?: number;
  paymentMethod: "Cash" | "Transfer" | "Card" | "POS";
  amountPaid: number;
  note?: string;
}

export const saleService = {
  async list({ search = "", status = "ALL", from, to, page = 1, pageSize = 8 }: SaleListParams = {}): Promise<Paginated<Sale>> {
    if (USE_MOCK_API) {
      await mockLatency(300);
      const rows = scopedSales()
        .filter((sale) => (status === "ALL" ? true : sale.status === status))
        .filter((sale) => withinRange(sale.createdAt, from, to))
        .filter(
          (sale) =>
            !search ||
            sale.reference.toLowerCase().includes(search.trim().toLowerCase()) ||
            sale.customerName.toLowerCase().includes(search.trim().toLowerCase()),
        )
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      return paginate(rows, page, pageSize) as Paginated<Sale>;
    }
    return api.get<Paginated<Sale>>("/sales", { search, status, from, to, page, pageSize });
  },

  async get(id: string): Promise<Sale> {
    if (USE_MOCK_API) {
      await mockLatency(240);
      const sale = mockDb.sales.find((item) => item.id === id);
      if (!sale) throw new Error("Sale not found");
      return sale;
    }
    return api.get<Sale>(`/sales/${id}`);
  },

  async create(input: NewSaleInput): Promise<Sale> {
    if (USE_MOCK_API) {
      await mockLatency(600);
      const customer = mockDb.customers.find((item) => item.id === input.customerId);
      if (!customer) throw new Error("Choose a customer for this sale");
      const products = scopedProducts();

      const items = input.items.map((line) => {
        const product = products.find((item) => item.id === line.productId);
        if (!product) throw new Error("A product in this sale no longer exists");
        if (line.quantity > product.quantity) {
          throw new Error(`Only ${product.quantity} units of ${product.name} are in stock`);
        }
        return {
          productId: product.id,
          productName: product.name,
          quantity: line.quantity,
          unitPrice: product.sellingPrice,
        };
      });
      if (!items.length) throw new Error("Add at least one product to the sale");

      const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
      const discount = Math.min(input.discount ?? 0, subtotal);
      const total = subtotal - discount;
      const amountPaid = Math.min(Math.max(input.amountPaid, 0), total);
      const status = amountPaid >= total ? "PAID" : amountPaid > 0 ? "PARTIAL" : "UNPAID";
      const reference = `SALE-${2500 + mockDb.sales.length + 1}`;

      const sale = {
        id: `sal-${Date.now()}`,
        businessId: mockDb.activeBusinessId,
        reference,
        customerId: customer.id,
        customerName: customer.name,
        items,
        subtotal,
        discount,
        tax: 0,
        total,
        amountPaid,
        paymentMethod: input.paymentMethod,
        status: status as "PAID" | "PARTIAL" | "UNPAID",
        createdAt: new Date().toISOString(),
        createdBy: currentAccountName(),
        note: input.note ?? "",
      };

      items.forEach((item) => {
        const product = mockDb.products.find((entry) => entry.id === item.productId);
        if (product) {
          product.quantity -= item.quantity;
          product.updatedAt = new Date().toISOString();
        }
      });

      mockDb.sales.unshift(sale);
      logActivity({
        type: "SALE",
        title: `Sale ${sale.reference} recorded`,
        description: `${customer.name} · ${items.length} line${items.length === 1 ? "" : "s"}`,
      });
      refreshCustomerTotals();
      return sale;
    }
    return api.post<Sale>("/sales", input);
  },

  async updatePayment(id: string, amountPaid: number): Promise<Sale> {
    if (USE_MOCK_API) {
      await mockLatency(380);
      const sale = mockDb.sales.find((item) => item.id === id);
      if (!sale) throw new Error("Sale not found");
      const paid = Math.min(Math.max(amountPaid, 0), sale.total);
      sale.amountPaid = paid;
      sale.status = paid >= sale.total ? "PAID" : paid > 0 ? "PARTIAL" : "UNPAID";
      logActivity({
        type: "PAYMENT",
        title: `Payment updated on ${sale.reference}`,
        description: sale.customerName,
      });
      refreshCustomerTotals();
      return sale;
    }
    return api.patch<Sale>(`/sales/${id}/payment`, { amountPaid });
  },
};
