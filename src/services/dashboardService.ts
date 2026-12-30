import type {
  ActivityEvent,
  DashboardStats,
  Product,
  RecentTransaction,
  SeriesPoint,
} from "@/types";
import { percentChange } from "@/utils/format";
import { USE_MOCK_API, api, mockLatency } from "./api";
import { businessActivity, mockDb, scopedCustomers, scopedExpenses, scopedProducts, scopedSales } from "./mockDb";

export type DashboardRange = "today" | "week" | "month" | "year" | "custom";

export interface DashboardQuery {
  range: DashboardRange;
  from?: string;
  to?: string;
}

export interface DashboardData {
  stats: DashboardStats;
  /** Percentage change against the previous period, or null when there is nothing to compare. */
  changes: { revenue: number | null; expenses: number | null; sales: number | null };
  series: SeriesPoint[];
  recentSales: RecentTransaction[];
  lowStockProducts: Product[];
  outstandingCustomers: { id: string; name: string; outstanding: number }[];
  activity: ActivityEvent[];
  periodLabel: string;
}

const DAY = 24 * 60 * 60 * 1000;

interface Bucket {
  label: string;
  start: number;
  end: number;
}

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

function periodBounds(query: DashboardQuery) {
  const now = Date.now();

  if (query.range === "custom" && query.from) {
    const start = new Date(query.from).setHours(0, 0, 0, 0);
    const end = query.to ? new Date(query.to).setHours(23, 59, 59, 999) : now;
    const span = Math.max(end - start, DAY);
    return { start, end, previous: { start: start - span, end: start } };
  }

  switch (query.range) {
    case "today": {
      const start = startOfDay(new Date());
      return { start, end: now, previous: { start: start - DAY, end: start } };
    }
    case "week": {
      const start = startOfDay(new Date(now - DAY * 6));
      return { start, end: now, previous: { start: start - DAY * 7, end: start } };
    }
    case "year": {
      const start = new Date(new Date().getFullYear(), 0, 1).getTime();
      return { start, end: now, previous: { start: new Date(new Date().getFullYear() - 1, 0, 1).getTime(), end: start } };
    }
    default: {
      const start = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime();
      return {
        start,
        end: now,
        previous: {
          start: new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1).getTime(),
          end: start,
        },
      };
    }
  }
}

function buildBuckets(query: DashboardQuery, start: number, end: number): Bucket[] {
  if (query.range === "today") {
    const base = startOfDay(new Date());
    return Array.from({ length: 8 }, (_, index) => ({
      label: `${String(index * 3).padStart(2, "0")}:00`,
      start: base + index * 3 * 60 * 60 * 1000,
      end: base + (index + 1) * 3 * 60 * 60 * 1000,
    }));
  }

  const span = end - start;
  const months = query.range === "year" || (query.range === "custom" && span > DAY * 120);

  if (months) {
    const buckets: Bucket[] = [];
    const cursor = new Date(new Date(start).getFullYear(), new Date(start).getMonth(), 1);
    while (cursor.getTime() <= end) {
      const next = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1);
      buckets.push({
        label: cursor.toLocaleDateString("en-GB", { month: "short" }),
        start: cursor.getTime(),
        end: next.getTime(),
      });
      cursor.setMonth(cursor.getMonth() + 1);
    }
    return buckets;
  }

  const buckets: Bucket[] = [];
  const days = Math.max(1, Math.ceil(span / DAY));
  for (let index = 0; index < days; index += 1) {
    const bucketStart = startOfDay(new Date(start + index * DAY));
    buckets.push({
      label: new Date(bucketStart).toLocaleDateString("en-GB", { day: "2-digit", month: "short" }),
      start: bucketStart,
      end: bucketStart + DAY,
    });
  }
  return buckets;
}

function periodLabel(query: DashboardQuery) {
  switch (query.range) {
    case "today":
      return "Today";
    case "week":
      return "Last 7 days";
    case "year":
      return `This year (${new Date().getFullYear()})`;
    case "custom":
      return query.from ? `Custom range` : "Custom range";
    default:
      return "This month";
  }
}

const sum = <T>(rows: T[], pick: (row: T) => number) => rows.reduce((total, row) => total + pick(row), 0);

