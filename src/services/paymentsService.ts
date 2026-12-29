import type { Paginated, PaymentMethod } from "@/types";
import { USE_MOCK_API, api, mockLatency } from "./api";
import { matches, paginate, scopedCustomers, scopedInvoices, scopedSales } from "./mockDb";

export type PaymentSource = "SALE" | "INVOICE";

export interface PaymentRecord {
  id: string;
  reference: string;
  source: PaymentSource;
  sourceId: string;
  customerId: string;
  customerName: string;
  amount: number;
  method: PaymentMethod;
  date: string;
}

export interface PaymentTotals {
  received: number;
  outstanding: number;
  count: number;
}

export type PaymentSourceFilter = "ALL" | PaymentSource;

export interface PaymentListParams {
  search?: string;
  source?: PaymentSourceFilter;
  page?: number;
  pageSize?: number;
}

/**
 * Every payment is derived from the sale or invoice it settled, so the list can
 * never drift from the money actually recorded in the workspace.
 */
function paymentRecords(): PaymentRecord[] {
  const fromSales: PaymentRecord[] = scopedSales()
    .filter((sale) => sale.amountPaid > 0)
    .map((sale) => ({
      id: `pay-${sale.id}`,
      reference: sale.reference,
      source: "SALE",
      sourceId: sale.id,
      customerId: sale.customerId,
      customerName: sale.customerName,
      amount: sale.amountPaid,
      method: sale.paymentMethod,
      date: sale.createdAt,
    }));

  const fromInvoices: PaymentRecord[] = scopedInvoices()
    .filter((invoice) => invoice.amountPaid > 0)
    .map((invoice) => ({
      id: `pay-${invoice.id}`,
      reference: invoice.number,
      source: "INVOICE",
      sourceId: invoice.id,
      customerId: invoice.customerId,
      customerName: invoice.customerName,
      amount: invoice.amountPaid,
      method: "Transfer",
      date: invoice.createdAt,
    }));

  return [...fromSales, ...fromInvoices].sort((a, b) => b.date.localeCompare(a.date));
}

export const paymentsService = {
  async list({
    search = "",
    source = "ALL",
    page = 1,
    pageSize = 8,
  }: PaymentListParams = {}): Promise<Paginated<PaymentRecord>> {
    if (USE_MOCK_API) {
      await mockLatency(280);
      const rows = paymentRecords()
        .filter((payment) => (source === "ALL" ? true : payment.source === source))
        .filter(
          (payment) => matches(payment.reference, search) || matches(payment.customerName, search),
        );
      return paginate(rows, page, pageSize) as Paginated<PaymentRecord>;
    }
    return api.get<Paginated<PaymentRecord>>("/payments", { search, source, page, pageSize });
  },

  async totals(): Promise<PaymentTotals> {
    if (USE_MOCK_API) {
      await mockLatency(220);
      const rows = paymentRecords();
      return {
        received: rows.reduce((sum, payment) => sum + payment.amount, 0),
        outstanding: scopedCustomers().reduce((sum, customer) => sum + customer.outstanding, 0),
        count: rows.length,
      };
    }
    return api.get<PaymentTotals>("/payments/totals");
  },
};
