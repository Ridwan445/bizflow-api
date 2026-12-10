import type { Product } from "@/types";
import { USE_MOCK_API, api, mockLatency } from "./api";
import { mockDb, scopedExpenses, scopedProducts, scopedSales, withinRange } from "./mockDb";

export interface DateRange {
  from?: string;
  to?: string;
}

export interface SalesReport {
  revenue: number;
  orders: number;
  averageOrder: number;
  outstanding: number;
  units: number;
  series: { label: string; revenue: number; orders: number }[];
  byCategory: { name: string; value: number }[];
  topProducts: { name: string; units: number; revenue: number }[];
}

export interface InventoryReport {
  totalProducts: number;
  totalUnits: number;
  stockValue: number;
  retailValue: number;
  lowStock: Product[];
  byCategory: { name: string; units: number; value: number }[];
}

export interface ExpenseReport {
  total: number;
  entries: number;
  average: number;
  byCategory: { name: string; value: number }[];
  series: { label: string; value: number }[];
}

export interface ProfitReport {
  revenue: number;
  expenses: number;
  profit: number;
  margin: number;
  series: { label: string; revenue: number; expenses: number; profit: number }[];
}

function monthsInRange({ from, to }: DateRange) {
  const end = to ? new Date(to) : new Date();
  const start = from ? new Date(from) : new Date(end.getFullYear(), end.getMonth() - 5, 1);
  const months: { label: string; start: Date; end: Date }[] = [];
  const cursor = new Date(start.getFullYear(), start.getMonth(), 1);
  while (cursor <= end) {
    months.push({
      label: cursor.toLocaleDateString("en-GB", { month: "short" }),
      start: new Date(cursor),
      end: new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1),
    });
    cursor.setMonth(cursor.getMonth() + 1);
  }
  return months;
}

const inMonth = (iso: string, month: { start: Date; end: Date }) => {
  const time = new Date(iso).getTime();
  return time >= month.start.getTime() && time < month.end.getTime();
};

export const reportService = {
  async sales(range: DateRange = {}): Promise<SalesReport> {
    if (USE_MOCK_API) {
      await mockLatency(320);
      const sales = scopedSales()
        .filter((sale) => withinRange(sale.createdAt, range.from, range.to))
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

      const revenue = sales.reduce((sum, sale) => sum + sale.total, 0);
      const units = sales.reduce(
        (sum, sale) => sum + sale.items.reduce((lineSum, line) => lineSum + line.quantity, 0),
        0,
      );
      const categoryTotals = new Map<string, number>();
      const productTotals = new Map<string, { name: string; units: number; revenue: number }>();

      sales.forEach((sale) => {
        sale.items.forEach((item) => {
          const product = mockDb.products.find((entry) => entry.id === item.productId);
          const category = product?.category ?? "Other";
          categoryTotals.set(
            category,
            (categoryTotals.get(category) ?? 0) + item.quantity * item.unitPrice,
          );
          const entry = productTotals.get(item.productId) ?? {
            name: item.productName,
            units: 0,
            revenue: 0,
          };
          entry.units += item.quantity;
          entry.revenue += item.quantity * item.unitPrice;
          productTotals.set(item.productId, entry);
        });
      });

      return {
        revenue,
        orders: sales.length,
        averageOrder: sales.length ? revenue / sales.length : 0,
        outstanding: sales.reduce(
          (sum, sale) => sum + Math.max(sale.total - sale.amountPaid, 0),
          0,
        ),
        units,
        series: monthsInRange(range).map((month) => {
          const inRange = sales.filter((sale) => inMonth(sale.createdAt, month));
          return {
            label: month.label,
            revenue: inRange.reduce((sum, sale) => sum + sale.total, 0),
            orders: inRange.length,
          };
        }),
        byCategory: [...categoryTotals.entries()]
          .map(([name, value]) => ({ name, value }))
          .sort((a, b) => b.value - a.value),
        topProducts: [...productTotals.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 5),
      };
    }
    return api.get<SalesReport>("/reports/sales", { ...range });
  },

  async inventory(): Promise<InventoryReport> {
    if (USE_MOCK_API) {
      await mockLatency(300);
      const products = scopedProducts();
      const byCategory = new Map<string, { units: number; value: number }>();
      products.forEach((product) => {
        const entry = byCategory.get(product.category) ?? { units: 0, value: 0 };
        entry.units += product.quantity;
        entry.value += product.quantity * product.costPrice;
        byCategory.set(product.category, entry);
      });

      return {
        totalProducts: products.length,
        totalUnits: products.reduce((sum, product) => sum + product.quantity, 0),
        stockValue: products.reduce((sum, product) => sum + product.quantity * product.costPrice, 0),
        retailValue: products.reduce(
          (sum, product) => sum + product.quantity * product.sellingPrice,
          0,
        ),
        lowStock: products
          .filter((product) => product.quantity <= product.reorderLevel)
          .sort((a, b) => a.quantity - b.quantity),
        byCategory: [...byCategory.entries()]
          .map(([name, value]) => ({ name, ...value }))
          .sort((a, b) => b.value - a.value),
      };
    }
    return api.get<InventoryReport>("/reports/inventory");
  },

  async expenses(range: DateRange = {}): Promise<ExpenseReport> {
    if (USE_MOCK_API) {
      await mockLatency(300);
      const expenses = scopedExpenses().filter((expense) =>
        withinRange(expense.date, range.from, range.to),
      );
      const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
      const byCategory = new Map<string, number>();
      expenses.forEach((expense) => {
        byCategory.set(expense.category, (byCategory.get(expense.category) ?? 0) + expense.amount);
      });

      return {
        total,
        entries: expenses.length,
        average: expenses.length ? total / expenses.length : 0,
        byCategory: [...byCategory.entries()]
          .map(([name, value]) => ({ name, value }))
          .sort((a, b) => b.value - a.value),
        series: monthsInRange(range).map((month) => ({
          label: month.label,
          value: expenses
            .filter((expense) => inMonth(expense.date, month))
            .reduce((sum, expense) => sum + expense.amount, 0),
        })),
      };
    }
    return api.get<ExpenseReport>("/reports/expenses", { ...range });
  },

  async profit(range: DateRange = {}): Promise<ProfitReport> {
    if (USE_MOCK_API) {
      await mockLatency(320);
      const sales = scopedSales().filter((sale) =>
        withinRange(sale.createdAt, range.from, range.to),
      );
      const expenses = scopedExpenses().filter((expense) =>
        withinRange(expense.date, range.from, range.to),
      );
      const revenue = sales.reduce((sum, sale) => sum + sale.total, 0);
      const expenseTotal = expenses.reduce((sum, expense) => sum + expense.amount, 0);

      return {
        revenue,
        expenses: expenseTotal,
        profit: revenue - expenseTotal,
        margin: revenue ? ((revenue - expenseTotal) / revenue) * 100 : 0,
        series: monthsInRange(range).map((month) => {
          const monthRevenue = sales
            .filter((sale) => inMonth(sale.createdAt, month))
            .reduce((sum, sale) => sum + sale.total, 0);
          const monthExpenses = expenses
            .filter((expense) => inMonth(expense.date, month))
            .reduce((sum, expense) => sum + expense.amount, 0);
          return {
            label: month.label,
            revenue: monthRevenue,
            expenses: monthExpenses,
            profit: monthRevenue - monthExpenses,
          };
        }),
      };
    }
    return api.get<ProfitReport>("/reports/profit", { ...range });
  },
};