export const dashboardService = {
  async get(query: DashboardQuery = { range: "month" }): Promise<DashboardData> {
    if (!USE_MOCK_API) {
      return api.get<DashboardData>("/dashboard", {
        range: query.range,
        from: query.from,
        to: query.to,
      });
    }
    await mockLatency(320);

    const { start, end, previous } = periodBounds(query);
    const inWindow = (iso: string, from: number, to: number) => {
      const time = new Date(iso).getTime();
      return time >= from && time <= to;
    };

    const sales = scopedSales();
    const expenses = scopedExpenses();
    const products = scopedProducts();
    const customers = scopedCustomers();

    const periodSales = sales.filter((sale) => inWindow(sale.createdAt, start, end));
    const previousSales = sales.filter((sale) => inWindow(sale.createdAt, previous.start, previous.end));
    const periodExpenses = expenses.filter((expense) => inWindow(expense.date, start, end));
    const previousExpenses = expenses.filter((expense) => inWindow(expense.date, previous.start, previous.end));

    const revenue = sum(periodSales, (sale) => sale.total);
    const expenseTotal = sum(periodExpenses, (expense) => expense.amount);
    const previousRevenue = sum(previousSales, (sale) => sale.total);
    const previousExpenseTotal = sum(previousExpenses, (expense) => expense.amount);

    const buckets = buildBuckets(query, start, end);
    const series: SeriesPoint[] = buckets.map((bucket) => {
      const bucketSales = periodSales.filter((sale) => inWindow(sale.createdAt, bucket.start, bucket.end));
      return {
        label: bucket.label,
        revenue: sum(bucketSales, (sale) => sale.total),
        orders: bucketSales.length,
        expenses: sum(
          periodExpenses.filter((expense) => inWindow(expense.date, bucket.start, bucket.end)),
          (expense) => expense.amount,
        ),
      };
    });

    const lowStock = products
      .filter((product) => product.quantity <= product.reorderLevel)
      .sort((a, b) => a.quantity - b.quantity);

    return {
      stats: {
        sales: periodSales.length,
        revenue,
        expenses: expenseTotal,
        profit: revenue - expenseTotal,
        products: products.length,
        lowStock: lowStock.length,
        outstanding: sum(customers, (customer) => customer.outstanding),
        customers: customers.length,
      },
      changes: {
        revenue: previousRevenue ? percentChange(revenue, previousRevenue) : null,
        expenses: previousExpenseTotal ? percentChange(expenseTotal, previousExpenseTotal) : null,
        sales: previousSales.length ? percentChange(periodSales.length, previousSales.length) : null,
      },
      series,
      recentSales: [...sales]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 5)
        .map<RecentTransaction>((sale) => ({
          id: sale.id,
          reference: sale.reference,
          customerName: sale.customerName,
          amount: sale.total,
          status: sale.status,
          date: sale.createdAt,
        })),
      lowStockProducts: lowStock.slice(0, 4),
      outstandingCustomers: customers
        .filter((customer) => customer.outstanding > 0)
        .sort((a, b) => b.outstanding - a.outstanding)
        .slice(0, 4)
        .map((customer) => ({ id: customer.id, name: customer.name, outstanding: customer.outstanding })),
      activity: businessActivity(6),
      periodLabel: periodLabel(query),
    };
  },
};

/** Notifications on the navbar come from the business's own records, never fixtures. */
export async function dashboardNotifications() {
  const products = scopedProducts().filter((product) => product.quantity <= product.reorderLevel);
  const owing = scopedCustomers().filter((customer) => customer.outstanding > 0);
  const drafts = mockDb.invoices.filter(
    (invoice) => invoice.businessId === mockDb.activeBusinessId && invoice.status === "DRAFT",
  );

  return [
    products.length
      ? {
          tone: "warning" as const,
          title: `${products.length} product${products.length === 1 ? "" : "s"} low on stock`,
          description: "Open inventory to restock before they run out.",
          to: "/inventory",
        }
      : null,
    owing.length
      ? {
          tone: "danger" as const,
          title: `${owing.length} customer${owing.length === 1 ? "" : "s"} owe you`,
          description: "Review outstanding balances and record payments.",
          to: "/customers",
        }
      : null,
    drafts.length
      ? {
          tone: "info" as const,
          title: `${drafts.length} draft invoice${drafts.length === 1 ? "" : "s"}`,
          description: "Finish and send them to your customers.",
          to: "/invoices",
        }
      : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null);
}
