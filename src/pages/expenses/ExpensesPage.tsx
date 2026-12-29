import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Eye,
  FileText,
  MoreHorizontal,
  Pencil,
  PieChart,
  Plus,
  Trash2,
  Wallet,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/Table";
import { Pagination } from "@/components/ui/Pagination";
import { ConfirmDialog } from "@/components/ui/Modal";
import { Field, Input, Select } from "@/components/ui/Input";
import { SearchInput } from "@/components/ui/SearchInput";
import { StatCard } from "@/components/ui/StatCard";
import { Dropdown, DropdownItem } from "@/components/ui/Dropdown";
import { CategoryDonutChart } from "@/components/charts/CategoryDonutChart";
import { useFetch } from "@/hooks/useFetch";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useToast } from "@/contexts/ToastContext";
import { useBusiness } from "@/contexts/BusinessContext";
import { useAuth } from "@/contexts/AuthContext";
import { EXPENSE_CATEGORIES, expenseService } from "@/services/expenseService";
import type { Expense } from "@/types";
import { formatCurrency, formatDate } from "@/utils/format";
import { can } from "@/utils/permissions";

type CategoryTone = "brand" | "accent" | "neutral" | "success" | "warning" | "danger" | "info";

const CATEGORY_TONES: Record<string, CategoryTone> = {
  Rent: "brand",
  Salaries: "accent",
  Utilities: "warning",
  "Inventory Purchase": "success",
  Marketing: "danger",
  Logistics: "info",
  Packaging: "neutral",
  Other: "neutral",
};

function categoryTone(category: string): CategoryTone {
  return CATEGORY_TONES[category] ?? "neutral";
}

