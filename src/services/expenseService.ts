import type { Expense, Paginated } from "@/types";
import { USE_MOCK_API, api, mockLatency } from "./api";
import {
  currentAccountName,
  logActivity,
  makeId,
  matches,
  mockDb,
  paginate,
  persist,
  scopedExpenses,
  withinRange,
} from "./mockDb";

export interface ExpenseListParams {
  search?: string;
  category?: string;
  from?: string;
  to?: string;
  page?: number;
  pageSize?: number;
}

export const EXPENSE_CATEGORIES = [
  "Rent",
  "Salaries",
  "Utilities",
  "Inventory Purchase",
  "Marketing",
  "Logistics",
  "Packaging",
  "Other",
];

export const expenseService = {
  async list({ search = "", category = "ALL", from, to, page = 1, pageSize = 8 }: ExpenseListParams = {}) {
    if (USE_MOCK_API) {
      await mockLatency(280);
      const rows = scopedExpenses()
        .filter((expense) => (category === "ALL" ? true : expense.category === category))
        .filter((expense) => withinRange(expense.date, from, to))
        .filter(
          (expense) => matches(expense.title, search) || matches(expense.vendor, search),
        )
        .sort((a, b) => b.date.localeCompare(a.date));
      return paginate(rows, page, pageSize);
    }
    return api.get<Paginated<Expense>>("/expenses", { search, category, from, to, page, pageSize });
  },

  async get(id: string) {
    if (USE_MOCK_API) {
      await mockLatency(220);
      const expense = mockDb.expenses.find((item) => item.id === id);
      if (!expense) throw new Error("Expense not found");
      return expense;
    }
    return api.get<Expense>(`/expenses/${id}`);
  },

  async create(input: Omit<Expense, "id" | "reference" | "recordedBy">) {
    if (USE_MOCK_API) {
      await mockLatency(450);
      const expense = {
        ...input,
        id: makeId("exp"),
        businessId: mockDb.activeBusinessId,
        reference: `EXP-${1300 + mockDb.expenses.length + 1}`,
        recordedBy: currentAccountName(),
      };
      mockDb.expenses.unshift(expense);
      logActivity({
        type: "EXPENSE",
        title: `Expense recorded: ${expense.title}`,
        description: `${expense.category}${expense.vendor ? ` · ${expense.vendor}` : ""}`,
      });
      persist();
      return expense;
    }
    return api.post<Expense>("/expenses", input);
  },

  async update(id: string, patch: Partial<Expense>) {
    if (USE_MOCK_API) {
      await mockLatency(400);
      const expense = mockDb.expenses.find((item) => item.id === id);
      if (!expense) throw new Error("Expense not found");
      Object.assign(expense, patch);
      persist();
      return expense;
    }
    return api.put<Expense>(`/expenses/${id}`, patch);
  },

  async remove(id: string) {
    if (USE_MOCK_API) {
      await mockLatency(350);
      mockDb.expenses = mockDb.expenses.filter((item) => item.id !== id);
      logActivity({ type: "EXPENSE", title: "Expense deleted" });
      persist();
      return { success: true };
    }
    return api.delete<{ success: boolean }>(`/expenses/${id}`);
  },

  async categories() {
    if (USE_MOCK_API) {
      await mockLatency(120);
      return Array.from(new Set(scopedExpenses().map((expense) => expense.category))).sort();
    }
    return api.get<string[]>("/expenses/categories");
  },
};
