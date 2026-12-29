import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Boxes,
  Package,
  Pencil,
  Trash2,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge, StockBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select } from "@/components/ui/Input";
import { ConfirmDialog, Modal } from "@/components/ui/Modal";
import { StatCard } from "@/components/ui/StatCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProductThumb } from "@/components/products/ProductThumb";
import { useFetch } from "@/hooks/useFetch";
import { useToast } from "@/contexts/ToastContext";
import { useBusiness } from "@/contexts/BusinessContext";
import { useAuth } from "@/contexts/AuthContext";
import { productService } from "@/services/productService";
import { formatCurrency, formatDate, formatNumber } from "@/utils/format";
import { can } from "@/utils/permissions";

type AdjustMode = "SET" | "ADD" | "REMOVE";

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentBusiness } = useBusiness();
  const { user } = useAuth();
  const { push } = useToast();
  const role = currentBusiness?.role ?? user?.role;
  const canWrite = can(role, "products:write");

  const { data: product, loading, error, reload } = useFetch(
    () => (id ? productService.get(id) : Promise.reject(new Error("Missing product id"))),
    [currentBusiness?.id, id],
  );

  const [adjustOpen, setAdjustOpen] = useState(false);
  const [adjustMode, setAdjustMode] = useState<AdjustMode>("ADD");
  const [adjustQuantity, setAdjustQuantity] = useState("");
  const [adjustNote, setAdjustNote] = useState("");
  const [adjustError, setAdjustError] = useState<string | null>(null);
  const [adjusting, setAdjusting] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleAdjust = async () => {
    if (!product || !id) return;
    const quantity = Number(adjustQuantity);
    if (adjustQuantity === "" || Number.isNaN(quantity) || quantity < 0) {
      setAdjustError("Enter a quantity of zero or more.");
      return;
    }
    setAdjustError(null);
    setAdjusting(true);
    try {
      await productService.adjustStock(id, quantity, adjustMode);
      push({
        title: "Stock updated",
        description: `${product.name} now reflects your adjustment.`,
        variant: "success",
      });
      setAdjustOpen(false);
      setAdjustQuantity("");
      setAdjustNote("");
      reload();
    } catch {
      push({ title: "Could not adjust stock", description: "Please try again.", variant: "error" });
    } finally {
      setAdjusting(false);
    }
  };

  const handleDelete = async () => {
    if (!product) return;
    setDeleting(true);
    try {
      await productService.remove(product.id);
      push({ title: "Product deleted", description: `${product.name} was removed.`, variant: "success" });
      navigate("/products");
    } catch {
      push({ title: "Could not delete product", description: "Please try again.", variant: "error" });
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-200 border-t-brand-600" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <Card>
        <EmptyState
          title="Product not found"
          description={error ?? "This product may have been deleted."}
          icon={<Package className="h-6 w-6" />}
          action={
            <Button
              size="sm"
              variant="secondary"
              leftIcon={<ArrowLeft className="h-4 w-4" />}
              onClick={() => navigate("/products")}
            >
              Back to products
            </Button>
          }
        />
      </Card>
    );
  }

  const margin =
    product.sellingPrice > 0 ? ((product.sellingPrice - product.costPrice) / product.sellingPrice) * 100 : 0;
  const stockValue = product.quantity * product.costPrice;
  const potentialRevenue = product.quantity * product.sellingPrice;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Product"
        title={product.name}
        description={`SKU ${product.sku}`}
        actions={
          canWrite ? (
            <>
              <Button
                variant="secondary"
                onClick={() => {
                  setAdjustError(null);
                  setAdjustOpen(true);
                }}
                leftIcon={<Boxes className="h-4 w-4" />}
              >
                Adjust stock
              </Button>
              <Button
                variant="secondary"
                onClick={() => navigate(`/products/${product.id}/edit`)}
                leftIcon={<Pencil className="h-4 w-4" />}
              >
                Edit
              </Button>
              <Button variant="danger" onClick={() => setDeleteOpen(true)} leftIcon={<Trash2 className="h-4 w-4" />}>
                Delete
              </Button>
            </>
          ) : undefined
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Stock value (at cost)" value={formatCurrency(stockValue)} icon={<Wallet className="h-4 w-4" />} tone="brand" />
        <StatCard label="Potential revenue" value={formatCurrency(potentialRevenue)} icon={<TrendingUp className="h-4 w-4" />} tone="accent" />
        <StatCard label="Units on hand" value={formatNumber(product.quantity)} icon={<Boxes className="h-4 w-4" />} tone="sky" />
        <StatCard label="Margin" value={`${margin.toFixed(1)}%`} icon={<Package className="h-4 w-4" />} tone="violet" hint="Based on selling price" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Product overview</CardTitle>
          <CardDescription>Everything about this item in one place.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 md:grid-cols-[auto,1fr]">
          <ProductThumb name={product.name} imageUrl={product.imageUrl} size="lg" />
          <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">Category</dt>
              <dd className="mt-1">{product.category ? <Badge tone="brand">{product.category}</Badge> : <span className="text-sm text-ink-500">Uncategorised</span>}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">SKU</dt>
              <dd className="mt-1 text-sm font-semibold text-ink-900">{product.sku}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">Cost price</dt>
              <dd className="mt-1 text-sm font-semibold text-ink-900">{formatCurrency(product.costPrice)}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">Selling price</dt>
              <dd className="mt-1 text-sm font-semibold text-ink-900">{formatCurrency(product.sellingPrice)}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">Stock status</dt>
              <dd className="mt-1 flex items-center gap-2">
                <StockBadge quantity={product.quantity} reorderLevel={product.reorderLevel} />
                <span className="text-xs text-ink-500">{formatNumber(product.quantity)} on hand · reorder at {formatNumber(product.reorderLevel)}</span>
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">Created / updated</dt>
              <dd className="mt-1 text-sm text-ink-700">{formatDate(product.createdAt)} · {formatDate(product.updatedAt)}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">Description</dt>
              <dd className="mt-1 text-sm leading-relaxed text-ink-600">{product.description || "No description yet."}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <Modal
        open={adjustOpen}
        onClose={() => setAdjustOpen(false)}
        title="Adjust stock"
        description={`Update the quantity for ${product.name}.`}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setAdjustOpen(false)} disabled={adjusting}>
              Cancel
            </Button>
            <Button size="sm" loading={adjusting} onClick={handleAdjust}>
              Apply adjustment
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <Field label="Mode" htmlFor="adjustMode">
            <Select
              id="adjustMode"
              value={adjustMode}
              onChange={(event) => setAdjustMode(event.target.value as AdjustMode)}
            >
              <option value="ADD">Add stock</option>
              <option value="REMOVE">Remove stock</option>
              <option value="SET">Set exact quantity</option>
            </Select>
          </Field>
          <Field label="Quantity" htmlFor="adjustQuantity" required error={adjustError ?? undefined}>
            <Input
              id="adjustQuantity"
              type="number"
              min={0}
              value={adjustQuantity}
              error={Boolean(adjustError)}
              onChange={(event) => {
                setAdjustQuantity(event.target.value);
                setAdjustError(null);
              }}
              placeholder="0"
            />
          </Field>
          <Field label="Note" htmlFor="adjustNote" hint="Optional — why is this stock changing?">
            <Input
              id="adjustNote"
              value={adjustNote}
              onChange={(event) => setAdjustNote(event.target.value)}
              placeholder="e.g. Received new shipment"
            />
          </Field>
        </div>
      </Modal>

      <ConfirmDialog
        open={deleteOpen}
        title={`Delete ${product.name}?`}
        description="The product will be removed from your catalogue."
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteOpen(false)}
      />
    </div>
  );
}
