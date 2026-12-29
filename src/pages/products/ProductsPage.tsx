import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge, StockBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/Table";
import { Pagination } from "@/components/ui/Pagination";
import { SearchInput } from "@/components/ui/SearchInput";
import { Select } from "@/components/ui/Input";
import { ConfirmDialog } from "@/components/ui/Modal";
import { Dropdown, DropdownItem } from "@/components/ui/Dropdown";
import { ProductThumb } from "@/components/products/ProductThumb";
import { useFetch } from "@/hooks/useFetch";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useToast } from "@/contexts/ToastContext";
import { useBusiness } from "@/contexts/BusinessContext";
import { useAuth } from "@/contexts/AuthContext";
import { productService } from "@/services/productService";
import type { Product, StockStatus } from "@/types";
import { formatCurrency, formatNumber } from "@/utils/format";
import { can } from "@/utils/permissions";

type StockFilter = StockStatus | "ALL";

export default function ProductsPage() {
  const navigate = useNavigate();
  const { currentBusiness } = useBusiness();
  const { user } = useAuth();
  const { push } = useToast();
  const role = currentBusiness?.role ?? user?.role;
  const canWrite = can(role, "products:write");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const [stock, setStock] = useState<StockFilter>("ALL");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const debouncedSearch = useDebouncedValue(search);

  const { data, loading, error, reload } = useFetch(
    () =>
      productService.list({
        search: debouncedSearch,
        category,
        stock,
        page,
        pageSize,
      }),
    [currentBusiness?.id, debouncedSearch, category, stock, page, pageSize],
  );

  const { data: categories } = useFetch(() => productService.categories(), [currentBusiness?.id]);

  const items = data?.items ?? [];
  const total = data?.total ?? 0;

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await productService.remove(deleteTarget.id);
      push({
        title: "Product deleted",
        description: `${deleteTarget.name} was removed from your catalogue.`,
        variant: "success",
      });
      setDeleteTarget(null);
      reload();
    } catch {
      push({ title: "Could not delete product", description: "Please try again.", variant: "error" });
    } finally {
      setDeleting(false);
    }
  };

  const columns: Column<Product>[] = useMemo(
    () => [
      {
        key: "product",
        header: "Product",
        render: (row) => (
          <div className="flex items-center gap-3">
            <ProductThumb name={row.name} imageUrl={row.imageUrl} size="sm" />
            <span>
              <span className="block text-sm font-semibold text-ink-900">{row.name}</span>
              <span className="block text-xs text-ink-400">SKU {row.sku}</span>
            </span>
          </div>
        ),
      },
      {
        key: "category",
        header: "Category",
        render: (row) => <Badge tone="brand">{row.category || "Uncategorised"}</Badge>,
      },
      {
        key: "price",
        header: "Selling price",
        align: "right",
        render: (row) => (
          <span className="font-semibold text-ink-900">{formatCurrency(row.sellingPrice)}</span>
        ),
      },
      {
        key: "stock",
        header: "Stock",
        align: "center",
        render: (row) => (
          <span className="flex flex-col items-center gap-1">
            <span className="text-sm font-semibold text-ink-900">{formatNumber(row.quantity)}</span>
            <StockBadge quantity={row.quantity} reorderLevel={row.reorderLevel} />
          </span>
        ),
      },
      {
        key: "actions",
        header: "",
        align: "right",
        render: (row) => (
          <Dropdown
            trigger={
              <Button variant="ghost" size="icon" aria-label={`Actions for ${row.name}`}>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            }
          >
            <DropdownItem
              icon={<Eye className="h-4 w-4" />}
              onClick={() => navigate(`/products/${row.id}`)}
            >
              View details
            </DropdownItem>
            {canWrite ? (
              <DropdownItem
                icon={<Pencil className="h-4 w-4" />}
                onClick={() => navigate(`/products/${row.id}/edit`)}
              >
                Edit product
              </DropdownItem>
            ) : null}
            {canWrite ? (
              <DropdownItem
                danger
                icon={<Trash2 className="h-4 w-4" />}
                onClick={() => setDeleteTarget(row)}
              >
                Delete product
              </DropdownItem>
            ) : null}
          </Dropdown>
        ),
      },
    ],
    [canWrite, navigate],
  );

  const filtering = Boolean(debouncedSearch) || category !== "ALL" || stock !== "ALL";

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Catalogue"
        title="Products"
        description="Manage the items you buy, sell and restock."
        actions={
          canWrite ? (
            <Button
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => navigate("/products/new")}
            >
              Add product
            </Button>
          ) : undefined
        }
      />

      <Card>
        <div className="flex flex-col gap-3 border-b border-ink-100 p-4 sm:flex-row sm:items-center">
          <SearchInput
            value={search}
            onChange={(value) => {
              setSearch(value);
              setPage(1);
            }}
            placeholder="Search by name or SKU…"
            className="sm:max-w-xs"
          />
          <Select
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
              setPage(1);
            }}
            aria-label="Filter by category"
            className="sm:max-w-44"
          >
            <option value="ALL">All categories</option>
            {(categories ?? []).map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </Select>
          <Select
            value={stock}
            onChange={(event) => {
              setStock(event.target.value as StockFilter);
              setPage(1);
            }}
            aria-label="Filter by stock"
            className="sm:max-w-44"
          >
            <option value="ALL">All stock levels</option>
            <option value="IN_STOCK">In stock</option>
            <option value="LOW_STOCK">Low stock</option>
            <option value="OUT_OF_STOCK">Out of stock</option>
          </Select>
        </div>

        <DataTable
          columns={columns}
          rows={items}
          keyFor={(row) => row.id}
          loading={loading}
          error={error}
          onRetry={reload}
          emptyTitle={filtering ? "No products found" : "No products yet"}
          emptyDescription={
            filtering
              ? "Try adjusting your search or filters."
              : canWrite
                ? "Add your first product to start tracking sales and stock."
                : "Nothing has been added to this catalogue yet."
          }
          emptyAction={
            canWrite && !filtering ? (
              <Button
                size="sm"
                variant="secondary"
                leftIcon={<Plus className="h-4 w-4" />}
                onClick={() => navigate("/products/new")}
              >
                Add product
              </Button>
            ) : undefined
          }
          footer={
            <Pagination
              page={page}
              pageSize={pageSize}
              total={total}
              onPageChange={setPage}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setPage(1);
              }}
            />
          }
        />
      </Card>

      <ConfirmDialog
        open={deleteTarget !== null}
        title={`Delete ${deleteTarget?.name ?? "product"}?`}
        description="The product will be removed from your catalogue."
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
