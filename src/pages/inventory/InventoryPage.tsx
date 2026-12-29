import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  Boxes,
  PackageSearch,
  Plus,
  SlidersHorizontal,
  Wallet} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { StockBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/Table";
import { Field, Input, Select } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { SearchInput } from "@/components/ui/SearchInput";
import { StatCard } from "@/components/ui/StatCard";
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
type AdjustMode = "SET" | "ADD" | "REMOVE";

interface StockAdjustModalProps {
  product: Product | null;
  onClose: () => void;
  onAdjusted: () => void;
}

/** Stock adjustment modal, implemented locally for the inventory page. */
function StockAdjustModal({ product, onClose, onAdjusted }: StockAdjustModalProps) {
  const { push } = useToast();
  const [mode, setMode] = useState<AdjustMode>("ADD");
  const [quantity, setQuantity] = useState("");
  const [note, setNote] = useState("");
  const [quantityError, setQuantityError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setQuantity("");
    setNote("");
    setQuantityError(null);
  }, [product]);

  const handleApply = async () => {
    if (!product) return;
    const parsed = Number(quantity);
    if (quantity === "" || Number.isNaN(parsed) || parsed < 0) {
      setQuantityError("Enter a quantity of zero or more.");
      return;
    }
    setQuantityError(null);
    setSaving(true);
    try {
      await productService.adjustStock(product.id, parsed, mode);
      push({
        title: "Stock updated",
        description: `${product.name} now has the new quantity.`,
        variant: "success",
      });
      onAdjusted();
      onClose();
    } catch {
      push({ title: "Could not adjust stock", description: "Please try again.", variant: "error" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={product !== null}
      onClose={onClose}
      title="Adjust stock"
      description={product ? `${product.name} · ${formatNumber(product.quantity)} currently on hand` : undefined}
      size="sm"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" size="sm" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button size="sm" loading={saving} onClick={handleApply}>
            Apply
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <Field label="Mode" htmlFor="inventory-mode">
          <Select id="inventory-mode" value={mode} onChange={(event) => setMode(event.target.value as AdjustMode)}>
            <option value="ADD">Add stock</option>
            <option value="REMOVE">Remove stock</option>
            <option value="SET">Set exact quantity</option>
          </Select>
        </Field>
        <Field label="Quantity" htmlFor="inventory-quantity" required error={quantityError ?? undefined}>
          <Input id="inventory-quantity" type="number" min={0} value={quantity}
            error={Boolean(quantityError)}
            onChange={(event) => {
              setQuantity(event.target.value);
              setQuantityError(null);
            }} placeholder="0" />
        </Field>
        <Field label="Note" htmlFor="inventory-note" hint="Optional reason for this adjustment.">
          <Input id="inventory-note" value={note} onChange={(event) => setNote(event.target.value)}
            placeholder="e.g. Restock from supplier" />
        </Field>
      </div>
    </Modal>
  );
}

export default function InventoryPage() {
  const { currentBusiness } = useBusiness();
  const { user } = useAuth();
  const role = currentBusiness?.role ?? user?.role;
  const canWrite = can(role, "products:write");

  const [search, setSearch] = useState("");
  const [stock, setStock] = useState<StockFilter>("ALL");
  const [adjustTarget, setAdjustTarget] = useState<Product | null>(null);

  const debouncedSearch = useDebouncedValue(search);

  const { data: lowStock, loading: alertsLoading, error: alertsError, reload: reloadAlerts } = useFetch(
    () => productService.lowStock(),
    [currentBusiness?.id],
  );

  const { data: list, loading, error, reload } = useFetch(
    () => productService.list({ search: debouncedSearch, stock, page: 1, pageSize: 50 }),
    [currentBusiness?.id, debouncedSearch, stock],
  );

  const items = list?.items ?? [];
  const totalUnits = items.reduce((sum, item) => sum + item.quantity, 0);
  const stockValue = items.reduce((sum, item) => sum + item.quantity * item.costPrice, 0);

  const renderProduct = (row: Product) => (
    <Link to={`/products/${row.id}`} className="flex items-center gap-3">
      <ProductThumb name={row.name} imageUrl={row.imageUrl} size="sm" />
      <span>
        <span className="block text-sm font-semibold text-ink-900 hover:text-brand-700">{row.name}</span>
        <span className="block text-xs text-ink-400">SKU {row.sku}</span>
      </span>
    </Link>
  );

  const alertColumns: Column<Product>[] = [
    { key: "product", header: "Product", render: renderProduct },
    {
      key: "status",
      header: "Stock",
      align: "center",
      render: (row) => (
        <span className="flex flex-col items-center gap-1">
          <span className="text-sm font-semibold text-ink-900">
            {formatNumber(row.quantity)} / {formatNumber(row.reorderLevel)}
          </span>
          <StockBadge quantity={row.quantity} reorderLevel={row.reorderLevel} />
        </span>
      ),
    },
    ...(canWrite
      ? [
          {
            key: "actions",
            header: "",
            align: "right",
            render: (row: Product) => (
              <Button size="sm" variant="outline" onClick={() => setAdjustTarget(row)}>Adjust</Button>
            ),
          } satisfies Column<Product>,
        ]
      : []),
  ];

  const allColumns: Column<Product>[] = [
    { key: "product", header: "Product", render: renderProduct },
    {
      key: "price",
      header: "Selling price",
      align: "right",
      render: (row) => <span className="font-semibold text-ink-900">{formatCurrency(row.sellingPrice)}</span>,
    },
    {
      key: "quantity",
      header: "On hand",
      align: "right",
      render: (row) => <span className="font-semibold text-ink-900">{formatNumber(row.quantity)}</span>,
    },
    { key: "status", header: "Status", align: "center", render: (row) => <StockBadge quantity={row.quantity} reorderLevel={row.reorderLevel} /> },
    ...(canWrite
      ? [
          {
            key: "actions",
            header: "",
            align: "right",
            render: (row: Product) => (
              <Button size="sm" variant="ghost" onClick={() => setAdjustTarget(row)}>Adjust</Button>
            ),
          } satisfies Column<Product>,
        ]
      : []),
  ];

  const filtering = Boolean(debouncedSearch) || stock !== "ALL";

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Warehouse"
        title="Inventory"
        description="Track stock levels, restock alerts and the value of what you hold."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total products" value={formatNumber(list?.total ?? 0)} icon={<PackageSearch className="h-4 w-4" />} tone="brand" />
        <StatCard label="Total units" value={formatNumber(totalUnits)} icon={<Boxes className="h-4 w-4" />} tone="sky" />
        <StatCard label="Stock value (at cost)" value={formatCurrency(stockValue)} icon={<Wallet className="h-4 w-4" />} tone="accent" />
        <StatCard label="Needing restock" value={formatNumber(lowStock?.length ?? 0)} icon={<AlertTriangle className="h-4 w-4" />} tone="amber" hint="At or below reorder level" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Restock alerts</CardTitle>
          <CardDescription>Items at or below their reorder level.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <DataTable
            columns={alertColumns}
            rows={lowStock ?? []}
            keyFor={(row) => row.id}
            loading={alertsLoading}
            error={alertsError}
            onRetry={reloadAlerts}
            emptyTitle="No restock alerts"
            emptyDescription="Nothing is at or below its reorder level right now."
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All products</CardTitle>
          <CardDescription>Search and filter everything in your catalogue.</CardDescription>
        </CardHeader>
        <div className="flex flex-col gap-3 border-b border-ink-100 px-5 py-4 sm:flex-row sm:items-center">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search by name or SKU…"
            className="sm:max-w-xs"
          />
          <Select
            value={stock}
            onChange={(event) => setStock(event.target.value as StockFilter)}
            aria-label="Filter by stock"
            className="sm:max-w-44"
          >
            <option value="ALL">All stock levels</option>
            <option value="IN_STOCK">In stock</option>
            <option value="LOW_STOCK">Low stock</option>
            <option value="OUT_OF_STOCK">Out of stock</option>
          </Select>
          <SlidersHorizontal className="hidden h-4 w-4 text-ink-300 sm:block" />
        </div>
        <CardContent className="p-0">
          <DataTable
            columns={allColumns}
            rows={items}
            keyFor={(row) => row.id}
            loading={loading}
            error={error}
            onRetry={reload}
            emptyTitle={filtering ? "No products found" : "No products yet"}
            emptyDescription={
              filtering
                ? "Try a different search or stock filter."
                : canWrite
                  ? "Add your first product to start tracking stock levels and value."
                  : "Nothing has been added to this catalogue yet."
            }
            emptyAction={
              canWrite && !filtering ? (
                <Link to="/products/new">
                  <Button size="sm" variant="outline" leftIcon={<Plus className="h-4 w-4" />}>
                    Add product
                  </Button>
                </Link>
              ) : undefined
            }
          />
        </CardContent>
      </Card>

      <StockAdjustModal
        product={adjustTarget}
        onClose={() => setAdjustTarget(null)}
        onAdjusted={() => {
          reload();
          reloadAlerts();
        }}
      />
    </div>
  );
}
