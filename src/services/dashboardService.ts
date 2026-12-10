import type { DashboardStats, Product, RecentTransaction, SeriesPoint } from "@/types";
import { percentChange } from "@/utils/format";
import { USE_MOCK_API, api, mockLatency } from "./api";
import { mockDb, scopedCustomers, scopedProducts, scopedSales } from "./mockDb";

export interface DashboardData extends DashboardStats {
  series: SeriesPoint[];
  recentSales: RecentTransaction[];
  topProducts: { name: string; units: number; revenue: number }[];
  lowStockProducts: Product[];
  outstandingCustomers: { id: string; name: string; outstanding: number }[];
}

const DAY = 24 * 60 * 60 * 1000;

function buildSeries(): SeriesPoint[] {
  const sales = scopedSales();
  const expenses = mockDb.expenses.filter((expense) => expense.businessId === mockDb.activeBusinessId);
  const now = new Date();

  return Array.from({ length: 6 }, (_, index) => {
    const start = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
    const end = new Date(start.getFullYear(), start.getMonth() + 1, 1);
    const inMonth = (iso: string) => {
      const time = new Date(iso).getTime();
      return time >= start.getTime() && time < end.getTime();
    };
    const monthSales = sales.filter((sale) => inMonth(sale.createdAt));
    return {
      label: start.toLocaleDateString("en-GB", { month: "short" }),
      revenue: monthSales.reduce((sum, sale) => sum + sale.total, 0),
      orders: monthSales.length,
      expenses: expenses
        .filter((expense) => inMonth(expense.date))
        .reduce((sum, expense) => sum + expense.amount, 0),
    };
  });
}

export const dashboardService = {
  async get(): Promise<DashboardData> {
    if (USE_MOCK_API) {
      await mockLatency(380);
      const sales = scopedSales();
      const products = scopedProducts();
      const customers = scopedCustomers();
      const expenses = mockDb.expenses.filter(
        (expense) => expense.businessId === mockDb.activeBusinessId,
      );

      const recentSales = sales.filter((sale) => Date.now() - new Date(sale.createdAt).getTime() <= DAY * 30);
      const previousSales = sales.filter((sale) => {
        const age = Date.now() - new Date(sale.createdAt).getTime();
        return age > DAY * 30 && age <= DAY * 60;
      });
      const recentExpenses = expenses.filter(
        (expense) => Date.now() - new Date(expense.date).getTime() <= DAY * 30,
      );
      const previousExpenses = expenses.filter((expense) => {
        const age = Date.now() - new Date(expense.date).getTime();
        return age > DAY * 30 && age <= DAY * 60;
      });

      const revenue = recentSales.reduce((sum, sale) => sum + sale.total, 0);
      const expenseTotal = recentExpenses.reduce((sum, expense) => sum + expense.amount, 0);
      const lowStock = products
        .filter((product) => product.quantity <= product.reorderLevel)
        .sort((a, b) => a.quantity - b.quantity);

      const productTotals = new Map<string, { name: string; units: number; revenue: number }>();
      recentSales.forEach((sale) => {
        sale.items.forEach((item) => {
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

      const latest = [...sales]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 6)
        .map<RecentTransaction>((sale) => ({
          id: sale.id,
          reference: sale.reference,
          customerName: sale.customerName,
          amount: sale.total,
          status: sale.status,
          date: sale.createdAt,
        }));

      return {
        revenue,
        revenueChange: percentChange(revenue, previousSales.reduce((sum, sale) => sum + sale.total, 0)),
        orders: recentSales.length,
        ordersChange: percentChange(recentSales.length, previousSales.length),
        expenses: expenseTotal,
        expensesChange: percentChange(
          expenseTotal,
          previousExpenses.reduce((sum, expense) => sum + expense.amount, 0),
        ),
        products: products.length,
        lowStock: lowStock.length,
        outstandingDebt: customers.reduce((sum, customer) => sum + customer.outstanding, 0),
        customers: customers.length,
        series: buildSeries(),
        recentSales: latest,
        topProducts: [...productTotals.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 5),
        lowStockProducts: lowStock.slice(0, 5),
        outstandingCustomers: customers
          .filter((customer) => customer.outstanding > 0)
          .sort((a, b) => b.outstanding - a.outstanding)
          .slice(0, 4)
          .map((customer) => ({ id: customer.id, name: customer.name, outstanding: customer.outstanding })),
      };
    }

    return api.get<DashboardData>("/dashboard");
  },
};