export default function ExpensesPage() {
  const { currentBusiness } = useBusiness();
  const { user } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();
  const role = currentBusiness?.role ?? user?.role;
  const canWrite = can(role, "expenses:write");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const [pendingDelete, setPendingDelete] = useState<Expense | null>(null);
  const [deleting, setDeleting] = useState(false);

  const debouncedSearch = useDebouncedValue(search, 350);

  const { data, loading, error, reload } = useFetch(
    () =>
      expenseService.list({
        search: debouncedSearch,
        category,
        from: from || undefined,
        to: to || undefined,
        page,
        pageSize,
      }),
    [debouncedSearch, category, from, to, page, pageSize, currentBusiness?.id],
  );

  const { data: existingCategories } = useFetch(() => expenseService.categories(), [
    currentBusiness?.id,
  ]);

  const categoryOptions = useMemo(() => {
    const merged = new Set<string>([...EXPENSE_CATEGORIES, ...(existingCategories ?? [])]);
    return Array.from(merged).sort();
  }, [existingCategories]);

  const items = data?.items ?? [];
  const filtering = Boolean(debouncedSearch) || category !== "ALL" || Boolean(from) || Boolean(to);

  const { totalSpent, topCategory, chartData } = useMemo(() => {
    const byCategory = new Map<string, number>();
    let total = 0;
    items.forEach((expense) => {
      total += expense.amount;
      byCategory.set(expense.category, (byCategory.get(expense.category) ?? 0) + expense.amount);
    });
    const top = Array.from(byCategory.entries()).sort((a, b) => b[1] - a[1])[0];
    const chart = Array.from(byCategory.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
    return { totalSpent: total, topCategory: top?.[0] ?? "—", chartData: chart };
  }, [data]);

  const columns: Column<Expense>[] = [
    {
      key: "expense",
      header: "Expense",
      render: (row) => (
        <div>
          <p className="font-semibold text-ink-900">{row.title}</p>
          <p className="mt-0.5 text-xs text-ink-400">{row.reference}</p>
        </div>
      ),
    },
    {
      key: "category",
      header: "Category",
      render: (row) => <Badge tone={categoryTone(row.category)}>{row.category}</Badge>,
    },
    {
      key: "vendor",
      header: "Vendor",
      render: (row) => <span className="text-ink-700">{row.vendor}</span>,
    },
    {
      key: "amount",
      header: "Amount",
      align: "right",
      render: (row) => (
        <span className="font-semibold text-ink-900">{formatCurrency(row.amount)}</span>
      ),
    },
    {
      key: "date",
      header: "Date",
      render: (row) => <span className="text-ink-600">{formatDate(row.date)}</span>,
    },
    {
      key: "actions",
      header: "",
      align: "right",
      render: (row) => (
        <span className="inline-flex" onClick={(event) => event.stopPropagation()}>
          <Dropdown
            trigger={
              <Button variant="ghost" size="icon" aria-label={`Actions for ${row.title}`}>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            }
          >
            <DropdownItem
              icon={<Eye className="h-4 w-4" />}
              onClick={() => navigate(`/expenses/${row.id}`)}
            >
              View
            </DropdownItem>
            {canWrite ? (
              <DropdownItem
                icon={<Pencil className="h-4 w-4" />}
                onClick={() => navigate(`/expenses/${row.id}/edit`)}
              >
                Edit
              </DropdownItem>
            ) : null}
            {canWrite ? (
              <DropdownItem
                danger
                icon={<Trash2 className="h-4 w-4" />}
                onClick={() => setPendingDelete(row)}
              >
                Delete
              </DropdownItem>
            ) : null}
          </Dropdown>
        </span>
      ),
    },
  ];

  const handleDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await expenseService.remove(pendingDelete.id);
      push({
        title: "Expense deleted",
        description: `${pendingDelete.title} was removed.`,
        variant: "success",
      });
      setPendingDelete(null);
      reload();
    } catch {
      push({ title: "Could not delete expense", variant: "error" });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Finance"
        title="Expenses"
        description="Track what your business spends, by category and vendor."
        actions={
          canWrite ? (
            <Link to="/expenses/new">
              <Button leftIcon={<Plus className="h-4 w-4" />}>Record expense</Button>
            </Link>
          ) : undefined
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Total spent"
          value={formatCurrency(totalSpent)}
          icon={<Wallet className="h-4 w-4" />}
          tone="brand"
          hint="Expenses on this page"
        />
        <StatCard
          label="Largest category"
          value={topCategory}
          icon={<PieChart className="h-4 w-4" />}
          tone="accent"
        />
        <StatCard
          label="Entries"
          value={String(data?.total ?? 0)}
          icon={<FileText className="h-4 w-4" />}
          tone="sky"
          hint="Matching your filters"
        />
      </div>

      <Card>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Search" className="sm:col-span-2 lg:col-span-1">
            <SearchInput
              value={search}
              onChange={(value) => {
                setSearch(value);
                setPage(1);
              }}
              placeholder="Search title or vendor"
            />
          </Field>
          <Field label="Category" htmlFor="expense-category">
            <Select
              id="expense-category"
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                setPage(1);
              }}
            >
              <option value="ALL">All categories</option>
              {categoryOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="From" htmlFor="expense-from">
            <Input
              id="expense-from"
              type="date"
              value={from}
              onChange={(event) => {
                setFrom(event.target.value);
                setPage(1);
              }}
            />
          </Field>
          <Field label="To" htmlFor="expense-to">
            <Input
              id="expense-to"
              type="date"
              value={to}
              onChange={(event) => {
                setTo(event.target.value);
                setPage(1);
              }}
            />
          </Field>
        </CardContent>
      </Card>

      <div className="grid items-start gap-4 xl:grid-cols-3">
        <Card className="overflow-hidden xl:col-span-2">
          <DataTable
            columns={columns}
            rows={items}
            keyFor={(row) => row.id}
            loading={loading}
            error={error}
            onRetry={reload}
            onRowClick={(row) => navigate(`/expenses/${row.id}`)}
            emptyTitle={filtering ? "No expenses found" : "No expenses recorded yet"}
            emptyDescription={
              filtering
                ? "Adjust the filters above, or record a new expense."
                : canWrite
                  ? "Record your first expense to start tracking what the business spends."
                  : "No expenses have been recorded in this business yet."
            }
            emptyAction={
              canWrite && !filtering ? (
                <Link to="/expenses/new">
                  <Button variant="outline" size="sm" leftIcon={<Plus className="h-4 w-4" />}>
                    Record expense
                  </Button>
                </Link>
              ) : undefined
            }
            footer={
              data ? (
                <Pagination
                  page={data.page}
                  pageSize={data.pageSize}
                  total={data.total}
                  onPageChange={setPage}
                  onPageSizeChange={(size) => {
                    setPageSize(size);
                    setPage(1);
                  }}
                />
              ) : null
            }
          />
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Spending by category</CardTitle>
              <CardDescription>From the expenses on this page</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            {chartData.length ? (
              <CategoryDonutChart data={chartData} />
            ) : (
              <p className="py-12 text-center text-xs text-ink-400">
                No expenses to chart yet. Record one to see the breakdown.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete expense"
        description={
          pendingDelete
            ? `“${pendingDelete.title}” (${pendingDelete.reference}) will be removed permanently.`
            : undefined
        }
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => {
          if (!deleting) setPendingDelete(null);
        }}
      />
    </div>
  );
}
