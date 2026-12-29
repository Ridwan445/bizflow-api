import type { Invoice, InvoiceItem, InvoiceStatus, Paginated } from "@/types";
import { USE_MOCK_API, api, mockLatency } from "./api";
import {
  activeBusinessId,
  currentAccountName,
  logActivity,
  makeId,
  mockDb,
  nowIso,
  paginate,
  persist,
  scopedInvoices,
} from "./mockDb";

export interface InvoiceListParams {
  search?: string;
  status?: "ALL" | InvoiceStatus;
  page?: number;
  pageSize?: number;
}

export interface NewInvoiceInput {
  customerId: string;
  issueDate: string;
  dueDate: string;
  items: { description: string; quantity: number; unitPrice: number }[];
  discount?: number;
  taxRate?: number;
  notes?: string;
  status?: Extract<InvoiceStatus, "DRAFT" | "SENT">;
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

/** An unpaid invoice past its due date reads as overdue without being rewritten. */
export function invoiceStatus(invoice: Invoice): InvoiceStatus {
  if (invoice.status === "CANCELLED" || invoice.status === "DRAFT") return invoice.status;
  if (invoice.amountPaid >= invoice.total && invoice.total > 0) return "PAID";
  const due = new Date(invoice.dueDate).setHours(23, 59, 59, 999);
  if (due < Date.now()) return "OVERDUE";
  return invoice.amountPaid > 0 ? "PARTIAL" : "SENT";
}

export const invoiceService = {
  async list({ search = "", status = "ALL", page = 1, pageSize = 8 }: InvoiceListParams = {}): Promise<
    Paginated<Invoice>
  > {
    if (USE_MOCK_API) {
      await mockLatency(260);
      const query = search.trim().toLowerCase();
      const rows = scopedInvoices()
        .filter((invoice) => {
          const derived = invoiceStatus(invoice);
          if (status !== "ALL" && derived !== status) return false;
          if (!query) return true;
          return (
            invoice.number.toLowerCase().includes(query) ||
            invoice.customerName.toLowerCase().includes(query)
          );
        })
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      return paginate(rows, page, pageSize) as Paginated<Invoice>;
    }
    return api.get<Paginated<Invoice>>("/invoices", { search, status, page, pageSize });
  },

  async get(id: string): Promise<Invoice> {
    if (USE_MOCK_API) {
      await mockLatency(200);
      const invoice = mockDb.invoices.find((item) => item.id === id);
      if (!invoice) throw new Error("Invoice not found");
      return invoice;
    }
    return api.get<Invoice>(`/invoices/${id}`);
  },

  async create(input: NewInvoiceInput): Promise<Invoice> {
    if (USE_MOCK_API) {
      await mockLatency(500);
      const customer = mockDb.customers.find((item) => item.id === input.customerId);
      if (!customer) throw new Error("Choose a customer for this invoice");

      const items: InvoiceItem[] = input.items
        .filter((item) => item.description.trim() && item.quantity > 0)
        .map((item) => ({
          id: makeId("itm"),
          description: item.description.trim(),
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        }));
      if (!items.length) throw new Error("Add at least one line to the invoice");

      const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
      const discount = Math.min(Math.max(input.discount ?? 0, 0), subtotal);
      const taxRate = Math.max(input.taxRate ?? 0, 0);
      const tax = Math.round(((subtotal - discount) * taxRate) / 100);
      const count = mockDb.invoices.filter((invoice) => invoice.businessId === activeBusinessId()).length;

      const invoice: Invoice & { businessId: string } = {
        id: makeId("inv"),
        businessId: activeBusinessId() ?? "",
        number: `INV-${1001 + count}`,
        customerId: customer.id,
        customerName: customer.name,
        customerEmail: customer.email,
        customerAddress: customer.address,
        issueDate: input.issueDate || todayIso(),
        dueDate: input.dueDate || todayIso(),
        items,
        subtotal,
        discount,
        taxRate,
        tax,
        total: subtotal - discount + tax,
        amountPaid: 0,
        status: input.status ?? "DRAFT",
        notes: input.notes?.trim() || "",
        createdAt: nowIso(),
        createdBy: currentAccountName(),
      };

      mockDb.invoices.unshift(invoice);
      logActivity({
        type: "INVOICE",
        title: `Invoice ${invoice.number} created`,
        description: `${customer.name} · ${invoice.status === "DRAFT" ? "draft" : "sent"}`,
      });
      persist();
      return invoice;
    }
    return api.post<Invoice>("/invoices", input);
  },

  async setStatus(id: string, status: InvoiceStatus): Promise<Invoice> {
    if (USE_MOCK_API) {
      await mockLatency(320);
      const invoice = mockDb.invoices.find((item) => item.id === id);
      if (!invoice) throw new Error("Invoice not found");
      invoice.status = status;
      if (status === "PAID") invoice.amountPaid = invoice.total;
      logActivity({
        type: "INVOICE",
        title: `Invoice ${invoice.number} marked ${status.toLowerCase()}`,
        description: invoice.customerName,
      });
      persist();
      return invoice;
    }
    return api.patch<Invoice>(`/invoices/${id}/status`, { status });
  },

  async recordPayment(id: string, amount: number): Promise<Invoice> {
    if (USE_MOCK_API) {
      await mockLatency(380);
      const invoice = mockDb.invoices.find((item) => item.id === id);
      if (!invoice) throw new Error("Invoice not found");
      if (invoice.status === "CANCELLED") throw new Error("This invoice was cancelled");
      invoice.amountPaid = Math.min(Math.max(invoice.amountPaid + amount, 0), invoice.total);
      invoice.status = invoice.amountPaid >= invoice.total ? "PAID" : "PARTIAL";
      logActivity({
        type: "PAYMENT",
        title: `Payment received on ${invoice.number}`,
        description: invoice.customerName,
      });
      persist();
      return invoice;
    }
    return api.post<Invoice>(`/invoices/${id}/payments`, { amount });
  },

  async remove(id: string) {
    if (USE_MOCK_API) {
      await mockLatency(300);
      const invoice = mockDb.invoices.find((item) => item.id === id);
      if (!invoice) throw new Error("Invoice not found");
      mockDb.invoices = mockDb.invoices.filter((item) => item.id !== id);
      logActivity({
        type: "INVOICE",
        title: `Invoice ${invoice.number} deleted`,
        description: invoice.customerName,
      });
      persist();
      return { success: true };
    }
    return api.delete<{ success: boolean }>(`/invoices/${id}`);
  },
};
